import { fireEvent, screen, waitFor } from '@testing-library/react';

import { AUTH_ERROR_CODE } from '~/constants/authErrors';
import { ROUTERS } from '~/constants/routers';
import { login } from '~/services/graphServices';
import { mockRouter } from '~/test/navigation';
import { renderWithProviders } from '~/test/renderWithProviders';

import { SignIn } from './SignIn';

vi.mock('~/services/graphServices', () => ({
  login: vi.fn(),
  loginWithGoogle: vi.fn(),
}));

const loginMock = vi.mocked(login);

const fillAndSubmit = (email: string, password: string) => {
  fireEvent.change(screen.getByLabelText(/common.email/), { target: { value: email } });
  fireEvent.change(screen.getByLabelText(/common.password/), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'common.signIn' }));
};

describe('SignIn', () => {
  it('asks for email and password before calling the API', () => {
    renderWithProviders(<SignIn />);

    fireEvent.click(screen.getByRole('button', { name: 'common.signIn' }));

    expect(screen.getAllByText('validation.required')).toHaveLength(2);
    expect(screen.getByLabelText(/common.email/)).toHaveAttribute('aria-invalid', 'true');
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('clears a field error as soon as the field is edited', () => {
    renderWithProviders(<SignIn />);
    fireEvent.click(screen.getByRole('button', { name: 'common.signIn' }));

    fireEvent.change(screen.getByLabelText(/common.email/), { target: { value: 'a' } });

    expect(screen.getByLabelText(/common.email/)).toHaveAttribute('aria-invalid', 'false');
    expect(screen.getAllByText('validation.required')).toHaveLength(1);
  });

  it('submits with Enter, then goes to the home page', async () => {
    loginMock.mockResolvedValue({ success: true, user: { id: 'u1' } });
    renderWithProviders(<SignIn />);

    fireEvent.change(screen.getByLabelText(/common.email/), { target: { value: 'alice@example.com' } });
    fireEvent.change(screen.getByLabelText(/common.password/), { target: { value: 'Str0ng!pw' } });
    fireEvent.submit(screen.getByLabelText(/common.password/).closest('form') as HTMLFormElement);

    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith(ROUTERS.HOME));
    expect(loginMock).toHaveBeenCalledWith('alice@example.com', 'Str0ng!pw');
  });

  it('shows a translated error when the account does not exist', async () => {
    loginMock.mockResolvedValue({
      success: false,
      code: AUTH_ERROR_CODE.USER_NOT_FOUND,
      message: 'User not found. Please sign up first.',
    });
    renderWithProviders(<SignIn />);

    fillAndSubmit('nobody@example.com', 'Str0ng!pw');

    expect(await screen.findByRole('alert')).toHaveTextContent('signIn.userNotFoundError');
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('warns when the email belongs to a Google account', async () => {
    loginMock.mockResolvedValue({ success: false, code: AUTH_ERROR_CODE.GOOGLE_ONLY_ACCOUNT, message: 'x' });
    renderWithProviders(<SignIn />);

    fillAndSubmit('g@example.com', 'Str0ng!pw');

    expect(await screen.findByRole('alert')).toHaveTextContent('signIn.gmailAccountError');
  });

  it('shows and hides the password', () => {
    renderWithProviders(<SignIn />);
    const password = screen.getByLabelText(/common.password/);

    expect(password).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'accessibility.showPassword' }));
    expect(password).toHaveAttribute('type', 'text');
  });

  it('links to the sign-up page', () => {
    renderWithProviders(<SignIn />);

    expect(screen.getByRole('link', { name: 'common.signUp' })).toHaveAttribute('href', ROUTERS.SIGN_UP);
  });
});
