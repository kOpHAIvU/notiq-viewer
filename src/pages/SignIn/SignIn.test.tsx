import { fireEvent, screen, waitFor } from '@testing-library/react';

import { AUTH_ERROR_CODE } from '~/constants/authErrors';
import { ROUTERS } from '~/constants/routers';
import { login } from '~/services/graphServices';
import { renderWithProviders } from '~/test/renderWithProviders';

import { SignIn } from './SignIn';

vi.mock('~/services/graphServices', () => ({
  login: vi.fn(),
  loginWithGoogle: vi.fn(),
}));

const loginMock = vi.mocked(login);

const renderSignIn = () => renderWithProviders(<SignIn />, { path: ROUTERS.SIGN_IN, routes: [ROUTERS.HOME] });

const fillAndSubmit = (email: string, password: string) => {
  fireEvent.change(screen.getByLabelText(/common.email/), { target: { value: email } });
  fireEvent.change(screen.getByLabelText(/common.password/), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'common.signIn' }));
};

describe('SignIn', () => {
  afterEach(() => {
    loginMock.mockReset();
  });

  it('asks for email and password before calling the API', () => {
    renderSignIn();

    fireEvent.click(screen.getByRole('button', { name: 'common.signIn' }));

    expect(screen.getAllByText('validation.required')).toHaveLength(2);
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('goes to the home page after a successful sign-in', async () => {
    loginMock.mockResolvedValue({ success: true, user: { id: 'u1' } });
    renderSignIn();

    fillAndSubmit('alice@example.com', 'Str0ng!pw');

    expect(await screen.findByText(`route:${ROUTERS.HOME}`)).toBeInTheDocument();
    expect(loginMock).toHaveBeenCalledWith('alice@example.com', 'Str0ng!pw');
  });

  it('shows a translated error when the account does not exist', async () => {
    loginMock.mockResolvedValue({
      success: false,
      code: AUTH_ERROR_CODE.USER_NOT_FOUND,
      message: 'User not found. Please sign up first.',
    });
    renderSignIn();

    fillAndSubmit('nobody@example.com', 'Str0ng!pw');

    await waitFor(() => expect(screen.getByText('signIn.userNotFoundError')).toBeInTheDocument());
  });
});
