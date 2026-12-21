/** The router every component gets from `useRouter()` in tests (see setupTests.ts). Assert on `mockRouter.push`. */
export const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
};

/** What `usePathname()` returns in tests. Set it before rendering; it's reset to `/` after each test. */
export const mockLocation = { pathname: '/' };
