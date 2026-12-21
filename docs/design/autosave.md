# Design: Save status and conflicts

The source of truth for how saving is shown, built only from `@vulh/dsys` components and semantic tokens. Behaviour is
in [the spec](../specs/autosave.md). The live canvas ([Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6), artboard 2, right panel) is an early sketch and is not
kept up to date: where it differs, this file wins.

Principle: quiet when fine, clear when not. The status never shifts the header layout and never steals focus.

## 1. Save status (header)

Lives in the page header ([workspace-layout.md](./workspace-layout.md) §2), right-aligned before Share.

```tsx
<div role="status" aria-live="polite" className="flex min-w-24 items-center justify-end gap-1.5">
  {state === 'saved'   && <><Icon icon={faCheck} className="size-3.5 text-muted-foreground" /><Text size="xs" variant="muted">{t('page.save.saved')}</Text></>}
  {state === 'saving'  && <><Spinner className="size-3.5" /><Text size="xs" variant="muted">{t('page.save.saving')}</Text></>}
  {state === 'offline' && <><Icon icon={faCloudArrowUp} className="size-3.5 text-warning" /><Text size="xs" variant="warning">{t('page.save.offline')}</Text></>}
  {state === 'error'   && <><Icon icon={faCircleExclamation} className="size-3.5 text-destructive" /><Text size="xs" variant="destructive">{t('page.save.error')}</Text>
                            <Button variant="link" size="xs" className="text-destructive">{t('page.save.retry')}</Button></>}
</div>
```

| State | Icon | Text | Colour | Extra |
|---|---|---|---|---|
| Saved | `faCheck` | "Saved" | `text-muted-foreground` | — |
| Saving… | `Spinner` | "Saving…" | `text-muted-foreground` | only after 300 ms in flight, so fast saves don't flicker |
| Offline | `faCloudArrowUp` (changes waiting to sync; Font Awesome Free has no wifi-off icon) | "Offline · changes kept on this device" | `text-warning` | below 768 px: icon only, text in `Tooltip` |
| Couldn't save | `faCircleExclamation` | "Couldn't save" | `text-destructive` | `Button variant="link" size="xs"` Retry |

`text-warning` is meant for icons and fills, not body text (dsys `tokens.css` note): if the Offline text fails
4.5:1 on `bg-background` in light mode, keep the icon `text-warning` and the text `text-foreground`.

## 2. Conflict dialog

```tsx
<AlertDialog open>
  <AlertDialogContent className="sm:max-w-md" onEscapeKeyDown={(e) => e.preventDefault()}>
    <AlertDialogHeader>
      <AlertDialogTitle>{t('page.conflict.title')}</AlertDialogTitle>
      <AlertDialogDescription>{t('page.conflict.body')}</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel variant="outline">{t('page.conflict.copy')}</AlertDialogCancel>
      <AlertDialogAction>{t('page.conflict.reload')}</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

- "Copy my text" copies, shows `toast.success(t('page.conflict.copied'))` and keeps the dialog open (prevent close).
- "Reload page" is the primary action and gets initial focus.

## 3. Other surfaces

| Case | Component |
|---|---|
| Page too large | `Alert variant="destructive"` above the editor: `AlertTitle` `t('page.save.tooLargeTitle')`, `AlertDescription` `t('page.save.tooLargeBody')` |
| Draft restored on open | `toast(t('page.save.restored'))` |
| Document changed by validation | `toast(t('page.save.sanitised'))` |
| Leaving with unsaved edits | browser's own `beforeunload` prompt (no custom UI possible) |

## 4. Copy keys

`page.save.{saved,saving,offline,offlineShort,error,retry,restored,sanitised,tooLargeTitle,tooLargeBody}`,
`page.conflict.{title,body,copy,copied,reload}`.
