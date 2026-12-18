---
name: lint-and-format
description: ESLint + Prettier + TypeScript workflow for notiq-viewer. Use when linting, formatting, fixing eslint or tsc errors, ordering imports, or when the user asks about code style.
---

# Lint and format

notiq-viewer uses **ESLint 8** (`.eslintrc.cjs`, airbnb + airbnb-typescript + sonarjs + type-checked
`@typescript-eslint` rules) and **Prettier** (`.prettierrc`: `printWidth: 120`, single quotes, semicolons,
`trailingComma: "all"`, 2-space indent). Adapted from the DI-PDF-Remaster `lint-and-format` skill.

Formatting belongs to Prettier only: ESLint runs it as the `prettier/prettier` rule, so code Prettier would
change fails lint. Never add ESLint rules about commas, quotes or wrapping; they would fight `.prettierrc` and
make format-on-save produce lint errors. Fix formatting with `npm run format` or `npx eslint --fix <files>`.

| Task | Command |
|---|---|
| Lint | `npm run lint` |
| Fix | `npm run lint:fix` |
| Format | `npm run format` |
| Types | `npm run typecheck` |

CI (`.github/workflows/ci.yml`) fails on any lint error **or warning** (`--max-warnings=0`) and on any type error.

## Before finishing code changes

Lint the files you touched: `npx eslint <files>` (faster than the full run), then `npm run typecheck`. Do not run
a repo-wide `lint:fix` or `format` unless asked: it rewrites unrelated files and bloats the diff.

## Import order (`import/order` = error)

Groups separated by a blank line, alphabetized case-insensitively, **no blank lines inside a group**:

1. External packages and Node builtins
2. App alias `~/…`
3. Relative imports (`./`, `../`), with `./*.module.scss` last

```ts
import { Button } from '@mantine/core';
import { useState } from 'react';

import { useTranslation } from '~/hooks/useTranslation';

import { useSignIn } from './hooks/useSignIn';
import styles from './SignIn.module.scss';
```

Use the `~/` alias for anything outside the current feature folder. There is no `baseUrl`, so bare imports such as
`hooks/useTranslation` don't resolve.

## Rules agents trip on

- `unused-imports/no-unused-imports` and `unused-imports/no-unused-vars` are **errors**. Prefix intentionally unused args with `_`.
- `@typescript-eslint/no-unsafe-*`: errors. Apollo `client.query()` / `mutate()` return `any` data unless you pass the
  result type: `client.query<{ currentPlan?: CurrentPlan }>({ ... })`. Do that instead of casting.
- `@typescript-eslint/ban-types`: no `Function`; write the signature, e.g. `(value: boolean) => void`.
- `@typescript-eslint/no-shadow`, `no-use-before-define`: errors.
- `import/no-extraneous-dependencies`: import only packages in `package.json`. Test files, `src/setupTests.ts`,
  `src/test/**` and `vite.config.ts` may use devDependencies.
- `import/no-unresolved`: error.
- `sonarjs/cognitive-complexity`: error above 36. Split the component or move logic into a hook.
- `react-hooks/rules-of-hooks`: error. Keep dependency arrays complete.
- `no-console`: only `console.warn` / `console.error`.
- `no-empty`: an empty `catch {}` is an error; log or handle it.
- `@typescript-eslint/no-floating-promises`: `await` it, `.catch()` it, or mark fire-and-forget with `void`
  (`void navigate(ROUTERS.HOME)`; React Router 7's `navigate` can return a promise). `no-void` allows it as a statement.
- `consistent-return` in effects: if the effect returns a cleanup, early exits `return undefined;`.
- `react/react-in-jsx-scope` is off: the automatic JSX runtime needs no `import React`.
- Env vars: `import.meta.env.REACT_APP_*` (typed in `src/vite-env.d.ts`), never `process.env`.

## Tests

`npm test` (Vitest + Testing Library, jsdom). Put `Foo.test.tsx` next to `Foo.tsx`; render components with
`renderWithProviders` from `~/test/renderWithProviders` (Mantine, a fresh Redux store, a router). Options: `user` to
render signed in, `path` to mount the page at, `routes` to add marker routes for asserting navigation. Mock
`~/services/graphServices` with `vi.mock` instead of hitting the network. `vi`, `describe`, `it`, `expect`
are globals.
