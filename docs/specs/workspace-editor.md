# Spec: Workspace, sidebar and block editor (Notion-style)

| | |
|---|---|
| Status | Draft for review |
| Repos | `notiq-viewer` (UI, editor, upload client), `notiq-backend` (pages API, autosave, S3 presigning) |
| Design | [`docs/design/workspace-editor`](../design/workspace-editor/README.md) · live canvas: [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6) |
| Date | 2026-12-20 |

## 1. Problem

Notiq today is sign-in, sign-up and a home page that greets the user (`src/views/Home`). There is nowhere to write.
The product promise is "a Notion-like workspace", so the next step is the core loop: open a page from a sidebar, type
into a block editor, drop in an image, and never think about saving.

## 2. Goals

1. A signed-in user lands in a workspace with a **sidebar page tree** and can create, nest, reorder, rename,
   favorite, trash and restore pages.
2. Pages are edited in a **block editor that behaves like Notion**: `/` slash menu, drag handles, nested blocks,
   Markdown shortcuts, inline formatting toolbar, to-dos, callouts, code, quotes, toggles, dividers, images.
3. **Autosave**: no Save button. Edits reach the server within ~1 s of the user pausing, survive a refresh, a lost
   connection and closing the tab, and two tabs can't silently overwrite each other.
4. **Images upload straight from the browser to S3** (the API never proxies file bytes), with progress, cancel,
   validation and clear failure states. The bucket stays private.
5. Every screen is built from `@vulh/dsys` components and tokens, works at 375 / 768 / 1280, in light and dark, in
   English and Vietnamese, and by keyboard.

## 3. Non-goals (v1)

- **Real-time multi-user collaboration** (cursors, presence). v1 is one editor per page at a time with conflict
  detection; phase 3 adds Yjs (§9).
- **Sharing / permissions / teams.** Pages are private to their owner. The data model leaves room for a
  `workspaceId`.
- **Databases (tables, boards, calendars)**, page templates, comments, page history UI, import/export.
- **Full-text search over block content.** v1 searches titles; content search is phase 2.
- Files other than images (the slash menu shows "File" disabled with a "Coming soon" hint, or hides it; decide in
  review).

## 4. User stories

- As a user, I want to press `⌘K`, type part of a title and jump to that page.
- As a user, I want to type `/image`, pick a picture and see it in the page while it uploads.
- As a user, I want to drag a page in the sidebar under another page to organise my notes.
- As a user, I want to close the laptop mid-sentence and find the sentence there tomorrow.
- As a user on a train, I want to keep typing offline and have it sync when I'm back.
- As a user who opened the same page in two tabs, I want to be told instead of losing one tab's edits.

## 5. Design

The canvas has one artboard per area; behaviour below refers to them by number.

| # | Artboard | What it fixes |
|---|---|---|
| 1 | Workspace: sidebar + editor, slash menu open | Layout, page tree, header, block chrome |
| 2 | Image upload + save states | Image block lifecycle, save status, conflict |
| 3 | Sidebar actions, search, trash | Row menu, drag/drop, `⌘K`, trash |
| 4a/4b | Mobile editor / mobile sidebar | Phone layout, `Sheet` sidebar, formatting bar |

### 5.1 Layout and routes

| Route | Screen |
|---|---|
| `/` | Signed out: today's guest page. Signed in: redirect to the last opened page, else the first root page, else an `Empty` state with "Create your first page". |
| `/p/[pageId]` | Workspace with the page open. Unknown or not-owned id → `not-found`. Trashed page → editor read-only with the trash banner (artboard 3, C2). |
| `/auth/*` | Unchanged. |

Next.js App Router layout: `src/app/(workspace)/layout.tsx` mounts `SidebarProvider` + `AppSidebar` + `SidebarInset`
once, so switching pages does not re-render the sidebar. The page segment `src/app/(workspace)/p/[pageId]/page.tsx`
renders `PageView`. Routes are client-rendered like the rest of the app (auth lives in a cookie read on the client).

```
┌──────────── Sidebar 260px ───────────┐┌──────────────── SidebarInset ─────────────────────────────┐
│ Workspace switcher        [new page]  ││ [≡] Product / Editor spec        ✓ Saved  Share  ☆  …     │ 44px header
│ Search ⌘K · Home · Settings           ││ ┌──────────────── cover (optional) ────────────────────┐ │
│ Favorites                             ││ └──────────────────────────────────────────────────────┘ │
│ Private                           [+] ││        [icon]                                            │
│  ▸ Getting started                    ││        Title (H1, contenteditable)                       │
│  ▾ Product                            ││        blocks… (max-width 720px, centred)               │
│     Editor spec            … +        ││                                                          │
│ ───────────────────────────────────── ││                                                          │
│ Trash · New page                      ││                                                          │
└───────────────────────────────────────┘└──────────────────────────────────────────────────────────┘
```

Breakpoints (Tailwind defaults, as in the rest of the app):

| Width | Sidebar | Editor |
|---|---|---|
| `< 768` (designed at 375) | dsys `Sidebar` in mobile mode: a left `Sheet` opened from a 44 px hamburger; closes on navigation | 20 px side padding, H1 30 px, bottom formatting bar above the keyboard (artboard 4a), no hover handles: long-press a block for its menu |
| `768–1023` | Off-canvas, collapsed by default, `⌘\` toggles | 720 px column centred, 24 px padding |
| `≥ 1024` | Docked 260 px, resizable 220–480 via `SidebarRail` drag (width saved in a cookie, like dsys's `sidebar_state`) | Same, plus a "Full width" page option (stored per page) |

### 5.2 dsys component map

Everything is built from `@vulh/dsys`. Where BlockNote draws its own UI, we feed it dsys components (§6.2), so menus
in the editor and menus in the sidebar are the same components.

| UI | dsys components |
|---|---|
| App shell | `SidebarProvider`, `Sidebar` (`collapsible="offcanvas"`), `SidebarInset`, `SidebarTrigger`, `SidebarRail` |
| Workspace switcher | `SidebarHeader` + `DropdownMenu` + `Avatar` (sign out, language, theme later) |
| Nav rows (Search, Home, Settings) | `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`, `Kbd` |
| Sections (Favorites, Private) | `SidebarGroup`, `SidebarGroupLabel`, `SidebarGroupAction` (+) |
| Page tree | `SidebarMenuButton` + `Collapsible` per node, `SidebarMenuSub`/`SidebarMenuSubButton` for children, `SidebarMenuAction` (… and +, shown on hover / focus), `SidebarMenuSkeleton` while loading |
| Row menu | `DropdownMenu` (`DropdownMenuShortcut` for keys); same items as a `ContextMenu` on right-click |
| Rename | `Popover` with an `Input` (Enter saves, Esc cancels) |
| Move to… | `CommandDialog` listing pages (excluding the page and its descendants) |
| Search `⌘K` | `CommandDialog`, `CommandInput`, `CommandGroup` (Pages / Recent), `CommandEmpty` with "Create '…'" |
| Trash | `Popover` from the sidebar footer, `Input` filter, rows with `Button variant="outline"`; "Delete forever" → `AlertDialog` |
| Header | `Breadcrumb` (collapses to `BreadcrumbEllipsis` past 3 levels), save status (`Spinner` / `Icon`), `Button variant="outline"` Share (disabled, "Coming soon" `Tooltip` until sharing exists), `Toggle` favorite, `DropdownMenu` page actions |
| Page icon & cover | `Popover` + `Tabs` (Icons / Upload), cover uses the image upload flow (§8) |
| Editor menus (slash, formatting toolbar, side menu, link) | BlockNote shadcn view with dsys `Button`, `DropdownMenu`, `Popover`, `Tooltip`, `Input`, `Select`, `Toggle`, `Tabs`, `Card`, `Badge`, `Label`, `Skeleton` passed in |
| Image picker | `Popover`, `Tabs` (Upload / Embed link), `FilePicker`, `Progress`, `Alert variant="destructive"` |
| Feedback | `Toaster` (mount in `AppProviders`): "Moved to Trash · Undo", upload failures in background; `Alert` for page-level errors |
| Empty / loading | `Empty` ("No pages yet"), `Skeleton` lines for the page body |

Icons: Font Awesome via `<Icon icon={…} />` only. The page icon is a Font Awesome icon or an uploaded image, not an
emoji picker (dsys has no emoji set, and the `ui-ux-design` rules forbid emoji in UI). An emoji picker can come later
as a dsys component if we want it.

### 5.3 Sidebar behaviour

- **Tree loading:** root pages load with the workspace. Children load when a node is expanded the first time
  (`pages(parentId)`), then stay in the Apollo cache. Each node knows `hasChildren` so the caret shows without
  loading. Expanded ids are kept in `localStorage` (`notiq.sidebar.expanded`).
- **Active page:** highlighted (`isActive`), its ancestors auto-expanded, scrolled into view.
- **Create:** `+` on a section adds a root page; `+` on a row adds a child and expands the row; "New page" in the
  footer and `⌘⌥N` add a root page. A new page opens immediately with the cursor in the title, as "Untitled".
  The row appears before the server answers (optimistic, with a client-generated UUID v7 as the id).
- **Reorder / nest (drag and drop):** `@dnd-kit/core` + `@dnd-kit/sortable`. Drop in the top or bottom quarter of a
  row = before / after (blue line). Middle half = make it a child (row highlight). Dropping a page onto itself or a
  descendant is not allowed. Keyboard: focus a row, `Space` to lift, arrows to move, `→` / `←` to nest / un-nest,
  `Space` to drop, `Esc` to cancel (dnd-kit's keyboard sensor + announcements, translated).
- **Ordering:** each page has a `position` string from the `fractional-indexing` package
  (`generateKeyBetween(before, after)`), so a move writes one row, never renumbers siblings.
- **Favorites:** a flat list, ordered by when they were favorited; the page still also shows in its tree.
- **Trash:** "Move to trash" (row menu, `Del` on a focused row, or page menu) trashes the page and all descendants,
  shows a toast with Undo for 10 s, and navigates to the parent (or the next sibling) if the open page was trashed.
  No confirm dialog: it is undoable. "Delete forever" in Trash confirms with an `AlertDialog`. Trashed pages are
  purged after 30 days (§7.4).
- **Titles** in the tree update live while typing in the page title (shared Apollo cache entry).

### 5.4 Page header and title

- Breadcrumb = ancestors (from `page.ancestors`) + current title, each a link.
- The title is a separate plain-text field above the editor (not a block), `contenteditable` with placeholder
  "Untitled", max 200 chars. `Enter` moves focus to the first block, `↓` at the end too.
- "Add icon" / "Add cover" appear on hover above the title (always visible on touch).
- Save status, right side of the header, `role="status"` with `aria-live="polite"` (artboard 2):

| State | Shown | When |
|---|---|---|
| Saved | muted "Saved" + check | No pending changes |
| Saving… | muted "Saving…" + `Spinner` | A save is in flight or debounced |
| Offline | warning "Offline · changes kept on this device" | `navigator.onLine` false or the request failed with a network error |
| Couldn't save | destructive "Couldn't save" + **Retry** | Server error after retries (§7.3) |
| Conflict | `AlertDialog` (artboard 2) | Server reports `PAGE_VERSION_CONFLICT` |

## 6. Editor

### 6.1 Library choice: BlockNote

**Decision: [BlockNote](https://www.blocknotejs.org) (`@blocknote/core`, `@blocknote/react`, `@blocknote/shadcn`),
v0.58, MPL-2.0.**

| Option | Notion parity out of the box | Fit with dsys | Effort | Notes |
|---|---|---|---|---|
| **BlockNote** | Slash menu, drag handle + side menu, nested blocks, Markdown shortcuts, formatting toolbar, image block with resize + caption, tables, code, toggles | `@blocknote/shadcn` view accepts our own shadcn-style components (`shadCNComponents`), and dsys *is* shadcn-style | Low | Built on Tiptap/ProseMirror, so Yjs collaboration is a supported path. Supports React 19. |
| Tiptap (headless) | Editor engine only; slash menu, drag handle, block model all to build | Full control | High | What BlockNote is built on; pick it only if BlockNote's block model blocks us. |
| Plate (Slate) | Close, many plugins | shadcn-based too | Medium | Larger surface, Slate's model is less stable under collaboration. |
| Lexical | Engine only | Full control | High | Good performance, little Notion UI. |
| Editor.js | Block-based, flat (no nesting), weak inline formatting | Own CSS | Medium | No nested blocks. |

Licence note: core packages are MPL-2.0 (fine to use unmodified in a closed app). **Do not add `@blocknote/xl-*`
packages** (multi-column, PDF/DOCX export, AI): they are GPL-3.0 or commercial.

### 6.2 Integration

New dependencies in `notiq-viewer`: `@blocknote/core`, `@blocknote/react`, `@blocknote/shadcn`, `@dnd-kit/core`,
`@dnd-kit/sortable`, `fractional-indexing`, `idb-keyval`. All install without `--legacy-peer-deps` (BlockNote's peer
range is `react ^18 || ^19`); verify on the first PR.

```tsx
// src/components/Editor/Editor.tsx  ('use client', loaded with next/dynamic({ ssr: false }))
const editor = useCreateBlockNote({
  initialContent: page.content.blocks,       // undefined → one empty paragraph
  schema,                                    // default blocks minus the ones we don't ship yet (§6.3)
  dictionary: language === 'vi' ? locales.vi : locales.en,
  uploadFile,                                // §8: S3 presigned POST, returns 'notiq-asset://<assetId>'
  resolveFileUrl,                            // §8.4: asset id → short-lived GET URL
  trailingBlock: true,
});

<BlockNoteView
  editor={editor}
  theme={isDark ? 'dark' : 'light'}
  shadCNComponents={dsysComponentsForBlockNote} // Button, DropdownMenu, Popover, Tooltip, Input, Select, …
  onChange={() => autosave.schedule(editor.document)}
  slashMenu={false}                          // we render our own, see below
>
  <SuggestionMenuController triggerCharacter="/" getItems={getSlashItems} />
</BlockNoteView>
```

- `dsysComponentsForBlockNote` lives in `src/components/Editor/dsysComponents.ts`: a map from the names BlockNote's
  shadcn view expects to the matching `@vulh/dsys` exports. Missing dsys pieces are reported, not hand-rolled
  (`ui-ux-design` rule).
- BlockNote's stylesheet is imported once in the editor component. Its colours are re-pointed at dsys tokens in
  `src/components/Editor/editor.css` (`--bn-colors-*` → `var(--foreground)`, `var(--accent)`, `var(--popover)`, …),
  so light/dark follows the dsys `.dark` class.
- The editor is client-only (`next/dynamic` with `ssr: false`) and shows `Skeleton` lines while its chunk loads.
  Keep it out of the auth bundle.
- Slash menu items are built in `getSlashItems` so labels and aliases go through `t()` (`editor.slash.*` keys), and
  Vietnamese users can type Vietnamese aliases (`/anh` → Image, `/tieu de` → Heading).

### 6.3 Blocks and shortcuts (v1)

| Block | Markdown shortcut | Slash aliases |
|---|---|---|
| Text | – | `text`, `p` |
| Heading 1–3 | `#`, `##`, `###` + space | `h1`, `h2`, `h3`, `heading` |
| Bulleted list | `-` or `*` + space | `bullet`, `ul` |
| Numbered list | `1.` + space | `number`, `ol` |
| To-do | `[]` + space | `todo`, `check` |
| Toggle list | `>` + space | `toggle` |
| Quote | `"` + space | `quote` |
| Code block | ```` ``` ```` | `code` |
| Divider | `---` | `divider`, `hr` |
| Callout | – | `callout` (custom block: dsys `Alert` look, icon + text) |
| Image | paste / drop an image | `image`, `img`, `anh` |
| Table | – | `table` |

Inline: `⌘B` bold, `⌘I` italic, `⌘U` underline, `⌘⇧S` strike, `⌘E` inline code, `⌘K` link when text is
selected (otherwise `⌘K` opens search, as does `⌘P`), text colour / background via the formatting toolbar.

Block actions (side menu "⋮⋮" or `⌘/` on the current block): Delete, Duplicate (`⌘D`), Turn into, Colour, Copy link
to block (`/p/[pageId]#block-<id>`). Drag the handle to move blocks, including into and out of nesting.

Accessibility: the editor surface is `role="textbox" aria-multiline="true"` with the page title as its label; the
slash menu is a `listbox` with `aria-activedescendant`; drag handles are buttons with translated `aria-label`s and a
keyboard alternative (`⌘⇧↑` / `⌘⇧↓` move a block).

## 7. Saving the document

### 7.1 Data model (DynamoDB, `notiq-backend`)

**Table `pages`** (one item per page, metadata only):

| Attribute | Type | Notes |
|---|---|---|
| `id` (PK) | S | UUID v7, client-generated on create (idempotent create) |
| `ownerId` | S | user id; every query is scoped by it |
| `parentId` | S | parent page id, or `ROOT` |
| `position` | S | fractional index among siblings |
| `title` | S | ≤ 200 chars, `""` = Untitled |
| `icon` | M | `{ type: 'fa' \| 'asset', value }` |
| `coverAssetId` | S | optional |
| `isFavorite` / `favoritedAt` | BOOL / S | |
| `trashedAt` | S | set = in Trash; `trashedRootId` marks which ancestor was trashed, so Restore brings the subtree back together |
| `hasChildren` | BOOL | kept up to date on create / move / trash, so the tree can draw carets without loading children |
| `createdAt`, `updatedAt` | S | ISO-8601 |
| `contentVersion` | N | mirrors `page_contents.version` for list views |

GSIs: `byParent` (PK `ownerId#parentId`, SK `position`) for the tree; `byOwnerUpdated` (PK `ownerId`, SK
`updatedAt`) for Recent and title search; `byTrashed` (sparse, PK `ownerId`, SK `trashedAt`) for Trash and the purge
job.

**Table `page_contents`** (one item per page, the document):

| Attribute | Type | Notes |
|---|---|---|
| `pageId` (PK) | S | |
| `ownerId` | S | checked on every read/write |
| `version` | N | starts at 0, +1 per accepted save |
| `blocks` | B | BlockNote `Block[]` JSON, gzip-compressed |
| `schemaVersion` | N | BlockNote document schema version we wrote, for migrations |
| `updatedAt` | S | |

DynamoDB caps an item at 400 KB. Compressed block JSON for a long text page is typically 20–60 KB, so v1 rejects
saves above **350 KB compressed** with `PAGE_TOO_LARGE` (the UI says "This page is too long to save. Split it into
sub-pages."). Images are never inline: blocks reference asset ids (§8). If real pages hit the cap, phase 2 moves
`blocks` to S3 (`docs/{pageId}/{version}.json.gz`) and keeps only the pointer here.

Separating content from metadata means listing the tree never reads documents, and a title rename never conflicts
with a body edit.

### 7.2 GraphQL API

```graphql
type Page {
  id: ID!
  parentId: ID
  position: String!
  title: String!
  icon: PageIcon
  coverUrl: String          # resolved short-lived URL
  isFavorite: Boolean!
  hasChildren: Boolean!
  trashedAt: String
  ancestors: [PageRef!]!     # for the breadcrumb
  updatedAt: String!
  content: PageContent!      # loaded only when asked for
}
type PageContent { version: Int!, blocks: JSON!, updatedAt: String! }

type Query {
  pages(parentId: ID): [Page!]!          # null = root pages
  page(id: ID!): Page
  favorites: [Page!]!
  recentPages(limit: Int = 10): [Page!]!
  searchPages(query: String!, limit: Int = 20): [Page!]!   # title prefix/contains, v1
  trashedPages: [Page!]!
  assetUrls(ids: [ID!]!): [AssetUrl!]!   # §8.4
}

type Mutation {
  createPage(input: CreatePageInput!): Page!          # { id, parentId, afterId? , title? }
  updatePage(id: ID!, input: UpdatePageInput!): Page! # title, icon, coverAssetId, isFavorite
  movePage(id: ID!, parentId: ID, position: String!): Page!
  savePageContent(id: ID!, expectedVersion: Int!, blocks: JSON!): SaveResult!
  trashPage(id: ID!): Page!
  restorePage(id: ID!): Page!
  deletePageForever(id: ID!): Boolean!
  createImageUpload(input: CreateImageUploadInput!): ImageUpload!  # §8
  completeImageUpload(uploadId: ID!): Asset!
}

type SaveResult { version: Int!, updatedAt: String! }
```

New error codes (same mechanism as `AuthErrorCode` + `GlobalGraphQLExceptionHandler`, mirrored in the viewer's
`src/constants/`): `PAGE_NOT_FOUND`, `PAGE_VERSION_CONFLICT`, `PAGE_TOO_LARGE`, `PAGE_IN_TRASH`,
`INVALID_MOVE` (into own subtree), `UPLOAD_TYPE_NOT_ALLOWED`, `UPLOAD_TOO_LARGE`, `UPLOAD_NOT_FOUND`,
`UPLOAD_VERIFY_FAILED`. All are scoped by the JWT's user: another user's page id answers `PAGE_NOT_FOUND`, never
"forbidden", so ids can't be probed.

`JSON` is a custom scalar (`graphql-java-extended-scalars`). The server validates `blocks` is an array of objects
with `id`, `type`, `props`, `content`, `children`, rejects unknown `type`s, and strips any `props.url` that is not a
`notiq-asset://` or `https://` URL (no `javascript:`/`data:`).

### 7.3 Autosave (client)

A `usePageAutosave(pageId)` hook owns saving; the editor only calls `schedule(blocks)`.

1. **Debounce** 800 ms after the last change, **max wait** 5 s while typing continuously.
2. **One request in flight** per page. Changes made while a save is in flight are queued; when it returns, the newest
   snapshot is sent with the new `expectedVersion`.
3. **Full snapshot** (v1): `savePageContent(id, expectedVersion, blocks)`. Simple and idempotent; a page is a few KB
   to tens of KB compressed. Block-level patches are phase 2 if payloads become a problem.
4. **Server**: conditional write `version = :expected` → `version + 1`. Mismatch → `PAGE_VERSION_CONFLICT`.
   Also touches `pages.updatedAt`.
5. **Local draft**: every scheduled snapshot is also written to IndexedDB (`idb-keyval`, key
   `notiq.draft.<pageId>`, with `baseVersion`) and deleted when the server confirms it. On page open, if a draft
   exists with `baseVersion == server version`, it is applied and saved (recovers a crash or a closed tab). If
   `baseVersion` is older, it is treated as a conflict (below).
6. **Offline**: on network failure, status → Offline, keep the draft, retry on the `online` event and then with
   backoff (2 s, 5 s, 15 s, 30 s cap). Typing is never blocked.
7. **Server errors**: retry twice with backoff, then "Couldn't save · Retry". The draft stays in IndexedDB.
8. **Leaving**: on route change and `visibilitychange → hidden`, flush immediately (skip the debounce) with
   `fetch(..., { keepalive: true })` so the request survives the tab closing. A `beforeunload` prompt is registered
   only while a save is pending or failed.
9. **Conflict** (`PAGE_VERSION_CONFLICT`, e.g. two tabs): stop autosaving this page, keep the local draft, show the
   `AlertDialog` "This page changed in another tab or device" with **Reload page** (loads the server version) and
   **Copy my text** (copies the local version as Markdown via `editor.blocksToMarkdownLossy()`). Simple and honest;
   real merging comes with Yjs (phase 3). A `BroadcastChannel('notiq-pages')` tells other tabs of this browser that a
   page was saved, so a second tab shows the dialog straight away instead of on its next save.

Title, icon, cover, favorite go through `updatePage` (last write wins: they are single fields), debounced 500 ms for
the title.

### 7.4 Backend jobs

- **Trash purge**: a scheduled Spring job (daily) queries `byTrashed` for `trashedAt < now - 30d`, deletes the page,
  its content and its assets (§8.5).
- **Delete forever / purge** delete descendants first, in batches (`BatchWriteItem`, 25 per batch).

## 8. Images: upload to S3

### 8.1 Flow

```
Browser                         notiq-backend                         S3 (private bucket)
  │ pick / paste / drop file        │                                     │
  │ check type + size locally       │                                     │
  │── createImageUpload ───────────▶│ auth, page owned?, type allowed,    │
  │   {pageId, fileName,            │ size ≤ 10 MB, rate limit            │
  │    contentType, size}           │ key = u/{userId}/p/{pageId}/{uuid}.{ext}
  │                                 │ presigned POST (5 min) with policy: │
  │◀── {uploadId, url, fields} ─────│ content-length-range, Content-Type, │
  │                                 │ x-amz-tagging=status=pending        │
  │── multipart POST (XHR, progress) ────────────────────────────────────▶│
  │◀──────────────────────────────────────────────────────────── 204 ─────│
  │── completeImageUpload(uploadId) ▶│ HeadObject: size/type match;       │
  │                                 │ GetObject range 0-15: magic bytes  │
  │                                 │ (PNG/JPEG/GIF/WebP); read w×h;     │
  │                                 │ PutObjectTagging status=ready;     │
  │◀── Asset {id, url, width, height}│ save Asset item                    │
  │ block.props.url = notiq-asset://{id}                                  │
```

Why **presigned POST** and not PUT: a POST policy can enforce `content-length-range` and the exact `Content-Type`
on S3's side; a presigned PUT can't cap the size. Why upload straight to S3: the API (Spring, rate limited, behind
the GraphQL endpoint) never buffers file bytes, and uploads don't count against GraphQL request limits.

### 8.2 Rules

| Rule | Value |
|---|---|
| Types | `image/png`, `image/jpeg`, `image/gif`, `image/webp`. SVG is **not** allowed (can carry script). HEIC: rejected with a "convert to JPG or PNG" message (artboard 2, state 4). |
| Size | ≤ 10 MB (checked in the browser, in the POST policy, and again in `complete`) |
| Rate | 60 uploads / user / hour (reuse `RateLimitingFilter` buckets, keyed by user) |
| Key | `u/{userId}/p/{pageId}/{uuidv7}.{ext}` (never the user's file name) |
| Bucket | Private, Block Public Access on, SSE-S3, CORS allows `POST` from `CORS_ALLOWED_ORIGINS` only |
| Lifecycle | Objects tagged `status=pending` expire after 1 day (abandoned uploads clean themselves up) |

**Table `assets`**: `id` (PK), `ownerId`, `pageId`, `key`, `contentType`, `size`, `width`, `height`, `status`
(`pending` \| `ready`), `createdAt`. GSI `byPage` (PK `pageId`) for cleanup.

### 8.3 Client (`useImageUpload`)

- BlockNote calls our `uploadFile(file, blockId)` for the image block's Upload tab, paste and drop. It:
  1. validates type/size (error shown on the block: artboard 2, state 4, copy in `editor.upload.*`);
  2. calls `createImageUpload`, then POSTs with `XMLHttpRequest` (for `upload.onprogress`; `fetch` has no upload
     progress), updating a per-block progress store the image block reads (artboard 2, state 2: file name, size, %,
     **Cancel** → `xhr.abort()` and the block goes back to empty);
  3. calls `completeImageUpload` and returns `notiq-asset://<assetId>`, which BlockNote stores in `props.url`.
- While uploading, the block shows a local `URL.createObjectURL(file)` preview under the progress bar, so the user
  sees their image at once.
- Autosave skips blocks whose upload hasn't finished (it saves them as empty image blocks), so a document never holds
  a blob URL.
- "Embed link" tab: any `https://` image URL is stored as-is (not copied to S3 in v1).
- Covers and image page icons use the same hook with `purpose: 'cover' | 'icon'`.

### 8.4 Showing images

The bucket is private, so documents never store S3 URLs (they'd expire or leak). BlockNote's `resolveFileUrl` maps
`notiq-asset://<id>` to a URL at render time:

- `assetUrls(ids)` returns **presigned GET URLs valid for 1 hour**, batched per page load (one request for all images
  in a page, `DataLoader`-style on the client), cached in memory until 5 minutes before expiry.
- Ownership is checked per id; unknown ids return nothing and the block shows "Image unavailable".
- Phase 2 option: CloudFront with signed cookies, if presigning per image becomes a cost or latency problem.

### 8.5 Deleting

- Removing an image block does **not** delete the object right away (undo, other tabs, version history later).
- The purge job and "Delete forever" delete every asset of the page via `byPage` (`DeleteObjects`, 1000 keys per call).
- Phase 2: a weekly sweep deletes `ready` assets that no saved document references for 30 days.

### 8.6 Local development

Add `s3` to LocalStack's `SERVICES` in `notiq-backend/docker-compose.yml`, create the bucket, CORS rule and lifecycle
rule in a `localstack/init-s3.sh` next to `init-dynamodb.sh`, and add `AWS_ENDPOINT_URL_S3` plus
`S3_BUCKET` (default `notiq-assets-local`). Presigned URLs must use the host the browser can reach
(`http://localhost:4566`), not `localstack:4566`.

## 9. Phases

| Phase | Scope |
|---|---|
| **1. Workspace + editor** | Routes, sidebar tree (create, nest via `+`, rename, trash/restore, favorites), BlockNote with dsys components, all v1 blocks except Image, autosave with IndexedDB draft and conflict dialog, `⌘K` title search. Backend: `pages`, `page_contents`, the page queries/mutations. |
| **2. Images + polish** | S3 upload flow, covers, image icons, drag-and-drop in the sidebar, Move to…, Trash purge job, content search, mobile formatting bar, block links. |
| **3. Collaboration** | Yjs document per page (BlockNote's `collaboration` option + a WebSocket provider, e.g. Hocuspocus as a sidecar), presence, replace snapshot saves with Yjs updates persisted server-side, page history. |

Each phase is its own pair of PRs (backend first, then viewer) and its own `Feat:` commits.

## 10. i18n

New namespaces in `public/i18n/translation-{en,vi}.json`: `sidebar.*`, `page.*` (title placeholder, header,
breadcrumb, save status), `editor.slash.*` (labels, hints, aliases), `editor.upload.*`, `trash.*`, `search.*`,
`errors.page.*`. BlockNote's own strings use its bundled `en` / `vi` dictionaries, with our overrides merged on top.
Vietnamese strings run longer: check the sidebar row actions and the slash menu width at 375.

## 11. Testing

| Layer | What |
|---|---|
| Viewer unit (Vitest) | `usePageAutosave`: debounce, max wait, single flight, queued snapshot, offline retry, conflict stops saving, draft restore (fake timers + mocked Apollo + `fake-indexeddb`). Fractional positions for drop before/after/inside. Upload validation and the progress store. Slash item filtering incl. Vietnamese aliases. |
| Viewer component | Sidebar tree: expand lazily, create child, rename, trash + undo toast, keyboard navigation. Save status text per state. Image block states. |
| Backend unit + integration | Version conditional write and conflict, ownership on every resolver (other user's id → `PAGE_NOT_FOUND`), move into own subtree rejected, 350 KB cap, blocks validation and URL stripping, presigned POST policy contents, `complete` rejects wrong size / type / magic bytes. Testcontainers LocalStack for DynamoDB + S3. |
| Manual / e2e | Two tabs on one page → conflict dialog. Offline typing → reconnect → saved. Close tab mid-typing → reopen → text there. 375 / 768 / 1280, light/dark, en/vi, keyboard only. |

## 12. Acceptance criteria

- [ ] Signed-in `/` opens the last page; a new user sees the empty state and can create a page in one click.
- [ ] Pages can be created at root and as children, renamed, reordered and nested by drag (mouse and keyboard),
      favorited, trashed with Undo, restored and deleted forever.
- [ ] `/` opens the slash menu; all v1 blocks and Markdown shortcuts in §6.3 work; blocks drag and nest.
- [ ] Typing then waiting 1 s shows "Saved"; a reload shows the text. Killing the network shows "Offline", typing
      continues, reconnecting saves. Closing the tab within the debounce window loses nothing.
- [ ] Two tabs editing one page never overwrite each other silently.
- [ ] An image ≤ 10 MB uploads with visible progress and can be cancelled; a 12 MB file, an SVG and a HEIC are
      refused with a clear message; the S3 object is private and reachable only through a short-lived URL.
- [ ] No API request carries image bytes; no document stores an S3 URL or a `blob:` URL.
- [ ] All UI uses dsys components and tokens; contrast and keyboard checks pass in both themes; en and vi complete.

## 13. Open questions

1. File attachments (non-image) in v1: hide "File" in the slash menu, or show it disabled?
2. Do we want an emoji page icon? It needs an emoji picker component in dsys (and a carve-out in the "no emoji" rule
   for user content).
3. Workspaces: keep one implicit personal workspace per user in v1, or add `workspaceId` to keys now to avoid a
   migration later? (Recommendation: add it now, always the user's personal workspace.)
4. Max page depth: unlimited (Notion) or capped (e.g. 10) to keep `ancestors` cheap?
