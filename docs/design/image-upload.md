# Design: Image block and uploads

The source of truth for how images look while they're added, uploaded and shown, built only from `@vulh/dsys`
components and semantic tokens. Behaviour is in [the spec](../specs/image-upload.md). The live canvas ([Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6),
artboard 2, left) is an early sketch and is not kept up to date: where it differs, this file wins.

## 1. Empty block and picker

```tsx
<Popover>
  <PopoverTrigger asChild>
    <button className="flex h-12 w-full items-center gap-2.5 rounded-md bg-muted px-3.5 text-sm text-muted-foreground hover:bg-accent">
      <Icon icon={faImage} />{t('editor.upload.add')}
    </button>
  </PopoverTrigger>
  <PopoverContent align="center" className="w-[420px] p-0">
    <Tabs defaultValue="upload">
      <TabsList className="w-full justify-start border-b px-3">
        <TabsTrigger value="upload">{t('editor.upload.tabUpload')}</TabsTrigger>
        <TabsTrigger value="link">{t('editor.upload.tabLink')}</TabsTrigger>
      </TabsList>
      <TabsContent value="upload" className="flex flex-col gap-2.5 p-3.5">
        <FilePicker accept="image/png,image/jpeg,image/gif,image/webp" maxSize={10 * 1024 * 1024} onReject={showError}>
          <Button className="w-full">{t('editor.upload.choose')}</Button>
          <FilePickerDropzone>{t('editor.upload.dropHint')} <Kbd>⌘V</Kbd></FilePickerDropzone>
        </FilePicker>
        <Text size="xs" variant="muted">{t('editor.upload.limits')}</Text>
      </TabsContent>
      <TabsContent value="link" className="flex gap-2 p-3.5">
        <Input type="url" placeholder="https://" aria-label={t('editor.upload.linkLabel')} />
        <Button>{t('editor.upload.embed')}</Button>
      </TabsContent>
    </Tabs>
  </PopoverContent>
</Popover>
```

## 2. Uploading

```tsx
<div className="relative overflow-hidden rounded-md bg-muted">
  <img src={objectUrl} alt="" className="w-full opacity-50" />                    // local preview
  <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-background/90 px-4 py-3">
    <div className="flex justify-between"><Text size="sm" className="truncate">{fileName} · {size}</Text><Text size="sm" variant="muted">{pct}%</Text></div>
    <Progress value={pct} aria-label={t('editor.upload.progress', { fileName })} />
    <Button variant="ghost" size="xs" className="self-start">{t('editor.upload.cancel')}</Button>
  </div>
</div>
```

Before the preview decodes (HEIC never does, it's refused earlier): the panel alone on `bg-muted`, 120 px tall.

## 3. Uploaded

```tsx
<figure className="group/img relative mx-auto" style={{ width: previewWidth }}>
  <img src={resolvedUrl} alt={caption ?? ''} className="rounded-sm" />
  <span className="absolute inset-y-1/3 -left-1.5 w-1.5 cursor-ew-resize rounded-full bg-foreground/70 opacity-0 group-hover/img:opacity-100" />   // and -right-1.5
  <div className="absolute top-2 right-2 flex gap-0.5 rounded-md bg-popover p-0.5 opacity-0 shadow-[var(--overlay-shadow)] group-hover/img:opacity-100 focus-within:opacity-100">
    <Button variant="ghost" size="xs">{t('editor.upload.replace')}</Button>
    <Button variant="ghost" size="xs">{t('editor.upload.caption')}</Button>
    <Button variant="ghost" size="xs">{t('editor.upload.download')}</Button>
    <Button variant="ghost" size="xs" className="text-destructive">{t('editor.upload.delete')}</Button>
  </div>
  <figcaption><Text size="sm" variant="muted">{caption || t('editor.upload.captionPlaceholder')}</Text></figcaption>
</figure>
```

- Selected block: `ring-2 ring-primary` on the image.
- URL still resolving: `Skeleton` at the stored aspect ratio (`width` / `height` from the asset), so the page doesn't jump.
- Asset unavailable: `bg-muted` box with `faImage` + `Text variant="muted"` `t('editor.upload.unavailable')`.

## 4. Failed

```tsx
<Alert variant="destructive">
  <AlertDescription className="flex-1">{message}</AlertDescription>
  <Button variant="outline" size="sm">{retryable ? t('editor.upload.retry') : t('editor.upload.chooseAnother')}</Button>
  <Button variant="ghost" size="sm">{t('editor.upload.remove')}</Button>
</Alert>
```

Messages (always: what happened + what to do): `tooLarge` ("This image is {{size}}. The limit is 10 MB."),
`typeNotAllowed` / `heic` ("HEIC isn't supported. Convert it to JPG or PNG."), `network` ("Upload failed. Check
your connection."), `verify` ("This file isn't a valid image."), `rateLimited` ("Too many uploads. Try again in
{{minutes}} min.").

## 5. Cover and icon uploads

Same states, smaller: the cover shows the progress panel over the cover area; the icon picker's Upload tab
([workspace-layout.md](./workspace-layout.md) §3) shows `Progress` under the drop zone.

## 6. Accessibility

`Progress` has a label naming the file; completion is announced (`role="status"`: "Image uploaded"). Failures use the
`Alert` (`role="alert"`). The hover toolbar is reachable by Tab when the image is focused. Images get the caption as
`alt`, else empty `alt` (decorative) with a "Add alt text" item in the block menu (phase 2).

## 7. Copy keys

`editor.upload.{add,tabUpload,tabLink,choose,dropHint,limits,linkLabel,embed,progress,cancel,replace,caption,download,delete,captionPlaceholder,unavailable,retry,chooseAnother,remove,uploaded,linkInvalid,resize,downloadError}`,
`editor.upload.errors.{tooLarge,typeNotAllowed,heic,network,verify,rateLimited,pageUnavailable,failed}`.
`pageUnavailable`: the page was deleted or trashed (201 / 202). `failed`: any other server or S3 error, with Retry.
