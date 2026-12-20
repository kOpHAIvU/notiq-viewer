import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';

import { mockLocation, mockRouter } from '~/test/navigation';

// jsdom has no ResizeObserver; Radix (Checkbox, Select…) measures elements with it.
globalThis.ResizeObserver ??= class {
  observe() {}

  unobserve() {}

  disconnect() {}
};

// jsdom has no matchMedia either. Nothing matches: the layout behaves as on a screen between 768 and 1023 px.
globalThis.matchMedia ??= (query) =>
  ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }) as unknown as MediaQueryList;

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  usePathname: () => mockLocation.pathname,
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  cleanup();
  mockLocation.pathname = '/';
  vi.clearAllMocks();
});
