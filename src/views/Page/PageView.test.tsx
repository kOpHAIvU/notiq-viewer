import { ApolloProvider } from '@apollo/client';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SidebarProvider, Toaster } from '@vulh/dsys';

import { ROUTERS } from '~/constants/routers';
import { client } from '~/services/apollo/client';
import { GraphqlFailure, type GraphqlHandler, makePage, mockGraphql } from '~/test/graphql';
import { mockLocation, mockRouter } from '~/test/navigation';
import { renderWithProviders } from '~/test/renderWithProviders';
import { getLastPageId } from '~/utils/lastPage';

import PageView from './PageView';

const UPDATED = { __typename: 'Page', id: 'p1', updatedAt: '2026-12-20T11:00:00Z' };

const renderPage = (fields: Record<string, unknown> = {}, handlers: Record<string, GraphqlHandler> = {}) => {
  const requests = mockGraphql({
    page: () => ({ page: makePage(fields) }),
    markPageOpened: () => ({ markPageOpened: true }),
    updatePage: () => ({ updatePage: UPDATED }),
    ...handlers,
  });
  mockLocation.pathname = ROUTERS.PAGE('p1');
  renderWithProviders(
    <ApolloProvider client={client}>
      <SidebarProvider>
        <PageView />
      </SidebarProvider>
      <Toaster />
    </ApolloProvider>,
  );
  const saved = () => requests.filter(({ name }) => name === 'updatePage').map(({ variables }) => variables.input);
  return { requests, saved };
};

const findTitle = () => screen.findByRole('heading', { name: 'page.title.label' });

/** The editor has a `status` of its own, for what it announces. */
const getSaveStatus = () => within(screen.getByRole('banner')).getByRole('status');

const typeTitle = (title: HTMLElement, text: string) => {
  title.textContent = text;
  fireEvent.input(title);
};

describe('PageView', () => {
  beforeEach(async () => {
    localStorage.clear();
    await client.clearStore();
  });

  it('shows the header, the title and the tab title, and remembers the page', async () => {
    const { requests } = renderPage({ ancestors: [{ __typename: 'PageRef', id: 'p0', title: 'Product' }] });

    expect(await findTitle()).toHaveTextContent('Roadmap');
    expect(screen.getByRole('link', { name: 'Product' })).toHaveAttribute('href', '/p/p0');
    expect(getSaveStatus()).toHaveTextContent('page.save.saved');
    expect(screen.getByRole('button', { name: 'page.header.share' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'page.header.favorite' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'page.header.menu' })).toBeInTheDocument();
    expect(document.title).toBe('Roadmap · Notiq');
    expect(getLastPageId()).toBe('p1');
    expect(requests.map(({ name }) => name)).toContain('markPageOpened');
  });

  it('renames: breadcrumb and tab title follow at once, then one save', async () => {
    const { saved } = renderPage();
    const title = await findTitle();

    typeTitle(title, 'Plan');
    typeTitle(title, 'Plan B');

    await waitFor(() => expect(document.title).toBe('Plan B · Notiq'));
    expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('Plan B');
    expect(saved()).toEqual([]);
    await waitFor(() => expect(saved()).toEqual([{ title: 'Plan B' }]));
  });

  it('moves focus from the title to the page body with Enter', async () => {
    renderPage();
    const title = await findTitle();
    const body = await screen.findByRole('textbox', { name: 'Roadmap' });

    fireEvent.keyDown(title, { key: 'Enter', isComposing: true });
    expect(body).not.toHaveFocus();
    fireEvent.keyDown(title, { key: 'Enter' });
    await waitFor(() => expect(body).toHaveFocus());
  });

  it('toggles favorite', async () => {
    const { saved } = renderPage();
    const favorite = await screen.findByRole('button', { name: 'page.header.favorite' });

    fireEvent.click(favorite);

    await waitFor(() => expect(favorite).toHaveAttribute('aria-pressed', 'true'));
    await waitFor(() => expect(saved()).toEqual([{ isFavorite: true }]));
  });

  it('keeps a refused change and sends it again on Retry', async () => {
    let refuse = true;
    const { saved } = renderPage(
      {},
      {
        updatePage: () => {
          if (refuse) throw new GraphqlFailure(204);
          return { updatePage: UPDATED };
        },
      },
    );
    fireEvent.click(await screen.findByRole('button', { name: 'page.header.favorite' }));
    const retry = await screen.findByRole('button', { name: 'page.save.retry' });

    refuse = false;
    fireEvent.click(retry);

    await waitFor(() => expect(getSaveStatus()).toHaveTextContent('page.save.saved'));
    expect(saved()).toEqual([{ isFavorite: true }, { isFavorite: true }]);
  });

  it('moves to Trash, goes to the parent and offers Undo', async () => {
    const trashed = { __typename: 'Page', id: 'p1', trashedAt: '2026-12-20T11:00:00Z' };
    const { requests } = renderPage(
      { parentId: 'p0' },
      { trashPage: () => ({ trashPage: trashed }), restorePage: () => ({ restorePage: makePage() }) },
    );
    await userEvent.click(await screen.findByRole('button', { name: 'page.header.menu' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'page.menu.trash' }));
    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith('/p/p0'));

    await userEvent.click(await screen.findByRole('button', { name: 'trash.undo' }));

    await waitFor(() => expect(mockRouter.push).toHaveBeenLastCalledWith('/p/p1'));
    expect(requests.map(({ name }) => name)).toContain('restorePage');
  });

  it('is read-only in Trash', async () => {
    renderPage({ trashedAt: '2026-12-20T10:00:00Z' });

    expect(await screen.findByText('trash.banner')).toBeInTheDocument();
    expect(await findTitle()).toHaveAttribute('contenteditable', 'false');
    expect(screen.getByRole('button', { name: 'page.header.favorite' })).toBeDisabled();
    expect(getLastPageId()).toBeNull();
  });

  it("shows not-found for a page that isn't the user's", async () => {
    renderPage(
      {},
      {
        page: () => {
          throw new GraphqlFailure(201);
        },
      },
    );

    expect(await screen.findByText('workspace.notFound.title')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'workspace.notFound.back' })).toHaveAttribute('href', ROUTERS.HOME);
  });

  it('offers Retry when loading failed', async () => {
    let online = false;
    renderPage(
      {},
      {
        page: () => {
          if (!online) throw new TypeError('Failed to fetch');
          return { page: makePage() };
        },
      },
    );
    const retry = await screen.findByRole('button', { name: 'workspace.loadError.retry' });

    online = true;
    fireEvent.click(retry);

    expect(await findTitle()).toHaveTextContent('Roadmap');
  });
});
