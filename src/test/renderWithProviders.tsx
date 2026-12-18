import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';

import type { Profile } from '~/interfaces/user.interface';
import { makeStore } from '~/reduxStore/store';

interface ProviderOptions extends Omit<RenderOptions, 'wrapper'> {
  /** Signed-in user to preload into the store. */
  user?: Profile | null;
}

/**
 * Renders with a fresh Redux store. No i18n instance, so `t('x.y')` renders the key itself and tests can assert on
 * keys. Navigation goes to `mockRouter` (src/test/navigation.ts).
 */
export const renderWithProviders = (ui: ReactElement, { user = null, ...options }: ProviderOptions = {}) => {
  const store = makeStore(user);
  const result = render(<Provider store={store}>{ui}</Provider>, options);
  return { store, ...result };
};
