# Design: Saving the document (autosave)

Save status in the header (Saved, Saving…, Offline, Couldn't save) and the dialog shown when the page changed in another tab. In the canvas, click the header status on artboard 2 to cycle the states. Built to look like `@vulh/dsys` components and tokens (warm neutrals, hairline borders, one blue accent,
light and dark). The behaviour behind it is in [the spec](../../specs/autosave.md).

- **Live canvas** (all features on one canvas, light/dark tweak per artboard):
  [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6)
- **Snapshot of this feature's artboards:** [`canvas/`](canvas): `canvas.json` plus one `.dc.html` per artboard.
  They need the canvas runtime to render; open the live canvas to view them, and use this folder to diff changes.
- **Screenshots:** [`screenshots/`](screenshots), taken 2026-12-20.

## Artboards

| Artboard | File | Size |
|---|---|---|
| 2 · Image upload to S3 + save states | `Upload.dc.html` | 1440 × 900 |

![Save status states and the version-conflict dialog (artboard 2, right panel)](screenshots/save-states.png)

## Keeping this in sync

Change the live canvas first, then copy the changed artboards into `canvas/` and retake the screenshots in the same
PR as the spec change, so the wireframe, the snapshot and the spec agree. Artboards shared by several features
(artboard 1 and 2) are copied into each feature's folder: update every copy.
