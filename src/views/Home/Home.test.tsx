import { fireEvent, screen, waitFor } from '@testing-library/react';
import { SidebarProvider } from '@vulh/dsys';
import Cookies from 'js-cookie';

import { AUTH_TOKEN_COOKIE } from '~/constants/authConstant';
import { ROUTERS } from '~/constants/routers';
import { makePage, mockGraphql } from '~/test/graphql';
import { mockRouter } from '~/test/navigation';
import { renderWithProviders } from '~/test/renderWithProviders';

import Home from './Home';

const renderHome = () =>
  renderWithProviders(
    <SidebarProvider>
      <Home />
    </SidebarProvider>,
  );

describe('Home', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => Cookies.remove(AUTH_TOKEN_COOKIE));

  it('shows the guest welcome with links to sign in and create an account when signed out', () => {
    renderHome();

    expect(screen.getByRole('link', { name: 'guestDashboard.createAnAccount' })).toHaveAttribute(
      'href',
      ROUTERS.SIGN_UP,
    );
    expect(screen.getByRole('link', { name: 'common.signIn' })).toHaveAttribute('href', ROUTERS.SIGN_IN);
  });

  it('opens the first page when signed in', async () => {
    Cookies.set(AUTH_TOKEN_COOKIE, 'token');
    mockGraphql({ childPages: () => ({ pages: [{ __typename: 'Page', id: 'p1', position: 'a0' }] }) });
    renderHome();

    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/p/p1'));
  });

  it('without pages, creates the first one in one click', async () => {
    Cookies.set(AUTH_TOKEN_COOKIE, 'token');
    const requests = mockGraphql({
      childPages: () => ({ pages: [] }),
      createPage: () => ({ createPage: makePage({ id: 'new', title: '' }) }),
    });
    renderHome();

    fireEvent.click(await screen.findByRole('button', { name: 'workspace.empty.create' }));

    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith(expect.stringMatching(/^\/p\/.+/)));
    const id = String(mockRouter.push.mock.calls[0][0]).replace('/p/', '');
    await waitFor(() =>
      expect(requests.at(-1)?.variables).toEqual({ input: { id, parentId: null, position: 'a0', title: '' } }),
    );
  });

  it('offers Retry when the pages could not be loaded', async () => {
    Cookies.set(AUTH_TOKEN_COOKIE, 'token');
    mockGraphql({});
    renderHome();

    expect(await screen.findByRole('button', { name: 'workspace.loadError.retry' })).toBeInTheDocument();
    expect(screen.queryByText('workspace.empty.title')).not.toBeInTheDocument();
  });
});
