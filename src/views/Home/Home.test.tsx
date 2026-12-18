import { fireEvent, screen } from '@testing-library/react';
import Cookies from 'js-cookie';

import { AUTH_TOKEN_COOKIE } from '~/constants/authConstant';
import { ROUTERS } from '~/constants/routers';
import { mockRouter } from '~/test/navigation';
import { renderWithProviders } from '~/test/renderWithProviders';

import Home from './Home';

const user = { id: 'u1', email: 'alice@example.com', fullName: 'Alice' };

describe('Home', () => {
  it('shows the guest welcome with links to sign in and create an account when signed out', () => {
    renderWithProviders(<Home />);

    expect(screen.getByRole('link', { name: 'guestDashboard.createAnAccount' })).toHaveAttribute(
      'href',
      ROUTERS.SIGN_UP,
    );
    expect(screen.getByRole('link', { name: 'common.signIn' })).toHaveAttribute('href', ROUTERS.SIGN_IN);
    expect(screen.queryByRole('button', { name: 'home.signOut' })).not.toBeInTheDocument();
  });

  it('greets the signed-in user', () => {
    renderWithProviders(<Home />, { user });

    expect(screen.getByRole('heading', { name: 'home.welcome' })).toBeInTheDocument();
    expect(screen.getByText('home.signedInAs')).toBeInTheDocument();
  });

  it('signs out: clears the token and the user, then goes to the sign-in page', () => {
    Cookies.set(AUTH_TOKEN_COOKIE, 'token');
    const { store } = renderWithProviders(<Home />, { user });

    fireEvent.click(screen.getByRole('button', { name: 'home.signOut' }));

    expect(Cookies.get(AUTH_TOKEN_COOKIE)).toBeUndefined();
    expect(store.getState().user.info).toBeNull();
    expect(mockRouter.push).toHaveBeenCalledWith(ROUTERS.SIGN_IN);
  });
});
