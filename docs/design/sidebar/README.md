# Design: Sidebar and page tree

The page tree and everything around it: create, row menu, drag to reorder / nest, favorites, ⌘K search, Trash. Built to look like `@vulh/dsys` components and tokens (warm neutrals, hairline borders, one blue accent,
light and dark). The behaviour behind it is in [the spec](../../specs/sidebar.md).

- **Live canvas** (all features on one canvas, light/dark tweak per artboard):
  [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6)
- **Snapshot of this feature's artboards:** [`canvas/`](canvas): `canvas.json` plus one `.dc.html` per artboard.
  They need the canvas runtime to render; open the live canvas to view them, and use this folder to diff changes.
- **Screenshots:** [`screenshots/`](screenshots), taken 2026-12-20.

## Artboards

| Artboard | File | Size |
|---|---|---|
| 1 · Workspace: sidebar + editor (slash menu open) | `Main.dc.html` | 1440 × 900 |
| 3 · Sidebar actions, search (⌘K), trash | `SidebarMenus.dc.html` | 1440 × 700 |
| 4b · Mobile sidebar (Sheet) | `MobileSidebar.dc.html` | 390 × 844 |

![Sidebar: switcher, nav, Favorites, Private tree with the active page (artboard 1)](screenshots/sidebar-tree.png)
![Row menu + drag and drop, ⌘K search and no results, Trash and the trashed-page banner (artboard 3)](screenshots/sidebar-menus-search-trash.png)
![Phone sidebar as a Sheet (artboard 4b)](screenshots/mobile.png)

## Keeping this in sync

Change the live canvas first, then copy the changed artboards into `canvas/` and retake the screenshots in the same
PR as the spec change, so the wireframe, the snapshot and the spec agree. Artboards shared by several features
(artboard 1 and 2) are copied into each feature's folder: update every copy.
