import { fireEvent, screen } from '@testing-library/react';
import Cookies from 'js-cookie';

import { AUTH_TOKEN_COOKIE } from '~/constants/authConstant';
import { ROUTERS } from '~/constants/routers';
import { renderWithProviders } from '~/test/renderWithProviders';

import Home from './Home';

const user = { id: 'u1', email: 'alice@example.com', fullName: 'Alice' };

describe('Home', () => {
  it('shows the guest welcome with a link to create an account when signed out', () => {
    renderWithProviders(<Home />);

    expect(screen.getByText('guestDashboard.createAnAccount')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'home.signOut' })).not.toBeInTheDocument();
  });

  it('greets the signed-in user', () => {
    renderWithProviders(<Home />, { user });

    expect(screen.getByText('home.welcome')).toBeInTheDocument();
    expect(screen.getByText('home.signedInAs')).toBeInTheDocument();
  });

  it('signs out: clears the token and the user, then goes to the sign-in page', () => {
    Cookies.set(AUTH_TOKEN_COOKIE, 'token');
    const { store } = renderWithProviders(<Home />, { user, routes: [ROUTERS.SIGN_IN] });

    fireEvent.click(screen.getByRole('button', { name: 'home.signOut' }));

    expect(Cookies.get(AUTH_TOKEN_COOKIE)).toBeUndefined();
    expect(store.getState().user.info).toBeNull();
    expect(screen.getByText(`route:${ROUTERS.SIGN_IN}`)).toBeInTheDocument();
  });
});
