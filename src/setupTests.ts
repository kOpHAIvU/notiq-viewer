import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';

import { mockRouter } from '~/test/navigation';

// jsdom has no ResizeObserver; Radix (Checkbox, Select…) measures elements with it.
globalThis.ResizeObserver ??= class {
  observe() {}

  unobserve() {}

  disconnect() {}
};

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
