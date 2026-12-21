import { ApolloProvider } from '@apollo/client';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SidebarProvider, Toaster } from '@vulh/dsys';

import { client } from '~/services/apollo/client';
import { GraphqlFailure, type GraphqlHandler, makePage, mockGraphql } from '~/test/graphql';
import { mockLocation, mockRouter } from '~/test/navigation';
import { renderWithProviders } from '~/test/renderWithProviders';
import { collapsePage, getExpandedPages } from '~/utils/expandedPages';

import { AppSidebar } from './AppSidebar';

type Page = ReturnType<typeof makePage>;

const user = { id: 'u1', email: 'lan@example.com', fullName: 'Lan' };

// Product > (Specs, Notes), Journal
const PAGES = [
  makePage({ id: 'product', title: 'Product', position: 'a0', hasChildren: true }),
  makePage({ id: 'journal', title: 'Journal', position: 'a1' }),
  makePage({ id: 'specs', title: 'Specs', position: 'a0', parentId: 'product' }),
  makePage({ id: 'notes', title: 'Notes', position: 'a1', parentId: 'product' }),
];

const renderSidebar = (handlers: Record<string, GraphqlHandler> = {}) => {
  const find = (id: unknown) => PAGES.find((page) => page.id === id) as Page;
  const requests = mockGraphql({
    childPages: ({ parentId }) => ({ pages: PAGES.filter((page) => page.parentId === parentId) }),
    favoritePages: () => ({ favorites: [] }),
    trashedPages: () => ({ trashedPages: [] }),
    recentPages: () => ({ recentPages: [] }),
    createPage: ({ input }) => ({ createPage: { ...makePage(), id: (input as Page).id } }),
    updatePage: ({ id }) => ({ updatePage: { ...find(id) } }),
    movePage: ({ id, parentId, position }) => ({ movePage: { ...find(id), parentId, position } }),
    trashPage: ({ id }) => ({ trashPage: { ...find(id), trashedAt: '2026-12-21T10:00:00Z' } }),
    restorePage: ({ id }) => ({ restorePage: find(id) }),
    ...handlers,
  });
  renderWithProviders(
    <ApolloProvider client={client}>
      <SidebarProvider>
        <AppSidebar />
      </SidebarProvider>
      <Toaster />
    </ApolloProvider>,
    { user },
  );
  const sent = (name: string) => requests.filter((request) => request.name === name).map(({ variables }) => variables);
  return { sent };
};

const findRow = (name: string) => screen.findByRole('treeitem', { name });
const rowNames = () => screen.getAllByRole('treeitem').map((row) => row.getAttribute('aria-label'));
const press = (key: string) => userEvent.keyboard(key);

const focusRow = async (name: string) => {
  const row = await findRow(name);
  act(() => row.focus());
  return row;
};

const expandProduct = async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'sidebar.expand' }));
  await findRow('Specs');
};

const openRowMenu = async (name: string) => {
  await userEvent.click(within(await findRow(name)).getAllByRole('button', { name: 'sidebar.rowMenu' })[0]);
  return screen.findByRole('menu');
};

describe('AppSidebar', () => {
  beforeEach(async () => {
    [...getExpandedPages()].forEach(collapsePage);
    localStorage.clear();
    await client.clearStore();
  });

  describe('tree', () => {
    it('loads the root pages only, then the children of a page the first time it opens', async () => {
      const { sent } = renderSidebar();
      const product = await findRow('Product');

      expect(sent('childPages')).toEqual([{ parentId: null }]);
      expect(product).toHaveAttribute('aria-expanded', 'false');
      expect(await findRow('Journal')).not.toHaveAttribute('aria-expanded');

      await expandProduct();
      expect(await findRow('Specs')).toHaveAttribute('aria-level', '2');
      await userEvent.click(screen.getByRole('button', { name: 'sidebar.collapse' }));
      expect(rowNames()).toEqual(['Product', 'Journal']);
      await expandProduct();
      expect(sent('childPages')).toEqual([{ parentId: null }, { parentId: 'product' }]);
      expect(localStorage.getItem('notiq.sidebar.expanded')).toBe('["product"]');
    });

    it('offers to try again when the pages do not load', async () => {
      let online = false;
      renderSidebar({
        childPages: () => {
          if (!online) throw new Error('offline');
          return { pages: PAGES.slice(0, 2) };
        },
      });
      await screen.findByText('sidebar.loadError');
      online = true;
      await userEvent.click(screen.getByRole('button', { name: 'workspace.loadError.retry' }));
      expect(await findRow('Product')).toBeInTheDocument();
    });

    it('moves the focus with the arrow keys and opens with Enter', async () => {
      renderSidebar();
      await focusRow('Product');

      await press('{ArrowRight}');
      await findRow('Specs');
      await press('{ArrowRight}');
      expect(await findRow('Specs')).toHaveFocus();
      await press('{ArrowDown}{ArrowDown}');
      expect(await findRow('Journal')).toHaveFocus();
      await press('{Enter}');
      expect(mockRouter.push).toHaveBeenCalledWith('/p/journal');
      await press('{ArrowUp}{ArrowLeft}');
      expect(await findRow('Product')).toHaveFocus();
      await press('{ArrowLeft}');
      expect(rowNames()).toEqual(['Product', 'Journal']);
    });
  });

  describe('creating', () => {
    it('shows and opens a child before the server answers, under the id it sends', async () => {
      const { sent } = renderSidebar();
      await userEvent.click(within(await findRow('Journal')).getByRole('button', { name: 'sidebar.addChild' }));

      const row = await findRow('page.title.untitled');
      expect(row).toHaveAttribute('aria-level', '2');
      expect(mockRouter.push).toHaveBeenCalledWith(`/p/${row.dataset.pageId}`);
      await waitFor(() =>
        expect(sent('createPage')).toEqual([
          { input: { id: row.dataset.pageId, parentId: 'journal', position: 'a0', title: '' } },
        ]),
      );
    });

    it('takes the row back out when the server refuses', async () => {
      renderSidebar({
        createPage: () => {
          throw new GraphqlFailure(202);
        },
      });
      await findRow('Product');
      await userEvent.click(screen.getByRole('button', { name: 'sidebar.addPage' }));

      expect(await screen.findByText('workspace.createError')).toBeInTheDocument();
      await waitFor(() => expect(rowNames()).toEqual(['Product', 'Journal']));
    });

    it('sends a create that got no answer once more, with the same id', async () => {
      let attempts = 0;
      const { sent } = renderSidebar({
        createPage: ({ input }) => {
          attempts += 1;
          if (attempts === 1) throw new TypeError('Failed to fetch');
          return { createPage: { ...makePage(), id: (input as Page).id } };
        },
      });
      await findRow('Product');
      await userEvent.click(screen.getByRole('button', { name: 'sidebar.addPage' }));

      await waitFor(() => expect(sent('createPage')).toHaveLength(2));
      expect(sent('createPage')[0]).toEqual(sent('createPage')[1]);
      expect(rowNames()).toHaveLength(3);
    });
  });

  describe('row menu', () => {
    it('renames in a popover', async () => {
      const { sent } = renderSidebar();
      await openRowMenu('Journal');
      await userEvent.click(screen.getByRole('menuitem', { name: /sidebar.menu.rename/ }));
      const input = await screen.findByRole('textbox', { name: 'sidebar.renameLabel' });
      await userEvent.clear(input);
      await userEvent.type(input, 'Diary{Enter}');

      expect(await findRow('Diary')).toBeInTheDocument();
      expect(sent('updatePage')).toEqual([{ id: 'journal', input: { title: 'Diary' } }]);
    });

    it('puts the old title back when renaming fails', async () => {
      renderSidebar({
        updatePage: () => {
          throw new GraphqlFailure(204);
        },
      });
      await focusRow('Journal');
      await press('{F2}');
      await userEvent.type(await screen.findByRole('textbox', { name: 'sidebar.renameLabel' }), ' 2{Enter}');

      expect(await screen.findByText('errors.page.titleTooLong')).toBeInTheDocument();
      expect(await findRow('Journal')).toBeInTheDocument();
    });

    it('adds to and removes from Favorites', async () => {
      const { sent } = renderSidebar();
      await openRowMenu('Journal');
      await userEvent.click(screen.getByRole('menuitem', { name: 'sidebar.menu.favorite' }));

      const favorites = await screen.findByRole('list', { name: 'sidebar.favorites' });
      expect(within(favorites).getByRole('link')).toHaveAttribute('href', '/p/journal');
      await openRowMenu('Journal');
      await userEvent.click(screen.getByRole('menuitem', { name: 'sidebar.menu.unfavorite' }));
      await waitFor(() => expect(screen.queryByText('sidebar.favorites')).not.toBeInTheDocument());
      expect(sent('updatePage').map(({ input }) => input)).toEqual([{ isFavorite: true }, { isFavorite: false }]);
    });
  });

  describe('trash', () => {
    it('moves to Trash, opens the parent, and Undo brings the page back', async () => {
      mockLocation.pathname = '/p/specs';
      const { sent } = renderSidebar();
      await expandProduct();
      await focusRow('Specs');
      await press('{Delete}');

      await waitFor(() => expect(rowNames()).toEqual(['Product', 'Notes', 'Journal']));
      expect(mockRouter.push).toHaveBeenLastCalledWith('/p/product');
      await userEvent.click(await screen.findByRole('button', { name: 'trash.undo' }));
      await waitFor(() => expect(rowNames()).toEqual(['Product', 'Specs', 'Notes', 'Journal']));
      expect(mockRouter.push).toHaveBeenLastCalledWith('/p/specs');
      expect(sent('restorePage')).toEqual([{ id: 'specs' }]);
    });

    it('restores to the top level when the parent is gone, and says so', async () => {
      const lost = makePage({ id: 'lost', title: 'Lost', parentId: 'gone', position: 'a5', trashedAt: '2026-12-01' });
      const restored = { ...lost, parentId: null, trashedAt: null };
      const root = PAGES.slice(0, 2);
      renderSidebar({
        trashedPages: () => ({ trashedPages: [lost] }),
        childPages: () => ({ pages: root }),
        restorePage: () => {
          root.push(restored);
          return { restorePage: restored };
        },
      });
      await findRow('Product');
      await userEvent.click(screen.getByRole('button', { name: 'sidebar.trash' }));
      await userEvent.click(await screen.findByRole('button', { name: 'trash.restoreLabel' }));

      expect(await screen.findByText('trash.restoredTopLevel')).toBeInTheDocument();
      expect(await screen.findByText('trash.empty')).toBeInTheDocument();
      await press('{Escape}');
      expect(await findRow('Lost')).toHaveAttribute('aria-level', '1');
    });

    it('asks before deleting forever', async () => {
      const { sent } = renderSidebar({
        trashedPages: () => ({ trashedPages: [makePage({ id: 'old', title: 'Old', trashedAt: '2026-12-01' })] }),
        deletePageForever: () => ({ deletePageForever: true }),
      });
      await userEvent.click(await screen.findByRole('button', { name: 'sidebar.trash' }));
      await userEvent.click(await screen.findByRole('button', { name: 'trash.deleteLabel' }));
      expect(sent('deletePageForever')).toEqual([]);
      await userEvent.click(
        within(screen.getByRole('alertdialog')).getByRole('button', { name: 'trash.deleteForever' }),
      );

      expect(await screen.findByText('trash.empty')).toBeInTheDocument();
      expect(sent('deletePageForever')).toEqual([{ id: 'old' }]);
    });
  });

  describe('moving with the keyboard', () => {
    it('nests a page, writing only that page', async () => {
      const { sent } = renderSidebar();
      await expandProduct();
      await focusRow('Journal');

      await press(' {ArrowRight}');
      expect(screen.getByText('sidebar.dnd.after')).toHaveAttribute('role', 'status');
      await press('{ArrowUp}');
      await press(' ');

      await waitFor(() => expect(rowNames()).toEqual(['Product', 'Specs', 'Journal', 'Notes']));
      expect(await findRow('Journal')).toHaveAttribute('aria-level', '2');
      await waitFor(async () => expect(await findRow('Journal')).toHaveFocus());
      expect(sent('movePage')).toEqual([{ id: 'journal', parentId: 'product', position: 'a0V' }]);
      expect(sent('updatePage')).toEqual([]);
    });

    it('puts the page back with Escape, or when the server refuses', async () => {
      const { sent } = renderSidebar({
        movePage: () => {
          throw new GraphqlFailure(203);
        },
      });
      await focusRow('Journal');
      await press(' {ArrowUp}{Escape}');
      expect(sent('movePage')).toEqual([]);

      await press(' {ArrowUp} ');
      expect(await screen.findByText('sidebar.moveError')).toBeInTheDocument();
      expect(screen.getByText('errors.page.invalidMove')).toBeInTheDocument();
      await waitFor(() => expect(rowNames()).toEqual(['Product', 'Journal']));
    });
  });

  describe('search', () => {
    const hit = makePage({
      id: 'hit',
      title: 'Tiêu đề chính',
      ancestors: [{ __typename: 'PageRef', id: 'product', title: 'Product' }],
    });

    it('opens with Ctrl+K, finds without accents, and opens the result', async () => {
      const { sent } = renderSidebar({ searchPages: () => ({ searchPages: [hit] }) });
      await findRow('Product');
      fireEvent.keyDown(window, { code: 'KeyK', ctrlKey: true });
      await userEvent.type(await screen.findByRole('combobox'), 'tieu de');

      expect(await screen.findByText('Tiêu đề')).toHaveProperty('tagName', 'MARK');
      expect(sent('searchPages')).toEqual([{ query: 'tieu de' }]);
      await press('{Enter}');
      expect(mockRouter.push).toHaveBeenCalledWith('/p/hit');
    });

    it('opens the result in a new tab with Ctrl+Enter', async () => {
      const openTab = vi.spyOn(window, 'open').mockReturnValue(null);
      renderSidebar({ recentPages: () => ({ recentPages: [hit] }) });
      await userEvent.click(screen.getByRole('button', { name: /sidebar.search/ }));
      await screen.findByRole('option');
      await press('{Control>}{Enter}{/Control}');

      expect(openTab).toHaveBeenCalledWith('/p/hit', '_blank', 'noopener');
      expect(mockRouter.push).not.toHaveBeenCalled();
    });

    it('offers to create what it could not find', async () => {
      const { sent } = renderSidebar({ searchPages: () => ({ searchPages: [] }) });
      await findRow('Product');
      await userEvent.click(screen.getByRole('button', { name: /sidebar.search/ }));
      await userEvent.type(await screen.findByRole('combobox'), 'Plan');
      await userEvent.click(await screen.findByRole('button', { name: 'search.create' }));

      await waitFor(() => expect(sent('createPage')).toMatchObject([{ input: { title: 'Plan', parentId: null } }]));
    });
  });
});
