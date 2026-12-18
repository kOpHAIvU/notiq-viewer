---
name: lint-and-format
description: ESLint + Prettier + TypeScript workflow for notiq-viewer. Use when linting, formatting, fixing eslint or tsc errors, ordering imports, or when the user asks about code style.
---

# Lint and format

notiq-viewer uses **ESLint 9** with a flat config (`eslint.config.mjs`: `@eslint/js`, type-checked
`typescript-eslint`, React, react-hooks 7, jsx-a11y, import, SonarJS, `@next/eslint-plugin-next`) and **Prettier 3**
(`.prettierrc`: `printWidth: 120`, single quotes, semicolons, `trailingComma: "all"`, 2-space indent). Same base
as DI-PDF-Remaster's viewer.

Formatting belongs to Prettier only: ESLint runs it as the `prettier/prettier` rule, so code Prettier would
change fails lint. Never add ESLint rules about commas, quotes or wrapping; they would fight `.prettierrc` and
make format-on-save produce lint errors. Fix formatting with `npm run format` or `npx eslint --fix <files>`.

| Task | Command |
|---|---|
| Lint | `npm run lint` |
| Fix | `npm run lint:fix` |
| Format | `npm run format` |
| Types | `npm run typecheck` (`next typegen` + `tsc`) |

CI (`.github/workflows/ci.yml`) fails on any lint error **or warning** (`--max-warnings=0`) and on any type error.

ESLint 10 exists, but `eslint-plugin-react`, `eslint-plugin-jsx-a11y` and `eslint-plugin-import` don't accept it as a
peer yet. Don't upgrade until they do: it would need `--legacy-peer-deps`, which this repo doesn't allow.

## Before finishing code changes

Lint the files you touched: `npx eslint <files>` (faster than the full run), then `npm run typecheck`. Do not run
a repo-wide `lint:fix` or `format` unless asked: it rewrites unrelated files and bloats the diff. When chaining
checks with `&&`, don't pipe them through `tail`/`grep`: the pipe hides the failing exit code.

## Import order (`import/order` = error)

Groups separated by a blank line, alphabetized case-insensitively, **no blank lines inside a group**:

1. External packages and Node builtins (`@vulh/dsys`, `next/*`, `react`, `node:path`…)
2. App alias `~/…`
3. Relative imports (`./`, `../`)

```ts
import { Button, Input } from '@vulh/dsys';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { FormField } from '~/components/FormField';
import { useTranslation } from '~/hooks/useTranslation';

import { useSignIn } from './hooks/useSignIn';
```

Use the `~/` alias for anything outside the current feature folder.

## Rules agents trip on

- `unused-imports/no-unused-imports` and `unused-imports/no-unused-vars` are **errors**. Prefix intentionally unused args with `_`.
- `@typescript-eslint/no-unsafe-*`: errors. Apollo `client.query()` / `mutate()` return `any` data unless you pass the
  result type: `client.query<GetCurrentUserResponse>({ ... })`. Do that instead of casting.
  Next.js types `*.svg` imports as `any`, so don't `import logo from './x.svg'`: put the file in `public/images/`,
  add its path to `src/constants/images.ts`, and pass that string to `next/image` (`unoptimized` for SVG) or
  `<Illustration>`.
- `@typescript-eslint/no-floating-promises`: `await` it, `.catch()` it, or mark fire-and-forget with `void`.
  `no-void` allows it only as a statement, so inside an arrow write a block: `onChange={() => { void save(); }}`.
- `@typescript-eslint/no-misused-promises`: async handlers in JSX attributes are fine; elsewhere wrap them.
- `sonarjs/deprecation`: errors on deprecated APIs. Common ones: `FormEvent` → `SubmitEvent` / `ChangeEvent`,
  `next/image` `priority` → `preload`.
- `sonarjs/super-linear-regex`: a regex that can backtrack badly is an error; parse with string methods instead
  (see `isValidEmail` in `src/utils/validation.ts`).
- `react-hooks/*` (v7, includes the React Compiler rules): keep dependency arrays complete; for callbacks an effect
  must call without re-running, use `useEffectEvent` (React 19.2+).
- `@typescript-eslint/no-shadow`, `no-use-before-define`: errors.
- `import/no-extraneous-dependencies`: import only packages in `package.json`. `@vulh/dsys` is allowed: it's the
  `dsys/` submodule, declared in `import/core-modules`.
- `no-console`: only `console.warn` / `console.error`.
- `consistent-return` in effects: if the effect returns a cleanup, early exits `return undefined;`.
- Env vars: `process.env.NEXT_PUBLIC_*` written out in full (Next.js only inlines that literal form), read once in
  `src/constants/urls.ts`.
- Components that use state, effects, browser APIs or event handlers start with `'use client';`. Route files in
  `src/app/` stay server components that render a view; `metadata` exports only work there.

## Tests

`npm test` (Vitest + Testing Library, jsdom). Put `Foo.test.tsx` next to `Foo.tsx`; render components with
`renderWithProviders` from `~/test/renderWithProviders` (a fresh Redux store; pass `user` to render signed in).
`next/navigation` is mocked in `src/setupTests.ts`: assert navigation with
`expect(mockRouter.push).toHaveBeenCalledWith(ROUTERS.HOME)` (`mockRouter` from `~/test/navigation`), and links with
`toHaveAttribute('href', …)`. No translations are loaded, so assert on keys (`'common.signIn'`). Mock
`~/services/graphServices` with `vi.mock` instead of hitting the network. `vi`, `describe`, `it`, `expect` are globals.
