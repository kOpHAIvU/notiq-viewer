# Spec: Block editor (BlockNote)

| | |
|---|---|
| Status | Draft for review |
| Repos | `notiq-viewer` (this spec: editor) · backend: [Document validation](https://github.com/kOpHAIvU/notiq-backend/blob/production/docs/specs/document-validation.md) in notiq-backend |
| Design | [`docs/design/block-editor.md`](../design/block-editor.md): dsys component trees, states, tokens (source of truth) · early sketch, not kept up to date: [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6) |
| Related specs | [Workspace layout](./workspace-layout.md) · [Sidebar](./sidebar.md) · [Autosave](./autosave.md) · [Image upload](./image-upload.md) |
| Date | 2026-12-20 |

## 1. Problem

The editor is the product. Users coming from Notion expect blocks: type `/` to insert anything, drag a block by its
handle, nest blocks, turn a paragraph into a heading with `#`. Building that on a raw rich-text engine is months of
work; we need a library that gives Notion's behaviour and lets us keep the dsys look.

## 2. Goals

1. Notion-like editing: slash menu, drag handle + block menu, nested blocks, Markdown shortcuts, floating
   formatting toolbar.
2. The editor's menus and popovers are dsys components, so they match the rest of the app in both themes.
3. The editor emits a JSON document that [Autosave](./autosave.md) stores and the backend can validate.
4. Images go through [Image upload](./image-upload.md); the editor never stores raw S3 or `blob:` URLs.
5. Fully usable by keyboard and screen reader; English and Vietnamese.

## 3. Non-goals

- Real-time collaboration (phase 3: Yjs, see §8).
- Databases (tables-as-database, boards), columns layout, comments, AI, PDF/Word export.
- Non-image file attachments (open question 1).

## 4. Library choice

**Decision: [BlockNote](https://www.blocknotejs.org) — `@blocknote/core`, `@blocknote/react`, `@blocknote/shadcn`
0.58, MPL-2.0.**

| Option | Notion parity out of the box | Fit with dsys | Effort | Notes |
|---|---|---|---|---|
| **BlockNote** | Slash menu, drag handle + side menu, nested blocks, Markdown shortcuts, formatting toolbar, image block with resize + caption, tables, code, toggles | `@blocknote/shadcn` takes our own shadcn-style components (`shadCNComponents`); dsys *is* shadcn-style | Low | Built on Tiptap / ProseMirror, so Yjs is a supported path. Peer `react ^18 \|\| ^19`. |
| Tiptap (headless) | Engine only; slash menu, drag handle, block model to build | Full control | High | What BlockNote is built on. Fallback if BlockNote's block model blocks us. |
| Plate (Slate) | Close, many plugins | shadcn-based | Medium | Larger surface; Slate's model is weaker under collaboration. |
| Lexical | Engine only | Full control | High | Fast, little Notion UI. |
| Editor.js | Flat blocks, no nesting, weak inline formatting | Own CSS | Medium | No nested blocks. |

Licence: the core packages are MPL-2.0, fine to use unmodified in a closed app. **Never add `@blocknote/xl-*`**
(multi-column, PDF/DOCX export, AI): GPL-3.0 or commercial.

## 5. Integration

New dependencies: `@blocknote/core`, `@blocknote/react`, `@blocknote/shadcn`. Must install without
`--legacy-peer-deps` (README rule).

```
src/components/Editor/
  Editor.tsx            'use client'; useCreateBlockNote + BlockNoteView
  index.ts              export const Editor = dynamic(() => import('./Editor'), { ssr: false, loading: EditorSkeleton })
  dsysComponents.ts     map of BlockNote shadcn slots → @vulh/dsys exports
  schema.ts             block specs we ship (§6) + the Callout custom block
  slashItems.ts         getSlashItems(editor, t): translated items and aliases
  editor.css            --bn-* variables pointed at dsys tokens
```

```tsx
const editor = useCreateBlockNote({
  schema,
  initialContent: page.content.blocks,  // undefined → one empty paragraph
  dictionary: language === 'vi' ? locales.vi : locales.en,
  uploadFile,                           // from Image upload spec
  resolveFileUrl,                       // from Image upload spec
  trailingBlock: true,
});

<BlockNoteView
  editor={editor}
  theme={isDark ? 'dark' : 'light'}
  shadCNComponents={dsysComponents}
  editable={!page.trashedAt}
  slashMenu={false}
  onChange={() => autosave.schedule(editor.document)}
>
  <SuggestionMenuController triggerCharacter="/" getItems={(q) => getSlashItems(editor, t, q)} />
</BlockNoteView>
```

- `dsysComponents`: `Button`, `DropdownMenu*`, `Popover*`, `Tooltip*`, `Input`, `Select*`, `Toggle`, `Tabs*`, `Card*`,
  `Badge`, `Label`, `Skeleton` from `@vulh/dsys`. A slot dsys can't fill is raised as a dsys issue, not hand-rolled
  in the app.
- `editor.css` maps BlockNote's colour variables to dsys tokens (`--bn-colors-editor-text: var(--foreground)`,
  `--bn-colors-menu-background: var(--popover)`, `--bn-colors-hovered-background: var(--accent)`, …) so the `.dark`
  class drives both.
- Client only (`ssr: false`); `EditorSkeleton` (dsys `Skeleton` lines) shows while the chunk loads. The editor chunk
  must not be pulled into `/auth/*` routes.
- The page is keyed by `pageId` (`<Editor key={pageId} />`) so switching pages creates a fresh editor.

## 6. Blocks and shortcuts (v1)

| Block | Markdown shortcut | Slash aliases (en / vi) |
|---|---|---|
| Text | – | `text`, `p` / `van ban` |
| Heading 1–3 | `#`, `##`, `###` + space | `h1`–`h3`, `heading` / `tieu de` |
| Bulleted list | `-` or `*` + space | `bullet`, `ul` / `danh sach` |
| Numbered list | `1.` + space | `number`, `ol` / `danh sach so` |
| To-do | `[]` + space | `todo`, `check` / `viec can lam` |
| Toggle list | `>` + space | `toggle` / `thu gon` |
| Quote | `"` + space | `quote` / `trich dan` |
| Code block | ```` ``` ```` | `code` / `ma` |
| Divider | `---` | `divider`, `hr` / `duong ke` |
| Callout (custom) | – | `callout` / `ghi chu` — dsys `Alert` look: icon + rich text |
| Table | – | `table` / `bang` |
| Image | paste / drop an image | `image`, `img` / `anh`, `hinh` |

Slash matching is accent-insensitive (`/anh` finds "Ảnh"). Items are grouped (Basic blocks, Lists, Media, Advanced)
and show their Markdown shortcut on the right ([design §4](../design/block-editor.md)).

**Inline**: `⌘B` bold, `⌘I` italic, `⌘U` underline, `⌘⇧S` strike, `⌘E` inline code, `⌘K` link when text is
selected (otherwise `⌘K` opens search), text colour and background from the formatting toolbar. Pasting a URL onto
selected text makes a link.

**Block menu** (drag handle "⋮⋮" click, or `⌘/` on the current block): Delete, Duplicate (`⌘D`), Turn into, Colour,
Copy link to block (`/p/<id>#block-<blockId>`; opening it scrolls to and briefly highlights the block).

**Moving**: drag the handle (blue drop line, indent shows nesting); keyboard `⌘⇧↑` / `⌘⇧↓`; `Tab` / `⇧Tab` nest /
un-nest.

**Paste**: HTML and Markdown from other apps (including Notion and Google Docs) become blocks; images in pasted HTML
are uploaded through the image flow, failures leave an image block in the error state.

## 7. Mobile

At `< 768` ([design §6](../design/block-editor.md)): no hover handles; a formatting bar sits above the on-screen keyboard (`+` insert, Aa turn
into, B, i, image, Done), using `visualViewport` to stay above the keyboard. Long-press a block for its block menu.
16 px body text so iOS doesn't zoom.

## 8. Document format

The document is BlockNote's `Block[]` JSON: `{ id, type, props, content, children }`. It is what
[Autosave](./autosave.md) sends as `blocks`. The server validates and sanitises it before storing
([Document validation](https://github.com/kOpHAIvU/notiq-backend/blob/production/docs/specs/document-validation.md) in notiq-backend). What the editor must respect:

- Only the block types in §6; anything else is refused with 221 `INVALID_DOCUMENT`.
- Image URLs are `notiq-asset://<id>` or `https://…`; links are `https://` or `mailto:`. Anything else is stripped,
  and the save response reports how many values were removed (`extensions.sanitised`); the editor then reloads the
  page content so what's on screen matches what's stored.
- Limits: 20 levels of nesting (222), 10 000 blocks or 1 M characters (223). The editor blocks `Tab` past depth 20
  and shows the error from [Autosave](./autosave.md) otherwise.

Phase 3 (collaboration): BlockNote's `collaboration` option with a Yjs document per page and a WebSocket provider
(e.g. Hocuspocus as a sidecar); the JSON snapshot stays as the read model.

## 9. Accessibility

- Editor surface: `role="textbox" aria-multiline="true"`, labelled by the page title.
- Slash menu: `listbox` with `aria-activedescendant`, `↑↓↵ Esc` (hint footer in the menu).
- Drag handles: `button` with translated `aria-label` ("Drag to move, click for options").
- Focus is visible on blocks reached by keyboard; colour is never the only signal (to-do done = check + strike).

## 10. i18n

BlockNote's bundled `en` / `vi` dictionaries, with overrides from `editor.*` keys merged on top (slash labels,
aliases, hints, block menu, placeholders: "Type '/' for commands").

## 11. Testing

- Unit: slash item filtering incl. accent-insensitive Vietnamese aliases; `dsysComponents` exports every slot
  BlockNote asks for (fails when a BlockNote upgrade adds one).
- Component: Markdown shortcuts produce the right block types; block menu actions; editor read-only when trashed.
- Manual: paste from Notion and Google Docs; keyboard-only editing; VoiceOver reads the slash menu; 375 px.

## 12. Acceptance criteria

- [ ] `/` opens the slash menu; every block in §6 can be inserted from it and from its Markdown shortcut.
- [ ] Blocks drag, nest and un-nest by mouse and keyboard.
- [ ] All editor menus are dsys components and follow light/dark.
- [ ] The editor loads only on workspace routes, client-side, with a skeleton.
- [ ] A document with a `javascript:` link is stored without it.
- [ ] en and vi labels everywhere, Vietnamese aliases work without accents.

## 13. Open questions

1. Non-image files in v1: hide "File" in the slash menu, or show it disabled with "Coming soon"?
2. Ship Table in v1 or later? (BlockNote's table is basic: no column types.)
