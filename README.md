# Notiq Viewer

Frontend application for **Notiq**, a Notion-like workspace and knowledge management platform.


## 🔗 Related Repository

👉 Backend API: https://github.com/kOpHAIvU/notiq-backend

## Product highlights

- Modern workspace UI for content organization and collaboration
- **Google OAuth** sign-in flow
- Billing and upgrade journeys connected to **ZaloPay** and **VNPay**
- File and media flows backed by **S3** through backend APIs
- Internationalization support (English and Vietnamese)

## Tech stack

- **React** (Create React App) with `react-app-rewired`
- **Apollo Client** for GraphQL communication
- **Mantine** UI
- **i18n** via `public/i18n/translation-*.json`

## Prerequisites

- Node.js (LTS recommended)
- npm

## Setup

Install dependencies:

```bash
npm install
```

Create local environment file:

```bash
cp .env.example .env
```

Set required values in `.env`:

- `REACT_APP_BE_URI`: backend base URL (example: `http://localhost:8080`)
- `REACT_APP_GRAPHQL_URI`: GraphQL endpoint (example: `http://localhost:8080/graphql`)
- `REACT_APP_GOOGLE_CLIENT_ID`: Google OAuth client ID
- `REACT_APP_FE_URI`: optional frontend base URL
- `REACT_APP_GOOGLE_API_KEY`: optional (if your Google integration needs it)

## Run locally

```bash
npm start
```

Default dev server URL: `http://localhost:3000`

## Build

```bash
npm run build
```

## Lint

```bash
npm run lint
npm run lint:fix
```

## Development notes

- `src/setupProxy.ts` adds COOP/COEP headers for local PDF/WebWorker scenarios.
- This app is designed to work with the Notiq backend GraphQL API.