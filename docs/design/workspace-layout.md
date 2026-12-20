# Design: Workspace layout

The source of truth for how the workspace shell looks, built only from `@vulh/dsys` components and semantic tokens.
Behaviour is in [the spec](../specs/workspace-layout.md). The live canvas ([Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6), artboards 1, 4a, 4b) is an early
sketch and is not kept up to date: where it differs, this file wins.

Conventions: `<Component prop>` is a dsys export; `t('key')` is copy from `public/i18n/translation-{en,vi}.json`;
icons are Font Awesome through `<Icon icon={faX} />`; colours and spacing are tokens and Tailwind's 4 px scale only.

## 1. Shell

```tsx
<SidebarProvider keyboardShortcut="\\" defaultOpen={cookie.sidebar_state ?? true}>   // ⌘\ ; dsys default ⌘B clashes with Bold
  <a href="#page" className="sr-only focus:not-sr-only">{t('workspace.skipToContent')}</a>
  <AppSidebar />                                       // see sidebar.md
  <SidebarInset id="page" className="bg-background">
    <PageHeader />                                     // §2
    <main className="flex-1 overflow-y-auto">{children}</main>
  </SidebarInset>
</SidebarProvider>
```

| Width | Sidebar | Notes |
|---|---|---|
| `< 768` | dsys mobile mode: `Sheet` from the left, 18rem (288 px), scrim `bg-overlay` | Opened by `SidebarTrigger` in the header; closes on navigation (`setOpenMobile(false)`) |
| `768–1023` | `collapsible="offcanvas"`, closed by default | `SidebarTrigger` always visible |
| `≥ 1024` | Docked, 16rem (256 px), `SidebarRail` toggles | Open/closed state in the `sidebar_state` cookie (dsys behaviour) |

dsys has no drag-to-resize for the sidebar; if we want it, it's a dsys change (open question 1).

## 2. Page header

44 px (`h-11`), sticky, `bg-background`, no bottom border until the page scrolls (then `border-b`).

```tsx
<header className="sticky top-0 z-10 flex h-11 items-center gap-2 px-3">
  <SidebarTrigger aria-label={t('page.header.toggleSidebar')} />    // hidden on ≥ 1024 while open
  <Breadcrumb className="min-w-0 flex-1">
    <BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href={PAGE(a.id)}>{a.title}</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      {/* > 3 ancestors: first · <BreadcrumbEllipsis/> (DropdownMenu of the hidden ones) · last two */}
      <BreadcrumbItem><BreadcrumbPage className="truncate">{title || t('page.title.untitled')}</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
  <SaveStatus />                                                     // see autosave.md
  <Tooltip><TooltipTrigger asChild>
    <span><Button variant="outline" size="sm" disabled>{t('page.header.share')}</Button></span>
  </TooltipTrigger><TooltipContent>{t('page.header.shareSoon')}</TooltipContent></Tooltip>
  <Toggle size="sm" pressed={isFavorite} aria-label={t('page.header.favorite')}><Icon icon={faStar} /></Toggle>
  <PageMenu />                                                       // DropdownMenu, §2.1
</header>
```

- Breadcrumb items truncate at 160 px with a `Tooltip` holding the full title.
- Favorite on: `faStar` solid in `text-warning`; off: regular in `text-muted-foreground`.
- Below 640 px: Share is hidden (moved into the page menu), breadcrumb shows only the current page.

### 2.1 Page menu

```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label={t('page.header.menu')}><Icon icon={faEllipsis} /></Button></DropdownMenuTrigger>
  <DropdownMenuContent align="end" className="w-60">
    <DropdownMenuItem>{t('page.menu.copyLink')}<DropdownMenuShortcut>⌘⇧L</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuItem>{t('page.menu.duplicate')}<DropdownMenuShortcut>⌘D</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuItem>{t('page.menu.moveTo')}<DropdownMenuShortcut>⌘⇧P</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuCheckboxItem checked={fullWidth}>{t('page.menu.fullWidth')}</DropdownMenuCheckboxItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive">{t('page.menu.trash')}</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuLabel><Text size="xs" variant="muted">{t('page.menu.lastEdited', { when })}</Text></DropdownMenuLabel>
  </DropdownMenuContent>
</DropdownMenu>
```

## 3. Page top: cover, icon, title

```tsx
<div className="group/top">
  {cover && <div className="relative h-24 md:h-[150px] bg-muted">           // bg-muted while the image loads
    <img className="size-full object-cover" alt="" />
    <div className="absolute right-6 bottom-3 flex gap-1 opacity-0 group-hover/top:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100">
      <Button variant="secondary" size="xs">{t('page.cover.change')}</Button>
      <Button variant="secondary" size="xs">{t('page.cover.remove')}</Button>
    </div>
  </div>}
  <div className="mx-auto max-w-[720px] px-5 md:px-6">                        // full width: max-w-none
    {icon && <IconPicker trigger={<button className="-mt-9 size-[72px] rounded-lg border bg-background …" />} />}
    <div className="flex gap-1 pt-6 opacity-0 group-hover/top:opacity-100 focus-within:opacity-100">
      {!icon && <Button variant="ghost" size="sm"><Icon icon={faFaceSmile} />{t('page.title.addIcon')}</Button>}
      {!cover && <Button variant="ghost" size="sm"><Icon icon={faImage} />{t('page.title.addCover')}</Button>}
    </div>
    <h1 contentEditable aria-label={t('page.title.label')} data-placeholder={t('page.title.untitled')}
        className="text-3xl md:text-[40px] font-bold leading-tight text-foreground empty:before:text-muted-foreground/60 …" />
  </div>
</div>
```

**Icon picker**: `Popover` (w-80) → `Tabs` (`Icons` / `Upload`). Icons tab: `Input` (search) + an 8-column grid of
`Button variant="ghost" size="icon"`, each with an `aria-label`; "Remove" as `Button variant="ghost" size="sm"` in
the header. Upload tab: `FilePicker accept="image/png,image/jpeg,image/gif,image/webp" maxSize={10 MB}` with
`FilePickerDropzone`.

## 4. Whole-page states

| State | Components |
|---|---|
| Loading page | Header with `Skeleton className="h-4 w-40"` for the breadcrumb; body: `Skeleton className="h-10 w-2/3"` (title) then 6× `Skeleton className="h-4"` at widths 100 / 92 / 96 / 60 / 88 / 40 % |
| No pages yet | `Empty` → `EmptyHeader` → `EmptyMedia variant="icon"` (`faFileLines`), `EmptyTitle` `t('workspace.empty.title')`, `EmptyDescription`; `EmptyContent` → `Button` (default) `t('workspace.empty.create')` |
| Not found | `Empty` with `faFileCircleQuestion`, `t('workspace.notFound.title')`, `Button variant="outline"` `t('workspace.notFound.back')` |
| Load failed | `Alert variant="destructive"` with `AlertTitle` / `AlertDescription` and `Button variant="outline" size="sm"` Retry, at the top of the page column |
| Trashed page | Banner from [sidebar.md](./sidebar.md) §5 above the cover |

## 5. Tokens used

`bg-background` page · `bg-sidebar` sidebar · `bg-muted` cover placeholder · `text-foreground` title and body ·
`text-muted-foreground` breadcrumb ancestors, placeholders, "last edited" · `border` hairlines · `ring-ring/50`
focus (dsys default) · `text-warning` favorite star. No raw colours.

## 6. Accessibility

- Order of focus: skip link → sidebar → header (trigger, breadcrumb, Share, Favorite, menu) → title → editor.
- Icon-only buttons all have translated `aria-label`s. Header controls are ≥ 28 px; on `< 768` use `size="lg"` /
  `size="icon-lg"` (36 px) and `min-h-11` hit areas.
- The title is an `h1`; the document title is `<title> · Notiq`.

## 7. Copy keys

`workspace.skipToContent`, `workspace.empty.{title,description,create}`, `workspace.notFound.{title,description,back}`,
`page.header.{toggleSidebar,share,shareSoon,favorite,menu}`, `page.menu.{copyLink,duplicate,moveTo,fullWidth,trash,lastEdited}`,
`page.cover.{change,remove}`, `page.title.{label,untitled,addIcon,addCover}`, `page.icon.{search,remove,icons,upload}`.

## 8. Open questions

1. Drag-to-resize the sidebar: worth adding to dsys's `Sidebar` (it has none today)?
