# Notiq Viewer

Frontend application for **Notiq**, a Notion-like workspace and knowledge management platform.

## 🔗 Related Repository

👉 Backend API: https://github.com/kOpHAIvU/notiq-backend

## What it does

The sign-in and sign-up front end for Notiq:

- Email/password **sign up** and **sign in**
- **Google** sign-in
- A **workspace** for signed-in users: sidebar, and pages at `/p/<id>` with breadcrumb, title, icon, cover, favorite,
  duplicate, move and trash. `/` opens the last page. The block editor and page tree come next (`docs/specs/`)
- English and Vietnamese, switchable from the header or the account menu
- Light and dark mode, following the operating system

## Tech stack

- **Next.js 16** (App Router) + **React 19**
- **[@vulh/dsys](https://github.com/kOpHAIvU/dsys)** design system: shadcn/ui-style components on Radix, Tailwind CSS v4,
  Font Awesome icons
- **Apollo Client** for GraphQL, **Redux Toolkit** for the signed-in user
- **i18next** via `public/i18n/translation-*.json`
- **Vitest** + **Testing Library** for unit tests

## Prerequisites

- Node.js 22 (see `.nvmrc`; `nvm use` picks it up)
- npm

`npm install` works without `--legacy-peer-deps`. Keep it that way: if a new package needs that flag, its peer
ranges conflict with ours, so pick a compatible version instead.

## Setup

Clone with the design-system submodule:

```bash
git clone --recurse-submodules https://github.com/kOpHAIvU/notiq-viewer.git
```

Already cloned without it:

```bash
git submodule update --init
```

Install dependencies (this also installs and builds `dsys/`, see below):

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Set the values in `.env.local`:

- `NEXT_PUBLIC_GRAPHQL_URI`: backend GraphQL endpoint (example: `http://localhost:8080/graphql`)
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: Google OAuth client ID (Google sign-in is disabled without it)

Both are inlined into the browser bundle at build time, so they are public; never put a secret in a `NEXT_PUBLIC_`
variable. Read them as `process.env.NEXT_PUBLIC_…` written out in full (see `src/constants/urls.ts`): Next.js only
inlines the literal form.

## Run locally

```bash
npm run dev
```

Dev server: `http://localhost:3000`

The workspace needs the backend's pages API (notiq-backend `docs/specs/pages-api.md`); covers and uploaded icons need
`docs/specs/image-upload-s3.md` too. Without them, signing in works but `/` shows "Couldn't load your pages".

## Design system (dsys)

`@vulh/dsys` lives in `./dsys` as a git submodule, the same setup as DI-PDF-Remaster. It is **not** an npm dependency:

- `scripts/build-dsys.cjs` runs before `npm install`, `npm run dev` and `npm run build`. It installs dsys's own
  dependencies and builds `dsys/dist` if it isn't built yet.
- `@vulh/dsys` is aliased to `dsys/dist` in `next.config.ts` (bundling), `tsconfig.json` (types) and
  `vitest.config.mts` (tests). React and Font Awesome are pinned to this app's copies in all three, so there is only
  one of each.
- Styles: `src/app/globals.css` imports Tailwind and `dsys/dist/theme.css` (tokens, dark mode, `@theme` mapping).
  Use the semantic token classes (`bg-background`, `text-muted-foreground`, `bg-primary`…), not raw colors.

Use the components straight from the package:

```tsx
import { Button, Input } from '@vulh/dsys';
```

To update dsys to its latest `main`:

```bash
git submodule update --remote dsys
```

```bash
npm run dsys:build
```

Then commit the new `dsys` pointer.

## Build

```bash
npm run build   # production build to .next/
npm start       # serve it on http://localhost:3000
```

Every page renders in the browser (auth state lives in a cookie and translations load at runtime), so the app can
also be exported as plain static files:

```bash
STATIC_EXPORT=true npm run build   # writes ./out, deployable to any static host
```

Page ids aren't known at build time, so the export writes one file for all of them: have the host serve
`/p/_/index.html` for every `/p/<id>` (and `/p/_/*` for `/p/<id>/*`).

## Test

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

Tests sit next to the code they cover as `*.test.ts(x)`. Use `renderWithProviders` from `src/test/` to render with a
fresh Redux store; pass `user` to render signed in. `next/navigation` is mocked in `src/setupTests.ts`: assert
navigation on `mockRouter.push` from `src/test/navigation.ts`, and set `mockLocation.pathname` for the current path.
`mockGraphql` from `src/test/graphql.ts` fakes the backend per operation, under the real Apollo client. Translations are not loaded in tests, so `t('a.b')`
renders the key `a.b`.

## Lint and typecheck

```bash
npm run lint
npm run lint:fix
npm run typecheck
```

ESLint 9 flat config (`eslint.config.mjs`): typescript-eslint with type information, React and hooks, accessibility,
import order, SonarJS, the Next.js rules, and Prettier as a rule. ESLint 10 is out, but `eslint-plugin-react`,
`eslint-plugin-jsx-a11y` and `eslint-plugin-import` don't support it yet; upgrading now would need
`--legacy-peer-deps`.

## Project layout

```
src/
  app/          Next.js routes: (workspace)/ (`/` and `/p/[pageId]`), auth/signin, auth/signup, not-found, root layout
  views/        page bodies (Home, Page, SignIn, SignUp) with their hooks and tests
  layout/       page frames (WorkspaceLayout with sidebar, HomeLayout for guests, AuthLayout, NotFoundLayout)
  components/   shared UI built from dsys (AuthCard, FormField, PasswordInput, Header, …)
  providers/    client-side providers: Apollo, Redux, i18n
  services/     GraphQL calls (sign in/up, current user, pages) and image upload
  graphql/      queries, mutations, fragments
public/
  i18n/         translation-en.json, translation-vi.json
  images/       logo and illustrations
```

## CI

`.github/workflows/ci.yml` checks out the dsys submodule, then runs `npm audit --audit-level=critical` on both lockfiles
(the app's and `dsys/`), lint, typecheck, unit tests and the build on every pull request. Any critical advisory fails
the run. Lint fails on any warning, and on code Prettier would reformat (`prettier/prettier`), so format-on-save
and lint always agree.
