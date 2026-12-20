# CLAUDE.md

Guidance for Claude Code in **notiq-viewer**, the web front end for Notiq (a Notion-like workspace). It talks to
[notiq-backend](https://github.com/kOpHAIvU/notiq-backend) over GraphQL; today it covers sign up, sign in (email and
Google), a home page and sign out.

## What it is

- **Next.js 16** App Router + **React 19**, TypeScript, Node 22 (`.nvmrc`)
- UI from **`@vulh/dsys`**, a git submodule in `./dsys` (not an npm dependency), on Tailwind CSS v4
- **Apollo Client** for GraphQL, **Redux Toolkit** for the signed-in user, **i18next** (English + Vietnamese)
- Every page renders client-side (auth lives in a cookie); `STATIC_EXPORT=true npm run build` exports to `./out`

## Commands

```bash
git submodule update --init   # if dsys/ is empty
npm install                   # also builds dsys/dist (preinstall); never use --legacy-peer-deps
npm run dev                   # http://localhost:3000
npm run lint                  # fails on any warning, including Prettier formatting
npm run typecheck
npm test                      # Vitest, run once
npm run build
npm audit --audit-level=critical               # CI fails on any critical advisory…
npm audit --audit-level=critical --prefix dsys # …in the app or the dsys submodule
```

Before finishing a change: `npx eslint <touched files>`, `npm run typecheck`, `npm test`. Don't run repo-wide
`lint:fix` or `format` unless asked.

## Layout

```
src/
  app/          routes: (home)/, auth/signin, auth/signup, not-found, layout.tsx, globals.css
  views/        page bodies (Home, SignIn, SignUp) with their hooks and tests
  layout/       page frames (HomeLayout, AuthLayout, NotFoundLayout)
  components/   shared UI built from dsys
  providers/    Apollo, Redux, i18n providers
  services/     GraphQL calls;  graphql/  queries, mutations, fragments
  features/     Redux slices;  reduxStore/  store + typed hooks
  constants/    routes, URLs, auth error map (authErrors.ts), languages
  localization/ i18n setup;  hooks/  app hooks (useTranslation)
  test/         renderWithProviders, navigation mock helpers
public/i18n/    translation-en.json, translation-vi.json
dsys/           @vulh/dsys submodule (has its own .claude/skills for dsys changes)
```

## Rules that matter most

- **UI**: build from `@vulh/dsys` components and semantic token classes (`bg-background`,
  `text-muted-foreground`…), never raw colors. See the `ui-ux-design` skill.
- **i18n**: no hardcoded user-visible text (including `aria-label`, `alt`, `placeholder`). Add every key to
  **both** `translation-en.json` and `translation-vi.json`. See the `i18n` skill.
- **Formatting** belongs to Prettier (`.prettierrc`, width 120, single quotes); ESLint enforces it plus
  `import/order`. Don't add style rules to ESLint. See the `lint-and-format` skill.
- **Backend errors**: auth error codes from the backend's `AuthErrorCode` map to translated messages in
  `src/constants/authErrors.ts`; keep the two in sync.
- **Tests**: `*.test.ts(x)` next to the code. Render with `renderWithProviders` from `src/test/` (pass `user` to
  render signed in); assert navigation on `mockRouter.push` from `src/test/navigation.ts`. Translations aren't
  loaded in tests, so `t('a.b')` renders `a.b`.
- **Dependencies**: `npm install` must work without `--legacy-peer-deps`; pick compatible versions instead. Don't
  upgrade to ESLint 10 yet.
- **Security audit**: CI fails on any critical `npm audit` advisory in either lockfile. When adding or upgrading a
  package, run both audit commands above. A critical in `dsys/` is fixed in the dsys repo (upgrade there, bump its
  patch version), then move the submodule pointer here. Never silence it with `--omit` or a lower audit level.
- **dsys**: to update it, `git submodule update --remote dsys`, `npm run dsys:build`, then commit the new pointer.

## Workflow

- Commits use `Type: Subject` (e.g. `Feat: Add a forgot-password link`); see the `commit` skill. No
  conventional-commit lowercase, no emoji.
- React work: `react-best-practices` and `composition-patterns` skills (React 19 rules apply).
- Skills index: `.claude/skills/README.md`.
