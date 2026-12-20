# Design: Block editor

The source of truth for how the editor looks, built from `@vulh/dsys` components and semantic tokens. BlockNote draws
the editing surface; every menu, popover and toolbar it opens is a dsys component passed through
`shadCNComponents`. Behaviour is in [the spec](../specs/block-editor.md). The live canvas ([Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6), artboards 1, 4a) is
an early sketch and is not kept up to date: where it differs, this file wins.

## 1. Surface

```tsx
<div className="mx-auto max-w-[720px] px-5 md:px-6 pb-[30vh]">       // full width: max-w-none; bottom space to type into
  <BlockNoteView editor={editor} theme={isDark ? 'dark' : 'light'} shadCNComponents={dsysComponents} … />
</div>
```

`editor.css` points BlockNote's variables at dsys tokens, light and dark alike:

| BlockNote variable | dsys token |
|---|---|
| `--bn-colors-editor-text` / `-background` | `--foreground` / `--background` |
| `--bn-colors-menu-text` / `-background` | `--popover-foreground` / `--popover` |
| `--bn-colors-hovered-background`, `--bn-colors-selected-background` | `--accent` |
| `--bn-colors-side-menu` | `--muted-foreground` |
| `--bn-colors-border` | `--border` |
| `--bn-colors-shadow` | `--overlay-shadow` |
| `--bn-border-radius` | `--radius` |
| `--bn-font-family` | inherit (dsys `font-sans`) |

## 2. Blocks

| Block | Look |
|---|---|
| Paragraph | `text-base leading-7 text-foreground` (16 / 28 px), 2 px vertical padding |
| Heading 1 / 2 / 3 | `text-3xl` / `text-2xl` / `text-xl`, `font-semibold`, top margin 24 / 20 / 16 px |
| Bulleted / numbered | marker in `text-foreground`, 24 px indent per level |
| To-do | dsys `Checkbox`; checked text `text-muted-foreground line-through` |
| Toggle | `faChevronRight` `size-3`, rotates 90° (`motion-reduce:transition-none`) |
| Quote | `border-l-2 border-foreground pl-4` |
| Code | `bg-muted rounded-md p-4 font-mono text-sm`; language `Select` (`SelectTrigger size="sm"`) top-right |
| Divider | `Separator` (`my-2`) |
| Callout | `Alert` look: `bg-muted rounded-md p-4` with an `Icon` (default `faCircleInfo`, `text-muted-foreground`) and rich text |
| Table | `border` cells, header row `bg-muted font-medium` |
| Image | see [image-upload.md](./image-upload.md) |
| Placeholder (empty focused block) | `text-muted-foreground/60`: `t('editor.placeholder')` "Type '/' for commands" |

Text and background colours from the formatting toolbar use dsys chart tokens (`--chart-1…5`) and `--muted` / `--accent`
so they work in both themes; no raw palette.

## 3. Side menu (block handles)

Shown on block hover / focus, 52 px left of the block, vertically centred on its first line:

```tsx
<div className="flex gap-0.5 text-muted-foreground">
  <Button variant="ghost" size="icon-xs" aria-label={t('editor.addBlock')}><Icon icon={faPlus} /></Button>
  <Button variant="ghost" size="icon-xs" aria-label={t('editor.dragHandle')} className="cursor-grab"><Icon icon={faGripVertical} /></Button>
</div>
```

Hovered / selected block: `bg-accent rounded-sm`. Clicking the handle opens the block menu:

```tsx
<DropdownMenuContent side="left" align="start" className="w-56">
  <DropdownMenuItem>{t('editor.block.delete')}<DropdownMenuShortcut>Del</DropdownMenuShortcut></DropdownMenuItem>
  <DropdownMenuItem>{t('editor.block.duplicate')}<DropdownMenuShortcut>⌘D</DropdownMenuShortcut></DropdownMenuItem>
  <DropdownMenuSub><DropdownMenuSubTrigger>{t('editor.block.turnInto')}</DropdownMenuSubTrigger>…</DropdownMenuSub>
  <DropdownMenuSub><DropdownMenuSubTrigger>{t('editor.block.color')}</DropdownMenuSubTrigger>…</DropdownMenuSub>
  <DropdownMenuSeparator />
  <DropdownMenuItem>{t('editor.block.copyLink')}</DropdownMenuItem>
</DropdownMenuContent>
```

Drop indicator while dragging blocks: 2 px `bg-primary` line at the target indent.

## 4. Slash menu

```tsx
<Command className="w-80 max-h-[min(360px,50vh)] rounded-lg shadow-[var(--overlay-shadow)] bg-popover">
  <CommandList>
    <CommandGroup heading={t('editor.slash.groups.basic')}>
      <CommandItem>
        <span className="flex size-10 items-center justify-center rounded-md border bg-background"><Icon icon={faHeading} /></span>
        <div><Text size="sm">{t('editor.slash.h1')}</Text><Text size="xs" variant="muted">{t('editor.slash.h1Hint')}</Text></div>
        <CommandShortcut><Kbd>#</Kbd></CommandShortcut>
      </CommandItem>
    </CommandGroup>
    <CommandEmpty><Text size="sm" variant="muted">{t('editor.slash.noMatch')}</Text></CommandEmpty>
  </CommandList>
  <div className="flex justify-between border-t px-3 py-1.5">
    <Text size="xs" variant="muted">{t('editor.slash.filterHint')}</Text>
    <KbdGroup><Kbd>↑</Kbd><Kbd>↓</Kbd><Kbd>↵</Kbd><Kbd>esc</Kbd></KbdGroup>
  </div>
</Command>
```

Groups in order: Basic blocks, Lists, Media, Advanced. Opens below the caret; flips above when there's less than
360 px below (as in the canvas). Selected item: `bg-accent`.

## 5. Formatting toolbar (text selected)

```tsx
<div role="toolbar" className="flex items-center gap-0.5 rounded-lg bg-popover p-1 shadow-[var(--overlay-shadow)]">
  <Select><SelectTrigger size="sm" />{/* Turn into: Text, H1–H3, lists, quote, code */}</Select>
  <Separator orientation="vertical" className="h-5" />
  <Toggle size="sm" aria-label={t('editor.format.bold')}><Icon icon={faBold} /></Toggle>   // italic, underline, strike, code
  <Separator orientation="vertical" className="h-5" />
  <Popover>{/* link: Input + Button size="sm" */}</Popover>
  <Popover>{/* colour: 2 grids of ghost icon buttons, text / background */}</Popover>
</div>
```

Every `Toggle` has a `Tooltip` with its label and shortcut (`Kbd`).

## 6. Mobile (< 768)

- No side menu; long-press a block opens the block menu as a `Drawer` (bottom sheet) with the same items.
- Formatting bar pinned above the keyboard (`visualViewport`), `bg-sidebar border-t`, 52 px tall:
  `Button variant="ghost" size="icon-lg"` for Insert (+), Turn into (Aa), Bold, Italic, Image, and `Button variant="ghost" size="sm"` Done.
- Body text stays 16 px (no iOS zoom).

## 7. Read-only (trashed page)

`editable={false}`; side menu and toolbars hidden; surface at full contrast (no dimming) so it stays readable.

## 8. Accessibility

Editor `role="textbox" aria-multiline`, labelled by the title. Slash menu is a `listbox` (cmdk) with
`aria-activedescendant`. Handles are real `button`s with labels. Focus rings: dsys `ring-ring/50`. Colour never
the only signal (checked to-dos also strike through).

## 9. Copy keys

`editor.{placeholder,addBlock,dragHandle}`, `editor.block.{delete,duplicate,turnInto,color,copyLink}`,
`editor.slash.groups.{basic,lists,media,advanced}`, `editor.slash.<block>` + `<block>Hint` + `<block>Aliases`,
`editor.slash.{noMatch,filterHint}`, `editor.format.{bold,italic,underline,strike,code,link,color}`.
