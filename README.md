# Notiq Viewer

Frontend application for **Notiq**, a Notion-like workspace and knowledge management platform.


## 🔗 Related Repository

👉 Backend API: https://github.com/kOpHAIvU/notiq-backend

## What it does

The sign-in and sign-up front end for Notiq:

- Email/password **sign up** and **sign in**
- **Google** sign-in
- A home page that greets the signed-in user, with sign out
- English and Vietnamese

## Tech stack

- **React 18** built with **Vite**
- **Vitest** + **Testing Library** for unit tests
- **Apollo Client** for GraphQL, **Redux Toolkit** for the signed-in user
- **Mantine** UI
- **i18n** via `public/i18n/translation-*.json`

## Prerequisites

- Node.js 22 (see `.nvmrc`; `nvm use` picks it up)
- npm

`npm install` works without `--legacy-peer-deps`. Keep it that way: if a new package needs that flag, its peer
ranges conflict with ours, so pick a compatible version instead.

## Setup

Install dependencies:

```bash
npm install
```

Create local environment file:

```bash
cp .env.example .env
```

Set the values in `.env`:

- `REACT_APP_GRAPHQL_URI`: backend GraphQL endpoint (example: `http://localhost:8080/graphql`)
- `REACT_APP_GOOGLE_CLIENT_ID`: Google OAuth client ID (Google sign-in is disabled without it)

## Run locally

```bash
npm start
```

Default dev server URL: `http://localhost:3000`

Env vars keep the `REACT_APP_` prefix (Vite is configured with `envPrefix: 'REACT_APP_'`). Read them with
`import.meta.env.REACT_APP_*`, not `process.env`.

## Build

```bash
npm run build     # typecheck, then build to ./build
npm run preview   # serve ./build locally
```

## Test

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

Tests sit next to the code they cover as `*.test.ts(x)`. Use `renderWithProviders` from `src/test/` to render
components inside Mantine, Redux and a router; pass `user` to render signed in.

## Lint and typecheck

```bash
npm run lint
npm run lint:fix
npm run typecheck
```

## CI

`.github/workflows/ci.yml` runs lint, typecheck, unit tests and the build on every pull request.
Lint fails on any warning, and on code Prettier would reformat (`prettier/prettier`), so format-on-save and lint
always agree.

## Development notes

- This app is designed to work with the Notiq backend GraphQL API.