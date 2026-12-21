import 'fake-indexeddb/auto';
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

// Nor does it lay text out. ProseMirror (the page editor) asks where the cursor is.
const layoutStubs: [object, string, () => unknown][] = [
  [Range.prototype, 'getClientRects', () => []],
  [Range.prototype, 'getBoundingClientRect', () => new DOMRect()],
  [Document.prototype, 'elementFromPoint', () => null],
  [Element.prototype, 'scrollIntoView', () => undefined],
  [Element.prototype, 'hasPointerCapture', () => false],
];
layoutStubs.forEach(([target, name, value]) => {
  if (!(name in target)) Object.defineProperty(target, name, { value, configurable: true, writable: true });
});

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
