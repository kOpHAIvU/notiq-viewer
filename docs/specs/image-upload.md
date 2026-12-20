# Spec: Image upload to S3

| | |
|---|---|
| Status | Draft for review |
| Repos | `notiq-viewer` (this spec: upload client, image block) · backend: [Image upload to S3](https://github.com/kOpHAIvU/notiq-backend/blob/production/docs/specs/image-upload-s3.md) in notiq-backend |
| Design | [`docs/design/image-upload.md`](../design/image-upload.md): dsys component trees, states, tokens (source of truth) · early sketch, not kept up to date: [Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6) |
| Related specs | [Workspace layout](./workspace-layout.md) (covers, icons) · [Sidebar](./sidebar.md) (delete forever) · [Block editor](./block-editor.md) (image block) · [Autosave](./autosave.md) |
| Date | 2026-12-20 |

## 1. Problem

Pages need pictures: screenshots, diagrams, covers. Sending file bytes through the GraphQL API would tie up the
Spring app, hit request limits and make progress bars impossible. Storing public S3 URLs in documents would leak
private images to anyone who sees a link.

## 2. Goals

1. Images go **straight from the browser to S3**; the API never handles file bytes.
2. Size and type limits are enforced by S3 itself, then verified by the server, not just checked in the browser.
3. The bucket stays private; images are shown through short-lived URLs only the owner can get.
4. Upload feels instant: local preview, real progress, cancel, clear errors.
5. No orphaned files pile up from abandoned uploads.

## 3. Non-goals

- Non-image files (PDF, zip…): same pipeline later with a different allow-list.
- Image editing (crop, rotate), server-side resizing / thumbnails (phase 2: Lambda or `imgproxy`).
- Copying "Embed link" images into S3 (v1 stores the `https://` URL as-is).

## 4. User stories

- As a user, I want to type `/image`, pick a picture and see it in the page while it uploads.
- As a user, I want to paste a screenshot straight into the page.
- As a user, I want to know right away when a file is too big or the wrong type, and what to do instead.

## 5. Flow

```
Browser                          notiq-backend                          S3 (private bucket)
  │ pick / paste / drop          │                                       │
  │ check type + size locally    │                                       │
  │── createImageUpload ────────▶│ auth; page owned & not trashed;       │
  │   {pageId, purpose,          │ type allowed; size ≤ 10 MB; rate limit│
  │    fileName, contentType,    │ key = u/{userId}/p/{pageId}/{uuidv7}.{ext}
  │    size}                     │ save Asset{status: pending}           │
  │                              │ sign POST policy (5 min):             │
  │◀── {uploadId, url, fields} ──│  content-length-range 1..size,        │
  │                              │  Content-Type = contentType,          │
  │                              │  key exact, tagging status=pending    │
  │── multipart POST (XHR, progress) ─────────────────────────────────────▶│
  │◀──────────────────────────────────────────────────────────── 204 ──────│
  │── completeImageUpload ──────▶│ HeadObject: size & type match         │
  │   (uploadId)                 │ GetObject bytes 0-31: magic bytes     │
  │                              │  (PNG / JPEG / GIF / WebP), w × h     │
  │                              │ PutObjectTagging status=ready         │
  │◀── Asset{id, width, height} ─│ Asset.status = ready                  │
  │ block.props.url = "notiq-asset://<id>"                                │
```

**Why presigned POST, not PUT**: a POST policy makes S3 enforce `content-length-range` and the exact
`Content-Type`; a presigned PUT can't cap the size. AWS SDK for Java v2 has no POST-policy presigner, so the backend
adds a small `S3PostPolicySigner` (SigV4: base64 policy JSON → HMAC-SHA256 with the derived signing key), unit-tested
against AWS's published example.

## 6. Rules

| Rule | Value |
|---|---|
| Types | `image/png`, `image/jpeg`, `image/gif`, `image/webp`. **SVG is refused** (can carry script). HEIC is refused with "convert to JPG or PNG" ([design §4](../design/image-upload.md)). |
| Size | ≤ 10 MB (`UPLOAD_MAX_IMAGE_BYTES`): checked in the browser, in the POST policy, and again in `complete` |
| Upload URL lifetime | 5 min (`UPLOAD_URL_TTL`) |
| Rate | 60 uploads per user per hour (error 305 carries `retryAfterSeconds`) |

Key layout, bucket settings, CORS and the lifecycle rule for abandoned uploads are in the backend spec.

## 7. Backend contract

Presigning, verification, the `assets` table, cleanup, configuration and LocalStack are specified in notiq-backend:
[Image upload to S3](https://github.com/kOpHAIvU/notiq-backend/blob/production/docs/specs/image-upload-s3.md). What the client relies on:

| Step | API |
|---|---|
| Ask to upload | `createImageUpload({ pageId, purpose: BLOCK \| COVER \| ICON, fileName, contentType, size })` → `{ uploadId, url, fields, expiresAt }` |
| Upload | multipart `POST` to `url` with every entry of `fields`, then `file` **last** (S3 ignores fields after the file) |
| Confirm | `completeImageUpload(uploadId)` → `{ id, width, height, contentType }`; idempotent |
| Show | `assetUrls(ids)` (≤ 100) → `{ id, url, expiresAt }`, missing ids = unavailable |

S3 answers the POST with 204; 403 means the file broke the policy (too big / wrong type): show state 4 with the size
or type message. Error codes mapped in `src/constants/uploadErrors.ts`: 301 `UPLOAD_TYPE_NOT_ALLOWED`,
302 `UPLOAD_TOO_LARGE`, 303 `UPLOAD_NOT_FOUND`, 304 `UPLOAD_VERIFY_FAILED`, 305 `UPLOAD_RATE_LIMITED`
(`retryAfterSeconds`), plus 201 / 202 for the page.

## 8. Client

### 8.1 `useImageUpload` and the editor

BlockNote calls our `uploadFile(file)` for the image block's Upload tab, paste and drop
([Block editor](./block-editor.md) §5):

1. Validate type and size; on failure the block shows the error state (no request made).
2. `createImageUpload` → `XMLHttpRequest` multipart POST of `fields` + `file` (XHR, because `fetch` has no upload
   progress) → `completeImageUpload`.
3. Return `notiq-asset://<assetId>`, which BlockNote stores in `props.url`.

A per-block upload store (`blockId → { progress, fileName, size, status, abort }`) drives the block UI.
[Autosave](./autosave.md) saves a still-uploading block as an empty image block, so a document never holds a `blob:`
URL.

### 8.2 Image block states ([design §1–4](../design/image-upload.md))

| # | State | UI |
|---|---|---|
| 1 | Empty | "Add an image" row; click opens `Popover` + `Tabs`: **Upload** (`Button` "Upload file", drop zone "or drop an image here · paste with ⌘V", hint "PNG, JPG, GIF or WebP · up to 10 MB") and **Embed link** (`Input` + "Embed image", `https://` only) |
| 2 | Uploading | local `URL.createObjectURL` preview, file name · size, `Progress` with %, **Cancel** (`xhr.abort()` → back to Empty; the pending object expires by lifecycle) |
| 3 | Uploaded | image at its stored width, side resize handles (width saved in `props.previewWidth`), "Add a caption…", hover toolbar: Replace, Caption, Download (original file name), Delete |
| 4 | Failed | `Alert variant="destructive"` in the block: what failed and what to do ("HEIC isn't supported, convert it to JPG or PNG", "This image is 14 MB. The limit is 10 MB.", "Upload failed. Check your connection.") with **Choose another** / **Retry** and **Remove** |

Network failure mid-upload → state 4 with Retry (a new `createImageUpload`; the first pending object expires).
Several files dropped at once → one block each, uploaded 3 at a time.

### 8.3 Showing images

Documents store `notiq-asset://<id>`, never S3 URLs. BlockNote's `resolveFileUrl` turns an id into a URL at render
time:

- `assetUrls(ids)` returns presigned GET URLs valid for 1 hour, built against `S3_PUBLIC_ENDPOINT` when set.
- The client batches ids per page load (one request for all images on the page, `DataLoader`-style) and caches each
  URL until 5 minutes before it expires.
- Unknown / not-owned ids come back missing; the block shows "Image unavailable".
- Phase 2: CloudFront with signed cookies if per-image presigning becomes a cost or latency problem.

Covers and image page icons use the same hook with `purpose: 'cover' | 'icon'`, stored on the page as
`coverAssetId` / `icon.value`.

### 8.4 Deleting

- Removing an image block does **not** delete the object (undo, other tabs, future page history).
- "Delete forever" and the 30-day trash purge ([Sidebar](./sidebar.md) §6.6) delete every image of the page on
  the server; the client only drops its cached URLs for that page.
- Phase 2: a weekly sweep deletes `ready` assets that no saved document has referenced for 30 days.

## 9. Security (client side)

- Never put a `blob:` or presigned URL in a document; only `notiq-asset://<id>` or the user's `https://` embed link.
- Don't log upload or GET URLs (they carry signatures).
- Server-side checks (key choice, re-verification, magic bytes, private bucket): see the backend spec.

## 10. i18n

`editor.upload.*`: picker labels, hints, progress, every error message, block toolbar. Sizes formatted with
`Intl.NumberFormat` in the user's language ("2,4 MB" in vi).

## 11. Testing

  `complete` rejects wrong size, wrong type, bad magic bytes, missing object, someone else's upload id.
  limit is refused by S3; lifecycle/tag set; delete-forever removes objects.
- Viewer unit: validation, progress store, cancel, 3-at-a-time queue, `resolveFileUrl` batching and cache expiry.
- Manual: paste screenshot, drop 5 files, 12 MB file, SVG, HEIC, offline mid-upload, slow 3G progress; image visible
  after reload; copied GET URL stops working after an hour.

## 12. Acceptance criteria

- [ ] A ≤ 10 MB PNG / JPG / GIF / WebP uploads with visible progress and can be cancelled.
- [ ] A 12 MB file, an SVG and a HEIC are refused before any upload, with a clear message.
- [ ] A forged request to S3 with a bigger file than declared is refused by S3.
- [ ] No GraphQL request carries image bytes; no stored document contains an S3 or `blob:` URL.
- [ ] The bucket allows no public reads; images load only through URLs that expire.
- [ ] Abandoned uploads disappear within a day; deleting a page forever deletes its images.

## 13. Open questions

1. Generate a smaller display variant (e.g. 1600 px WebP) in phase 2, or straight away to keep pages fast on mobile?
2. Per-user storage quota (e.g. 1 GB free)? Needs a usage counter on the user item.
