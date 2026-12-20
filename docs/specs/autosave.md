# Spec: Saving the document (autosave)

| | |
|---|---|
| Status | Draft for review |
| Repos | `notiq-viewer` (autosave hook, local drafts, save status), `notiq-backend` (`page_contents` table, `savePageContent`) |
| Design | [`docs/design/autosave`](../design/autosave/README.md) · live canvas: [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6) (artboard 2, right panel) |
| Related specs | [Workspace layout](./workspace-layout.md) · [Sidebar](./sidebar.md) · [Block editor](./block-editor.md) · [Image upload](./image-upload.md) |
| Date | 2026-12-20 |

## 1. Problem

Notion has no Save button, and users expect the same here: what they type is simply kept. That has to hold through
slow networks, no network, closed tabs, crashes and the same page open in two tabs, without ever silently throwing
away someone's text.

## 2. Goals

1. Edits reach the server within ~1 s of the user pausing.
2. Nothing typed is lost on refresh, tab close, crash or going offline.
3. Two tabs or devices can't silently overwrite each other.
4. The user always knows the state, quietly when fine and clearly when not.
5. Typing is never blocked by saving.

## 3. Non-goals

- Merging concurrent edits (phase 3, Yjs). v1 detects the conflict and lets the user choose.
- Page history / restore an old version (data model leaves room: phase 2).
- Saving titles, icons and covers: they're single fields and use `updatePage` (§7), not the document save.

## 4. User stories

- As a user, I want to close the laptop mid-sentence and find the sentence there tomorrow.
- As a user on a train, I want to keep typing offline and have it sync when I'm back.
- As a user who opened the same page in two tabs, I want to be told instead of losing one tab's edits.

## 5. Data model (DynamoDB)

**Table `page_contents`**, one item per page, separate from `pages` (see [Sidebar](./sidebar.md) §7) so listing the
tree never reads documents and a rename never conflicts with a body edit:

| Attribute | Type | Notes |
|---|---|---|
| `pageId` (PK) | S | |
| `ownerId` | S | checked on every read/write |
| `version` | N | 0 on create, +1 per accepted save |
| `blocks` | B | BlockNote `Block[]` JSON, gzip-compressed |
| `schemaVersion` | N | document format version (see [Block editor](./block-editor.md) §8) |
| `updatedAt` | S | ISO-8601; also copied to `pages.updatedAt` |

DynamoDB caps an item at 400 KB. Compressed block JSON for a long text page is typically 20–60 KB, so v1 rejects
saves above **350 KB compressed** with `PAGE_TOO_LARGE` ("This page is too long to save. Split it into sub-pages.").
Images are never inline: blocks reference asset ids ([Image upload](./image-upload.md)). If real pages reach the cap,
phase 2 moves `blocks` to S3 (`docs/{pageId}/{version}.json.gz`) and keeps only the pointer here, which also gives
page history.

## 6. API

```graphql
type PageContent { version: Int!, blocks: JSON!, updatedAt: String! }

extend type Page { content: PageContent! }   # only resolved when asked for

extend type Mutation {
  savePageContent(id: ID!, expectedVersion: Int!, blocks: JSON!): SaveResult!
}

type SaveResult { version: Int!, updatedAt: String! }
```

- `JSON` is a custom scalar (`graphql-java-extended-scalars`).
- Server: validate `blocks` ([Block editor](./block-editor.md) §8), compress, then `UpdateItem` with
  `ConditionExpression: version = :expected AND ownerId = :me`, setting `version = :expected + 1`.
  Condition fails → read the item: missing/other owner → `PAGE_NOT_FOUND`, else `PAGE_VERSION_CONFLICT`.
- Page in Trash → `PAGE_IN_TRASH`. Over the cap → `PAGE_TOO_LARGE`.
- Rate limit: saves share the user's GraphQL bucket (`RateLimitingFilter`); one save per page per 500 ms at most is
  expected from a well-behaved client.

## 7. Client: `usePageAutosave(pageId)`

The editor calls only `schedule(blocks)`; the hook owns everything else.

| Step | Rule |
|---|---|
| Debounce | 800 ms after the last change; **max wait 5 s** while typing continuously |
| In flight | one request per page; changes during a save are coalesced, and the newest snapshot goes next with the new `expectedVersion` |
| Payload | the full document snapshot (v1). Pages are small; block-level patches are phase 2 if payloads grow |
| Local draft | every scheduled snapshot is also written to IndexedDB (`idb-keyval`, key `notiq.draft.<pageId>`, value `{ blocks, baseVersion, savedAt }`) and deleted when the server confirms that version |
| Draft on open | draft exists and `baseVersion == server version` → apply it and save (recovers a crash or closed tab, toast "Restored unsaved changes"). Draft `baseVersion` older → conflict dialog |
| Offline | network error or `navigator.onLine === false` → status Offline, keep the draft, retry on the `online` event, then backoff 2 s, 5 s, 15 s, 30 s (cap) |
| Server error | 5xx / unknown: retry twice with backoff, then "Couldn't save · Retry"; the draft stays |
| Leaving | on route change and `visibilitychange → hidden`: flush now (skip the debounce) with `fetch(…, { keepalive: true })` and the auth header, so the request outlives the tab. `beforeunload` prompt only while a save is pending or failed |
| Conflict | `PAGE_VERSION_CONFLICT`: stop autosaving this page, keep the draft, show the conflict dialog (§8) |
| Other tabs | after each confirmed save, post `{ pageId, version }` on `BroadcastChannel('notiq-pages')`; a tab with the same page open and a lower version shows the conflict dialog at once if it has unsaved edits, or silently reloads the content if it has none |

Images still uploading are saved as empty image blocks until their upload completes, so a stored document never
holds a `blob:` URL.

**Metadata** (title, icon, cover, favorite, full width): `updatePage`, last write wins. Title debounced 500 ms; the
others save immediately. Same offline queue (persisted in IndexedDB) and retry rules.

## 8. Save status and dialogs

Header, right side (artboard 2), `role="status"` `aria-live="polite"`, never moves the layout:

| State | Shown | Colour |
|---|---|---|
| Saved | check icon + "Saved" | muted |
| Saving… | `Spinner` + "Saving…" (only if the save takes > 300 ms, to avoid flicker) | muted |
| Offline | wifi-off icon + "Offline · changes kept on this device" (icon only below 768 px, text in `Tooltip`) | warning |
| Couldn't save | alert icon + "Couldn't save" + **Retry** link | destructive |

**Conflict dialog** (`AlertDialog`, artboard 2): "This page changed in another tab or device" / "Your last edits
weren't saved. Reload to get the newest version; your unsaved text is copied to the clipboard." Actions:
**Copy my text** (copies the local version as Markdown via `editor.blocksToMarkdownLossy()`, toast "Copied") and
**Reload page** (primary; loads the server version and discards the draft). Esc does nothing: one of the two must be
chosen.

**Too large** (`PAGE_TOO_LARGE`): `Alert variant="destructive"` above the editor; autosave pauses until the document
shrinks below the cap.

## 9. i18n

`page.save.*` (four states, retry, restored toast), `page.conflict.*`, `errors.page.tooLarge` in both files. The
Offline text is the longest in Vietnamese: check it at 768 px.

## 10. Testing

- Unit (`usePageAutosave`, Vitest fake timers + mocked Apollo + `fake-indexeddb`): debounce, max wait, single flight
  with coalescing, offline retry schedule, conflict stops saving, draft restore with equal / older `baseVersion`,
  flush on `visibilitychange`, BroadcastChannel handling.
- Component: status text and colour per state; conflict dialog actions; `beforeunload` only while pending.
- Backend: conditional write accepts `expected` and rejects stale; ownership; trash; size cap; validation failures
  never bump `version`. Testcontainers LocalStack.
- Manual: two tabs, one page → conflict dialog; DevTools offline → type → online → Saved; close the tab within the
  debounce window → reopen → text there; slow 3G → Saving… appears, typing stays smooth.

## 11. Acceptance criteria

- [ ] Typing then waiting 1 s shows "Saved"; a reload shows the text.
- [ ] Killing the network shows "Offline"; typing continues; reconnecting saves without user action.
- [ ] Closing the tab within 800 ms of typing loses nothing.
- [ ] Two tabs editing one page never overwrite each other silently.
- [ ] A save never blocks input (no frame over 50 ms on a 2 000-block page while saving).
- [ ] A rejected save never increments the stored version.

## 12. Open questions

1. Keep the last N versions for "page history" from day one (cheap if stored in S3), or wait for phase 2?
