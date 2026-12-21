# Spec: Workspace layout and routes

| | |
|---|---|
| Status | Draft for review |
| Repos | `notiq-viewer` |
| Design | [`docs/design/workspace-layout.md`](../design/workspace-layout.md): dsys component trees, states, tokens (source of truth) · early sketch, not kept up to date: [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6) |
| Related specs | [Sidebar](./sidebar.md) · [Block editor](./block-editor.md) · [Autosave](./autosave.md) · [Image upload](./image-upload.md) |
| Date | 2026-12-20 |

## 1. Problem

Notiq today is sign-in, sign-up and a home page that greets the user (`src/views/Home`). There is no workspace to
write in. Before the sidebar, editor and saving can be built, the app needs the frame they live in: routes, the
signed-in shell, the page header and how all of it behaves from phone to desktop.

## 2. Goals

1. A signed-in user lands in a workspace shell (sidebar + page) in one step, on the page they last had open.
2. Every page has a stable URL that can be bookmarked and reloaded.
3. The shell mounts once; switching pages re-renders only the page, not the sidebar.
4. One page header carries breadcrumb, save status and page actions on every page.
5. Built only from `@vulh/dsys` components and tokens; works at 375 / 768 / 1280, light and dark, en and vi, by
   keyboard.

## 3. Non-goals

- What's inside the sidebar ([Sidebar](./sidebar.md)) and the page body ([Block editor](./block-editor.md)).
- Sharing: the Share button is drawn but disabled ("Coming soon" tooltip).
- An in-app theme switch (the app follows the OS, `src/constants/theme.ts`).
- Server-side rendering of pages: the workspace is client-rendered like the rest of the app (auth lives in a cookie
  read on the client).

## 4. User stories

- As a returning user, I want to open Notiq and be back on the page I was writing.
- As a new user, I want one obvious button to create my first page.
- As a user, I want to paste a page link to myself and open exactly that page.
- As a phone user, I want the page to fill the screen, with the sidebar a tap away.

## 5. Routes

| Route | Screen |
|---|---|
| `/` | Signed out: today's guest page. Signed in: redirect to the last opened page (`localStorage` `notiq.lastPageId`, checked against the server), else the first root page, else the empty state. |
| `/p/[pageId]` | Workspace with the page open. Unknown or not-owned id → `not-found` ("This page doesn't exist or was deleted", button "Back to my pages"). Trashed page → read-only with the trash banner (see [Sidebar](./sidebar.md) §Trash). |
| `/auth/*` | Unchanged. Signed-in users hitting `/auth/signin` go to `/`. |

`ROUTERS` in `src/constants/routers.ts` gains `PAGE: (id: string) => \`/p/${id}\``.

Empty state (no pages): dsys `Empty` with a Font Awesome file icon, "No pages yet", "Pages you create show up here
and in the sidebar.", primary `Button` "Create your first page".

## 6. Layout

```
┌──────────── Sidebar 256px ───────────┐┌──────────────── SidebarInset ─────────────────────────────┐
│ (see sidebar spec)                    ││ [≡] Product / Editor spec        ✓ Saved  Share  ☆  …     │ 44px header
│                                       ││ ┌──────────────── cover (optional) ────────────────────┐ │
│                                       ││ └──────────────────────────────────────────────────────┘ │
│                                       ││        [icon]                                            │
│                                       ││        Title                                             │
│                                       ││        blocks… (max-width 720px, centred)               │
└───────────────────────────────────────┘└──────────────────────────────────────────────────────────┘
```

Next.js App Router:

```
src/app/(workspace)/layout.tsx         'use client'; auth guard; SidebarProvider + AppSidebar + SidebarInset
src/app/(workspace)/p/[pageId]/page.tsx PageView (header + cover/icon/title + editor)
src/layout/WorkspaceLayout/            the shell component, mirrors AuthLayout / HomeLayout
src/views/Page/                        PageView, PageHeader, PageCover, PageTitle, hooks/
```

- **Auth guard**: no session → redirect to `/auth/signin?next=/p/…`; after sign-in, go back to `next` (same-origin
  paths only).
- **Loading**: the shell renders immediately; the page body shows dsys `Skeleton` lines (title + 6 lines) until the
  page loads. No full-screen spinners.
- **Errors**: network failure loading a page → `Alert variant="destructive"` in the page area with Retry; the
  sidebar stays usable.

### 6.1 Breakpoints

| Width | Sidebar | Page |
|---|---|---|
| `< 768` (designed at 375) | dsys `Sidebar` mobile mode: left `Sheet` from a 44 px hamburger in the header, scrim closes it, closes on navigation | 20 px side padding, cover 96 px, H1 30 px, 44 px touch targets, 16 px body text (no iOS zoom) |
| `768–1023` | Off-canvas, collapsed by default; `⌘\` toggles | 720 px column centred, 24 px padding |
| `≥ 1024` | Docked, dsys default width 16rem (256 px); `SidebarRail` toggles it; open state saved in dsys's `sidebar_state` cookie. Drag-to-resize isn't in dsys (design open question 1) | Same, plus a per-page "Full width" option in the page menu |

### 6.2 Page header

Left to right, 44 px tall, sticky at the top of `SidebarInset`:

| Element | Component | Behaviour |
|---|---|---|
| Sidebar toggle | `SidebarTrigger` | Shown when the sidebar is collapsed or on mobile. `aria-label` translated. |
| Breadcrumb | `Breadcrumb` | Ancestors + current title, each a link. Past 3 levels the middle collapses to `BreadcrumbEllipsis` with a `DropdownMenu`. Titles truncate with `…` and show in full in a `Tooltip`. |
| Save status | text + `Spinner` / `Icon`, `role="status"` `aria-live="polite"` | States and rules in [Autosave](./autosave.md). The header only hosts it. |
| Share | `Button variant="outline" size="sm"`, disabled | `Tooltip` "Sharing is coming soon". |
| Favorite | `Toggle` with star icon | `aria-pressed`; mirrors the sidebar Favorites list. |
| Page menu | `DropdownMenu` | Copy link, Duplicate, Move to…, Full width (`Switch`), Move to trash; plus "Last edited by you · <time>" footer. |

### 6.3 Cover, icon, title

- **Cover**: optional, 150 px desktop / 96 px phone, `object-fit: cover`. "Change cover" / "Remove" appear on hover
  (always visible on touch). Upload uses the [Image upload](./image-upload.md) flow with `purpose: 'cover'`.
- **Icon**: optional, 72 px box overlapping the cover by half. A Font Awesome icon (picker: `Popover` + `Tabs`
  Icons / Upload, searchable grid of a curated ~200 icons) or an uploaded image. No emoji (open question 1).
- **Add icon / Add cover** buttons (`Button variant="ghost" size="sm"`) appear above the title on hover/focus.
- **Title**: plain text, not an editor block. `contenteditable` with placeholder "Untitled", max 200 chars, pasted
  text is flattened to one line. `Enter` or `↓` at the end moves focus to the first block. Renames update the
  sidebar and breadcrumb live (shared Apollo cache entry `Page:<id>`). Saved through `updatePage` (see
  [Autosave](./autosave.md) §Metadata).
- The browser tab title is `<page title> · Notiq` ("Untitled · Notiq").

## 7. dsys component map (shell)

| UI | dsys |
|---|---|
| Shell | `SidebarProvider`, `Sidebar`, `SidebarInset`, `SidebarTrigger`, `SidebarRail` |
| Header | `Breadcrumb*`, `Button`, `Toggle`, `DropdownMenu*`, `Tooltip`, `Spinner`, `Icon` |
| Cover / icon pickers | `Popover`, `Tabs`, `Input`, `Button`, `FilePicker` |
| Empty / loading / errors | `Empty`, `Skeleton`, `Alert` |
| Toasts | `Toaster`, mounted once in `src/providers/AppProviders.tsx` (first use of it in the app) |

## 8. Keyboard

| Keys | Action |
|---|---|
| `⌘\` / `Ctrl+\` | Toggle sidebar (`SidebarProvider keyboardShortcut="\\"`; dsys's default `⌘B` would clash with Bold in the editor) |
| `⌘K` / `⌘P` | Search ([Sidebar](./sidebar.md)) |
| `⌘⌥N` | New page |
| `⌘⇧L` | Copy page link |
| `Esc` | Close the open menu / sheet; focus returns to its trigger |

A "Skip to page content" link is the first focusable element of the shell.

## 9. i18n

New keys under `workspace.*` (empty state, not-found, skip link), `page.header.*` (breadcrumb ellipsis, share
tooltip, favorite, page menu items) and `page.title.*` (placeholder, cover/icon buttons) in
`public/i18n/translation-{en,vi}.json`. Check the header at 375 px in Vietnamese: the page menu and breadcrumb must
not wrap the header onto two lines.

## 10. Testing

- Unit (Vitest): redirect logic for `/` (last page valid / deleted / none), `next` param sanitising, breadcrumb
  collapsing past 3 levels.
- Component: header renders every element with translated labels; title `Enter` moves focus; tab title updates.
- Manual: 375 / 768 / 1280, light/dark, en/vi, keyboard only (skip link, `⌘\`, focus return after `Esc`).

## 11. Acceptance criteria

- [ ] Signed-in `/` opens the last page; a user with no pages sees the empty state and creates a page in one click.
- [ ] `/p/<id>` survives a reload; another user's id or a deleted id shows not-found.
- [ ] Switching pages does not remount the sidebar (no flash, scroll position kept).
- [ ] The header shows breadcrumb, save status, Share (disabled), Favorite and page menu, and fits on one line at
      375 px in en and vi.
- [ ] Sidebar is a `Sheet` below 768 px, collapsible on tablet, docked from 1024 px.
- [ ] Only dsys components and semantic tokens are used; contrast passes in both themes.

## 12. Open questions

1. Emoji page icons: need an emoji picker in dsys and a carve-out in the "no emoji" rule for user content. v1 ships
   Font Awesome + uploaded images only.
2. "Full width" per page in v1, or later?
