import { ApolloProvider } from '@apollo/client';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Cookies from 'js-cookie';

import { AUTH_TOKEN_COOKIE } from '~/constants/authConstant';
import { ROUTERS } from '~/constants/routers';
import { client } from '~/services/apollo/client';
import { mockGraphql } from '~/test/graphql';
import { mockLocation, mockRouter } from '~/test/navigation';
import { renderWithProviders } from '~/test/renderWithProviders';

import WorkspaceLayout from '.';

const alice = {
  __typename: 'User',
  id: 'u1',
  email: 'alice@example.com',
  fullName: 'Alice',
  provider: null,
  createdAt: null,
};

const renderLayout = () =>
  renderWithProviders(
    <ApolloProvider client={client}>
      <WorkspaceLayout>content</WorkspaceLayout>
    </ApolloProvider>,
  );

describe('WorkspaceLayout', () => {
  beforeEach(() => client.clearStore());
  afterEach(() => Cookies.remove(AUTH_TOKEN_COOKIE));

  it('sends a signed-out visitor to sign in, and back to the page afterwards', () => {
    mockLocation.pathname = '/p/p1';
    renderLayout();

    expect(mockRouter.replace).toHaveBeenCalledWith('/auth/signin?next=%2Fp%2Fp1');
    expect(screen.queryByText('content')).not.toBeInTheDocument();
  });

  it('shows the guest page at / when signed out', () => {
    renderLayout();

    expect(screen.getByText('content')).toBeInTheDocument();
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('shows the shell, loads the user, and signs out from the account menu', async () => {
    Cookies.set(AUTH_TOKEN_COOKIE, 'token');
    mockGraphql({ getCurrentUser: () => ({ getCurrentUser: alice }) });
    const { store } = renderLayout();

    expect(screen.getByText('content')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'workspace.skipToContent' })).toHaveAttribute('href', '#page');
    await userEvent.click(await screen.findByRole('button', { name: /sidebar.workspace/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'sidebar.signOut' }));

    expect(Cookies.get(AUTH_TOKEN_COOKIE)).toBeUndefined();
    expect(store.getState().user.info).toBeNull();
    expect(mockRouter.push).toHaveBeenCalledWith(ROUTERS.SIGN_IN);
  });

  it('drops a token the server does not know', async () => {
    Cookies.set(AUTH_TOKEN_COOKIE, 'expired');
    mockLocation.pathname = '/p/p1';
    mockGraphql({ getCurrentUser: () => ({ getCurrentUser: null }) });
    renderLayout();

    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/auth/signin?next=%2Fp%2Fp1'));
    expect(Cookies.get(AUTH_TOKEN_COOKIE)).toBeUndefined();
  });

  it('stays signed in when the server cannot be reached', async () => {
    Cookies.set(AUTH_TOKEN_COOKIE, 'token');
    const requests = mockGraphql({});
    renderLayout();

    await waitFor(() => expect(requests.map(({ name }) => name)).toContain('getCurrentUser'));
    expect(await screen.findByText('content')).toBeInTheDocument();
    expect(Cookies.get(AUTH_TOKEN_COOKIE)).toBe('token');
  });
});
