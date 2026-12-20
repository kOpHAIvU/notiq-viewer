# Spec: Sidebar and page tree

| | |
|---|---|
| Status | Draft for review |
| Repos | `notiq-viewer` (this spec: sidebar UI) · backend: [Pages API](https://github.com/kOpHAIvU/notiq-backend/blob/production/docs/specs/pages-api.md) in notiq-backend |
| Design | [`docs/design/sidebar.md`](../design/sidebar.md): dsys component trees, states, tokens (source of truth) · early sketch, not kept up to date: [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6) |
| Related specs | [Workspace layout](./workspace-layout.md) · [Block editor](./block-editor.md) · [Autosave](./autosave.md) · [Image upload](./image-upload.md) |
| Date | 2026-12-20 |

## 1. Problem

A Notion-style app is organised by pages inside pages. Users need one place to see all their pages, find one fast,
create the next one, and reorganise them as their notes grow, without losing anything by accident.

## 2. Goals

1. A page tree of unlimited nesting that loads fast even with hundreds of pages.
2. Create, rename, nest, reorder, favorite, duplicate, move, trash and restore pages from the sidebar.
3. `⌘K` search that finds a page by title in under a second.
4. Nothing is lost by one wrong click: trashing is undoable, deleting forever is confirmed.
5. Every action works by mouse, touch and keyboard.

## 3. Non-goals

- Shared / team sections (pages are private in v1; see open question 2).
- Search inside page content (phase 2; v1 searches titles).
- Page templates, import, duplicating a whole subtree with its images (Duplicate copies one page and its content).

## 4. User stories

- As a user, I want to drag a page under another page to organise my notes.
- As a user, I want to press `⌘K`, type part of a title and jump to that page.
- As a user, I want to star the pages I use every day so they're at the top.
- As a user who deleted the wrong page, I want to get it back.

## 5. Structure

Top to bottom ([design §1](../design/sidebar.md)):

| Section | dsys | Content |
|---|---|---|
| Header | `SidebarHeader`, `DropdownMenu`, `Avatar` | Workspace switcher ("Lan's workspace": account email, language, sign out) and a "New page" icon button |
| Nav | `SidebarMenu`, `SidebarMenuButton`, `Kbd` | Search `⌘K`, Home, Settings |
| Favorites | `SidebarGroup`, `SidebarGroupLabel` | Hidden when empty; flat list ordered by when favorited |
| Private | `SidebarGroup`, `SidebarGroupAction` (+) | The page tree |
| Footer | `SidebarFooter` | Trash, New page |

Tree rows: `Collapsible` + `SidebarMenuButton` per node, children in `SidebarMenuSub` / `SidebarMenuSubButton`,
16 px indent per level, a caret button (`aria-expanded`), the page icon, the title (one line, ellipsis), and on
hover / focus two `SidebarMenuAction`s: "…" (row menu) and "+" (add child). `SidebarMenuSkeleton` while loading.
The tree uses `role="tree"` / `treeitem` with `aria-level`, `aria-expanded`, `aria-selected`.

## 6. Behaviour

### 6.1 Loading

- Root pages load with the workspace (`pages(parentId: null)`). Children load the first time a node is expanded,
  then stay in the Apollo cache. Each page has `hasChildren`, so the caret shows without loading children.
- Expanded ids persist in `localStorage` (`notiq.sidebar.expanded`).
- The active page is highlighted (`isActive`), its ancestors auto-expanded (from `page.ancestors`), and scrolled
  into view.

### 6.2 Create

- `+` on Private adds a root page; `+` on a row adds a child and expands the row; "New page" in header/footer and
  `⌘⌥N` add a root page.
- The new page opens at once with the cursor in the title ("Untitled"). The row appears before the server answers:
  the client generates the id (UUID v7) and calls `createPage`, so a retried create is idempotent.

### 6.3 Row menu

`DropdownMenu` from "…", same items as a `ContextMenu` on right-click / long-press ([design §2.1](../design/sidebar.md)):

| Item | Shortcut | Does |
|---|---|---|
| Add to / Remove from favorites | – | toggles `isFavorite` |
| Copy link | `⌘L` | copies `/p/<id>`, toast "Link copied" |
| Duplicate | `⌘D` | `duplicatePage`: new page "<title> (copy)" right after the original, same parent, content copied, image assets shared |
| Rename | `⌘⇧R` | `Popover` with an `Input` anchored to the row; Enter saves, Esc cancels |
| Move to… | `⌘⇧P` | `CommandDialog` listing pages (minus this page and its descendants) + "Private (top level)" |
| Move to trash | `Del` | see §6.6 |
| footer | – | "Edited by <name> · <date>" |

### 6.4 Drag and drop

`@dnd-kit/core` + `@dnd-kit/sortable` (MIT):

- Drop in the top / bottom quarter of a row = before / after (2 px blue line at the target indent).
- Drop in the middle half = make it a child (row highlighted, auto-expands after 600 ms hover).
- Hovering near the top / bottom edge of the sidebar auto-scrolls.
- Dropping a page onto itself or a descendant is refused (no indicator shown).
- Keyboard: focus a row, `Space` lifts, `↑` / `↓` move, `→` / `←` nest / un-nest, `Space` drops, `Esc` cancels.
  Live-region announcements are translated (`sidebar.dnd.*`).
- Touch: long-press 300 ms to lift (so scrolling still works).
- The move is optimistic; on error the row snaps back and a toast says "Couldn't move <title>".

### 6.5 Ordering

Each page has a `position` string from `fractional-indexing` (`generateKeyBetween(prev, next)`), so a move writes
one item, never renumbers siblings. If keys grow past 50 chars (many inserts in one spot) the server rebalances that
parent's children in one batch.

### 6.6 Trash

- Move to trash trashes the page and all descendants (`trashedAt`, `trashedRootId`), shows a toast "Moved to Trash"
  with **Undo** for 10 s, and if the open page was trashed, navigates to its parent, else the previous sibling,
  else `/`. No confirm dialog: it's undoable.
- Trash (`Popover` from the footer, [design §4](../design/sidebar.md)): filter `Input`, rows with title and "Parent · deleted <when>",
  **Restore** and **Delete** per row, footer "Pages in Trash are deleted forever after 30 days."
- Restore puts the subtree back under its old parent; if the parent is gone or trashed, at the top level, with a toast
  saying so.
- Delete forever: `AlertDialog` "Delete '<title>' forever? This deletes it, its sub-pages and their images. You can't
  undo this." → destructive button. Images are removed as in [Image upload](./image-upload.md) §Deleting.
- Opening a trashed page (link, history): read-only editor with a banner ([design §5](../design/sidebar.md)) "This page is in Trash."
  **Restore page** / **Delete forever**.

### 6.7 Search (`⌘K`)

`CommandDialog` ([design §3](../design/sidebar.md)):

- Empty query: "Recent" (last 8 opened, `recentPages`).
- Typing: debounced 150 ms, `searchPages(query)`; results show icon, title with the match in bold, breadcrumb path
  and "edited <when>". Matching is case- and accent-insensitive (Vietnamese "tieu de" finds "Tiêu đề"): the server
  stores a normalised `titleSearch` (lowercase, diacritics stripped).
- `↵` opens, `⌘↵` opens in a new tab, `Esc` closes.
- No results: "No pages match '…'" + "Check the spelling, or look in Trash." + `Button` "Create '…'".

### 6.8 Mobile

Below 768 px the sidebar is a `Sheet` ([design §6](../design/sidebar.md)): rows 48 px tall, row actions open from a long-press menu
instead of hover buttons, drag handles appear only after "Reorder" is chosen from that menu.

## 7. Backend contract

Storage, resolvers, rules and the purge job are specified in notiq-backend:
[Pages API](https://github.com/kOpHAIvU/notiq-backend/blob/production/docs/specs/pages-api.md). What the sidebar relies on:

| Need | API |
|---|---|
| Root pages / children of a node | `pages(parentId)`, ordered by `position`, trashed excluded; each with `hasChildren` |
| Breadcrumb, auto-expand to the active page | `page(id) { ancestors }` |
| Favorites, Recent, Trash lists | `favorites`, `recentPages(limit)`, `trashedPages` |
| `⌘K` | `searchPages(query, limit)`: accent-insensitive title match, newest first |
| Create (optimistic, client id) | `createPage({ id, parentId, position, title })`: idempotent on `id` |
| Rename, icon, cover, favorite | `updatePage(id, input)` |
| Drag and drop, Move to… | `movePage(id, parentId, position)`; the client computes `position` with `generateKeyBetween` |
| Duplicate | `duplicatePage(id)` |
| Trash / Undo / Restore / Delete forever | `trashPage`, `restorePage`, `deletePageForever` |
| Recent | `markPageOpened(id)` on page open |

Errors the sidebar maps to translated messages (`src/constants/pageErrors.ts`): 201 `PAGE_NOT_FOUND`,
202 `PAGE_IN_TRASH`, 203 `INVALID_MOVE`, 204 `PAGE_TITLE_TOO_LONG`, 205 `PAGE_NOT_TRASHED`, 206 `INVALID_POSITION`.

## 8. i18n

`sidebar.*` (sections, row menu, tooltips, dnd announcements), `search.*`, `trash.*`, `errors.page.*` in both
translation files. Vietnamese row-menu labels are longer: the menu is 240 px min, and must not truncate.

## 9. Testing

- Viewer unit: `generateKeyBetween` for before / after / inside drops; refusing drops into own subtree; restore
  target when the parent is gone.
- Viewer component: lazy expand, create child (optimistic row then server id), rename via popover, trash + Undo
  toast, keyboard tree navigation and keyboard drag.
  search. Testcontainers LocalStack for DynamoDB.

## 10. Acceptance criteria

- [ ] Pages can be created at root and as children, renamed, duplicated, moved via dialog and via drag (mouse,
      touch, keyboard), favorited, trashed with Undo, restored and deleted forever.
- [ ] A tree of 500 pages opens with only root pages fetched; expanding a node fetches only its children.
- [ ] `⌘K` finds "Tiêu đề" when typing "tieu de"; results appear within 300 ms (p95) of typing stopping.
- [ ] Moving a page never changes its siblings' stored positions.
- [ ] Another user's page id behaves exactly like a missing one.

## 11. Open questions

1. Max nesting depth: unlimited (Notion) or capped (e.g. 10) to keep `ancestors` cheap?
2. Add a `workspaceId` to the keys now (always the user's personal workspace) to avoid a migration when teams
   come? Recommendation: yes.
