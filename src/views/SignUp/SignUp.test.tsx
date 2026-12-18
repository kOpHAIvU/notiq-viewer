import { fireEvent, screen, waitFor } from '@testing-library/react';

import { AUTH_ERROR_CODE } from '~/constants/authErrors';
import { ROUTERS } from '~/constants/routers';
import { register } from '~/services/graphServices';
import { mockRouter } from '~/test/navigation';
import { renderWithProviders } from '~/test/renderWithProviders';

import { SignUp } from './SignUp';

vi.mock('~/services/graphServices', () => ({
  register: vi.fn(),
  loginWithGoogle: vi.fn(),
}));

const registerMock = vi.mocked(register);

const fill = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

const fillForm = ({ confirm = 'Str0ng!pw' } = {}) => {
  fill(/signUp.fullName/, 'Alice');
  fill(/signUp.email/, 'alice@example.com');
  fill(/^common.password/, 'Str0ng!pw');
  fill(/signUp.rePassword/, confirm);
};

const submitButton = () => screen.getByRole('button', { name: 'common.signUp' });

describe('SignUp', () => {
  it('keeps the submit button disabled until the terms are accepted', () => {
    renderWithProviders(<SignUp />);

    expect(submitButton()).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(submitButton()).toBeEnabled();
  });

  it('flags mismatched passwords without calling the API', () => {
    renderWithProviders(<SignUp />);
    fillForm({ confirm: 'Different1!' });
    fireEvent.click(screen.getByRole('checkbox'));

    fireEvent.click(submitButton());

    expect(screen.getByText('validation.passwordMismatch')).toBeInTheDocument();
    expect(registerMock).not.toHaveBeenCalled();
  });

  it('creates the account and goes home', async () => {
    registerMock.mockResolvedValue({ success: true, user: { id: 'u1' } });
    renderWithProviders(<SignUp />);
    fillForm();
    fireEvent.click(screen.getByRole('checkbox'));

    fireEvent.click(submitButton());

    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith(ROUTERS.HOME));
    expect(registerMock).toHaveBeenCalledWith('Alice', 'alice@example.com', 'Str0ng!pw');
  });

  it('marks the email field when the address is already registered', async () => {
    registerMock.mockResolvedValue({ success: false, code: AUTH_ERROR_CODE.USED_EMAIL, message: 'used' });
    renderWithProviders(<SignUp />);
    fillForm();
    fireEvent.click(screen.getByRole('checkbox'));

    fireEvent.click(submitButton());

    expect(await screen.findByText('validation.emailAlreadyRegistered')).toBeInTheDocument();
    expect(screen.getByLabelText(/signUp.email/)).toHaveAttribute('aria-invalid', 'true');
  });
});
