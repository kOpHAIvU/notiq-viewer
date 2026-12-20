# Design: Block editor (BlockNote)

The Notion-style editor: block types, hover handle and block menu, the `/` slash menu, and the phone formatting bar. Built to look like `@vulh/dsys` components and tokens (warm neutrals, hairline borders, one blue accent,
light and dark). The behaviour behind it is in [the spec](../../specs/block-editor.md).

- **Live canvas** (all features on one canvas, light/dark tweak per artboard):
  [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6)
- **Snapshot of this feature's artboards:** [`canvas/`](canvas): `canvas.json` plus one `.dc.html` per artboard.
  They need the canvas runtime to render; open the live canvas to view them, and use this folder to diff changes.
- **Screenshots:** [`screenshots/`](screenshots), taken 2026-12-20.

## Artboards

| Artboard | File | Size |
|---|---|---|
| 1 · Workspace: sidebar + editor (slash menu open) | `Main.dc.html` | 1440 × 900 |
| 4a · Mobile editor | `Mobile.dc.html` | 390 × 844 |

![Blocks, hover handles (+ and ⋮⋮) and the slash menu (artboard 1)](screenshots/editor-slash-menu.png)
![Phone editor with the formatting bar above the keyboard (artboard 4a)](screenshots/mobile.png)

## Keeping this in sync

Change the live canvas first, then copy the changed artboards into `canvas/` and retake the screenshots in the same
PR as the spec change, so the wireframe, the snapshot and the spec agree. Artboards shared by several features
(artboard 1 and 2) are copied into each feature's folder: update every copy.
