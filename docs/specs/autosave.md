# Spec: Saving the document (autosave)

| | |
|---|---|
| Status | Draft for review |
| Repos | `notiq-viewer` (this spec: autosave hook, local drafts, save status) · backend: [Page content save](https://github.com/kOpHAIvU/notiq-backend/blob/production/docs/specs/page-content-save.md) in notiq-backend |
| Design | [`docs/design/autosave.md`](../design/autosave.md): dsys component trees, states, tokens (source of truth) · early sketch, not kept up to date: [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6) |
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
- Saving titles, icons and covers: they're single fields and use `updatePage` (§6, Metadata), not the document save.

## 4. User stories

- As a user, I want to close the laptop mid-sentence and find the sentence there tomorrow.
- As a user on a train, I want to keep typing offline and have it sync when I'm back.
- As a user who opened the same page in two tabs, I want to be told instead of losing one tab's edits.

## 5. Backend contract

Storage and the save mutation are specified in notiq-backend:
[Page content save](https://github.com/kOpHAIvU/notiq-backend/blob/production/docs/specs/page-content-save.md). What the client relies on:

```graphql
query  { page(id: $id) { content { version blocks updatedAt } } }
mutation { savePageContent(id: $id, expectedVersion: $v, blocks: $blocks) { version updatedAt } }
```

| Response | Client does |
|---|---|
| `{ version }` | store it as the new `expectedVersion`, delete the IndexedDB draft for that version |
| 211 `PAGE_VERSION_CONFLICT` (`currentVersion`) | if `currentVersion == lastSent + 1`, treat as saved (lost response); else conflict dialog (§7) |
| 212 `PAGE_TOO_LARGE` (`limitBytes`) | "too large" alert, pause autosave |
| 213 `SAVE_RATE_LIMITED` | wait 1 s and resend (should never happen with the debounce) |
| 201 / 202 | page gone or trashed: reload the page view |
| 221–223 | document refused by validation: "Couldn't save" + report; see [Block editor](./block-editor.md) §8 |

The document is stored gzip-compressed with a 350 KB cap, separate from page metadata; titles and icons use
`updatePage` ([Sidebar](./sidebar.md) §7).

## 6. Client: `usePageAutosave(pageId)`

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
| Conflict | `PAGE_VERSION_CONFLICT`: stop autosaving this page, keep the draft, show the conflict dialog (§7) |
| Other tabs | after each confirmed save, post `{ pageId, version }` on `BroadcastChannel('notiq-pages')`; a tab with the same page open and a lower version shows the conflict dialog at once if it has unsaved edits, or silently reloads the content if it has none |

Images still uploading are saved as empty image blocks until their upload completes, so a stored document never
holds a `blob:` URL.

**Metadata** (title, icon, cover, favorite, full width): `updatePage`, last write wins. Title debounced 500 ms; the
others save immediately. Same offline queue (persisted in IndexedDB) and retry rules.

## 7. Save status and dialogs

Header, right side ([design §1](../design/autosave.md)), `role="status"` `aria-live="polite"`, never moves the layout:

| State | Shown | Colour |
|---|---|---|
| Saved | check icon + "Saved" | muted |
| Saving… | `Spinner` + "Saving…" (only if the save takes > 300 ms, to avoid flicker) | muted |
| Offline | wifi-off icon + "Offline · changes kept on this device" (icon only below 768 px, text in `Tooltip`) | warning |
| Couldn't save | alert icon + "Couldn't save" + **Retry** link | destructive |

**Conflict dialog** (`AlertDialog`, [design §2](../design/autosave.md)): "This page changed in another tab or device" / "Your last edits
weren't saved. Reload to get the newest version; your unsaved text is copied to the clipboard." Actions:
**Copy my text** (copies the local version as Markdown via `editor.blocksToMarkdownLossy()`, toast "Copied") and
**Reload page** (primary; loads the server version and discards the draft). Esc does nothing: one of the two must be
chosen.

**Too large** (`PAGE_TOO_LARGE`): `Alert variant="destructive"` above the editor; autosave pauses until the document
shrinks below the cap.

## 8. i18n

`page.save.*` (four states, retry, restored toast), `page.conflict.*`, `errors.page.tooLarge` in both files. The
Offline text is the longest in Vietnamese: check it at 768 px.

## 9. Testing

- Unit (`usePageAutosave`, Vitest fake timers + mocked Apollo + `fake-indexeddb`): debounce, max wait, single flight
  with coalescing, offline retry schedule, conflict stops saving, draft restore with equal / older `baseVersion`,
  flush on `visibilitychange`, BroadcastChannel handling.
- Component: status text and colour per state; conflict dialog actions; `beforeunload` only while pending.
  never bump `version`. Testcontainers LocalStack.
- Manual: two tabs, one page → conflict dialog; DevTools offline → type → online → Saved; close the tab within the
  debounce window → reopen → text there; slow 3G → Saving… appears, typing stays smooth.

## 10. Acceptance criteria

- [ ] Typing then waiting 1 s shows "Saved"; a reload shows the text.
- [ ] Killing the network shows "Offline"; typing continues; reconnecting saves without user action.
- [ ] Closing the tab within 800 ms of typing loses nothing.
- [ ] Two tabs editing one page never overwrite each other silently.
- [ ] A save never blocks input (no frame over 50 ms on a 2 000-block page while saving).
- [ ] A rejected save never increments the stored version.

## 11. Open questions

1. Keep the last N versions for "page history" from day one (cheap if stored in S3), or wait for phase 2?
