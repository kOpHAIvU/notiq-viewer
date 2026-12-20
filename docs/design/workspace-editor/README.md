# Design: Workspace, sidebar and block editor

Wireframes for the Notion-style workspace: sidebar page tree, block editor, image upload to S3 and save states,
built to look like `@vulh/dsys` components and tokens (warm neutrals, hairline borders, one blue accent, light and
dark). The behaviour behind them is in [the spec](../../specs/workspace-editor.md).

- **Live canvas (clickable, light/dark tweak per artboard):**
  [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6)
- **Snapshot of the canvas source:** [`canvas/`](canvas): `canvas.json` plus one `.dc.html` per artboard. They need
  the canvas runtime to render; open the live canvas to view them, and use this folder to diff changes.
- **Screenshots:** [`screenshots/`](screenshots), taken 2026-12-20.

## Artboards

| # | Artboard | Size | What's interactive |
|---|---|---|---|
| 1 | Workspace: sidebar + editor, slash menu open | 1440 × 900 | Expand/collapse tree nodes, select a page (title and breadcrumb follow) |
| 2 | Image upload to S3 + save states | 1440 × 900 | Click the header status to cycle Saved → Saving… → Offline → Couldn't save |
| 3 | Sidebar actions, search (⌘K), trash | 1440 × 700 | Static |
| 4a / 4b | Mobile editor / mobile sidebar (`Sheet`) | 390 × 844 | Hamburger opens the sidebar, scrim or ✕ closes it |

![Workspace and editor](screenshots/1-workspace-editor.png)
![Image upload and save states](screenshots/2-image-upload-save-states.png)
![Sidebar actions, search and trash](screenshots/3-sidebar-search-trash.png)
![Mobile editor and sidebar](screenshots/4-mobile.png)

The upload screenshot was taken before state 2's label was corrected from "presigned PUT" to "presigned POST"; the
canvas and the spec (§8.1) say POST.

## Keeping this in sync

Change the live canvas first, then copy its files into `canvas/` and retake the screenshots in the same PR as the
spec change, so the wireframe, the snapshot and the spec agree.
