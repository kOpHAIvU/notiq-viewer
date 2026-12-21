# Design: Sidebar and page tree

The source of truth for how the sidebar looks, built only from `@vulh/dsys` components and semantic tokens.
Behaviour is in [the spec](../specs/sidebar.md); the shell around it is in [workspace-layout.md](./workspace-layout.md).
The live canvas ([Notiq workspace & editor wireframe](https://claude.ai/artifact/6baLGa3ZsFDEZq8YZnvbw6), artboards 1, 3, 4b) is an early sketch and is not kept up to date: where it differs, this file
wins.

Conventions: `<Component prop>` is a dsys export; `t('key')` is copy; icons are Font Awesome via `<Icon />`.

## 1. Structure

```tsx
<Sidebar collapsible="offcanvas">                         // 16rem, bg-sidebar, border-r border-sidebar-border
  <SidebarHeader>
    <SidebarMenu><SidebarMenuItem>
      <DropdownMenu>                                       // workspace switcher
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton size="lg">
            <Avatar className="size-6 rounded-md"><AvatarFallback>{initials}</AvatarFallback></Avatar>
            <Text size="sm" weight="semibold" className="truncate">{t('sidebar.workspace', { name })}</Text>
            <Icon icon={faChevronDown} className="size-3" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64">
          <DropdownMenuLabel>{email}</DropdownMenuLabel>
          <DropdownMenuSub>{/* language: DropdownMenuRadioGroup en / vi */}</DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem>{t('sidebar.signOut')}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <SidebarMenuAction aria-label={t('sidebar.newPage')}><Icon icon={faPenToSquare} /></SidebarMenuAction>
    </SidebarMenuItem></SidebarMenu>
    <SidebarMenu>                                          // nav
      <SidebarMenuItem><SidebarMenuButton><Icon icon={faMagnifyingGlass} />{t('sidebar.search')}<Kbd className="ml-auto">⌘K</Kbd></SidebarMenuButton></SidebarMenuItem>
      <SidebarMenuItem><SidebarMenuButton><Icon icon={faHouse} />{t('sidebar.home')}</SidebarMenuButton></SidebarMenuItem>
      <SidebarMenuItem><SidebarMenuButton><Icon icon={faGear} />{t('sidebar.settings')}</SidebarMenuButton></SidebarMenuItem>
    </SidebarMenu>
  </SidebarHeader>
  <SidebarContent>
    {favorites.length > 0 && <SidebarGroup>
      <SidebarGroupLabel>{t('sidebar.favorites')}</SidebarGroupLabel>
      <SidebarGroupContent><SidebarMenu>{/* PageRow, no caret, no nesting */}</SidebarMenu></SidebarGroupContent>
    </SidebarGroup>}
    <SidebarGroup>
      <SidebarGroupLabel>{t('sidebar.private')}</SidebarGroupLabel>
      <SidebarGroupAction aria-label={t('sidebar.addPage')}><Icon icon={faPlus} /></SidebarGroupAction>
      <SidebarGroupContent><SidebarMenu role="tree">{/* PageTree, §2 */}</SidebarMenu></SidebarGroupContent>
    </SidebarGroup>
  </SidebarContent>
  <SidebarFooter>
    <SidebarMenu>
      <SidebarMenuItem><TrashPopover /></SidebarMenuItem>   // §4
      <SidebarMenuItem><SidebarMenuButton><Icon icon={faPlus} />{t('sidebar.newPage')}</SidebarMenuButton></SidebarMenuItem>
    </SidebarMenu>
  </SidebarFooter>
</Sidebar>
```

## 2. Page row and tree

```tsx
<Collapsible asChild open={expanded}>
  <SidebarMenuItem role="treeitem" aria-level={depth + 1} aria-expanded={hasChildren ? expanded : undefined} aria-selected={active}>
    <ContextMenu><ContextMenuTrigger asChild>
      <SidebarMenuButton isActive={active} asChild>
        <Link href={PAGE(id)}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon-xs" aria-label={t(expanded ? 'sidebar.collapse' : 'sidebar.expand', { title })}
                    className={hasChildren ? '' : 'invisible'}>
              <Icon icon={faChevronRight} className="size-3 transition-transform data-[state=open]:rotate-90 motion-reduce:transition-none" />
            </Button>
          </CollapsibleTrigger>
          <PageIcon icon={icon} />                          // faFile default, size-4, text-sidebar-foreground
          <span className="truncate">{title || t('page.title.untitled')}</span>
        </Link>
      </SidebarMenuButton>
    </ContextMenuTrigger><RowMenu as="context" /></ContextMenu>
    <SidebarMenuAction showOnHover aria-label={t('sidebar.rowMenu', { title })}><Icon icon={faEllipsis} /></SidebarMenuAction>   // opens RowMenu (DropdownMenu)
    <SidebarMenuAction showOnHover className="right-7" aria-label={t('sidebar.addChild', { title })}><Icon icon={faPlus} /></SidebarMenuAction>
    <CollapsibleContent>
      <SidebarMenuSub>{children.map(c => <PageRow key={c.id} … />)}</SidebarMenuSub>
      {loadingChildren && <SidebarMenuSkeleton showIcon />}
      {expanded && children.length === 0 && <Text size="xs" variant="muted" className="pl-8 py-1">{t('sidebar.noPagesInside')}</Text>}
    </CollapsibleContent>
  </SidebarMenuItem>
</Collapsible>
```

- Depth ≥ 1 uses `SidebarMenuSub` (its left border shows nesting). Past depth 4 the indent stops growing; the
  breadcrumb tells the user where they are.
- Active row: `isActive` → `bg-sidebar-accent text-sidebar-accent-foreground font-medium` (dsys).
- Loading the tree for the first time: 5× `SidebarMenuSkeleton showIcon`.
- Rename: a `Popover` anchored to the row (`PopoverAnchor`) containing an `Input` (autofocus, select all).

### 2.1 Row menu

Same items in `DropdownMenu` (from "…", `align="start" side="right"`, `w-60`) and `ContextMenu` (right-click /
long-press):

| Item | Component |
|---|---|
| Add to / Remove from favorites | `DropdownMenuItem` + `faStar` |
| Copy link | `DropdownMenuItem` + `DropdownMenuShortcut` ⌘L |
| Duplicate | … ⌘D |
| Rename | … ⌘⇧R |
| Move to… | … ⌘⇧P → `CommandDialog` (§3 layout) listing destinations |
| — | `DropdownMenuSeparator` |
| Move to trash | `DropdownMenuItem variant="destructive"` + `faTrashCan`, shortcut Del |
| — | `DropdownMenuSeparator` + `DropdownMenuLabel` with `Text size="xs" variant="muted"` "Edited by … · date" |

### 2.2 Drag and drop

| State | Visual |
|---|---|
| Lifted row | the row at `opacity-60` with `outline-dashed outline-1 outline-input`; a drag overlay copy at full opacity with `shadow-[var(--overlay-shadow)]` |
| Drop before / after | 2 px bar `bg-primary rounded-full`, starting at the target indent |
| Drop inside | target row `bg-primary/10 ring-1 ring-primary/40` |
| Not allowed | no indicator, cursor `not-allowed` |
| Keyboard lift | same as lifted, plus a `role="status"` sr-only announcement |

## 3. Search (⌘K)

```tsx
<CommandDialog title={t('search.title')} className="sm:max-w-xl">
  <CommandInput placeholder={t('search.placeholder')} />
  <CommandList>
    <CommandEmpty>
      <Empty><EmptyHeader>
        <EmptyTitle>{t('search.noResults', { query })}</EmptyTitle>
        <EmptyDescription>{t('search.noResultsHint')}</EmptyDescription>
      </EmptyHeader><EmptyContent><Button variant="outline" size="sm">{t('search.create', { query })}</Button></EmptyContent></Empty>
    </CommandEmpty>
    <CommandGroup heading={query ? t('search.pages') : t('search.recent')}>
      <CommandItem value={id}>
        <PageIcon icon={icon} />
        <div className="min-w-0"><Text size="sm" className="truncate">{highlight(title)}</Text>
          <Text size="xs" variant="muted" className="truncate">{path} · {t('search.edited', { when })}</Text></div>
        <CommandShortcut>↵</CommandShortcut>
      </CommandItem>
    </CommandGroup>
  </CommandList>
  <div className="flex gap-4 border-t px-3 py-2"><Text size="xs" variant="muted">↑↓ {t('search.move')}</Text> … </div>
</CommandDialog>
```

Match highlight: `<mark className="bg-transparent font-semibold text-foreground">`. Loading: `Spinner` at the right of
`CommandInput`.

## 4. Trash

```tsx
<Popover>
  <PopoverTrigger asChild><SidebarMenuButton><Icon icon={faTrashCan} />{t('sidebar.trash')}</SidebarMenuButton></PopoverTrigger>
  <PopoverContent side="right" align="end" className="w-96 p-2">
    <Input placeholder={t('trash.search')} className="mb-2" />
    <ItemGroup>
      <Item size="sm">
        <ItemContent><ItemTitle>{title}</ItemTitle><ItemDescription>{t('trash.where', { parent, when })}</ItemDescription></ItemContent>
        <ItemActions>
          <Button variant="outline" size="xs">{t('trash.restore')}</Button>
          <Button variant="outline" size="xs" className="text-destructive">{t('trash.delete')}</Button>
        </ItemActions>
      </Item>
    </ItemGroup>
    <Text size="xs" variant="muted" className="border-t px-2 pt-2">{t('trash.retention')}</Text>
  </PopoverContent>
</Popover>
```

- Empty trash: `Empty` with `faTrashCan`, `t('trash.empty')`.
- Delete forever: `AlertDialog` → `AlertDialogTitle` `t('trash.confirmTitle', { title })`, `AlertDialogDescription`,
  `AlertDialogCancel`, `AlertDialogAction variant="destructive"`.
- Moved-to-trash toast: `toast(t('trash.moved', { title }), { action: { label: t('trash.undo'), onClick } })`, 10 s.

## 5. Trashed page banner

```tsx
<Alert variant="destructive" className="rounded-none border-x-0 border-t-0">
  <AlertTitle>{t('trash.banner')}</AlertTitle>
  <div className="ml-auto flex gap-2">
    <Button variant="outline" size="sm">{t('trash.restorePage')}</Button>
    <Button variant="destructive" size="sm">{t('trash.deleteForever')}</Button>
  </div>
</Alert>
```

## 6. Mobile (< 768)

Sidebar renders in dsys's mobile `Sheet` (18rem). Rows use `SidebarMenuButton size="lg"` (48 px) for touch;
`SidebarMenuAction` buttons are hidden and the row menu opens on long-press (`ContextMenu`). Reorder mode (from the
row menu) shows a `faGripVertical` handle at the right of each row.

## 7. Tokens

`bg-sidebar`, `text-sidebar-foreground` (rows), `bg-sidebar-accent` / `text-sidebar-accent-foreground` (hover, active),
`border-sidebar-border`, `text-muted-foreground` (group labels, meta), `bg-primary` (drop line),
`text-destructive` (trash actions). No raw colours.

## 8. Accessibility

- Tree: `role="tree"` / `treeitem`, `aria-level`, `aria-expanded`, `aria-selected`; arrow keys move, `→` / `←`
  expand / collapse, `Enter` opens, `F2` renames, `Shift+F10` opens the row menu.
- Hover-only actions (`showOnHover`) are also visible on keyboard focus (dsys behaviour).
- Drag and drop has a keyboard path and translated live-region announcements.

## 9. Copy keys

`sidebar.{workspace,signOut,newPage,search,home,settings,favorites,private,addPage,expand,collapse,rowMenu,addChild,noPagesInside,trash}`,
`sidebar.menu.{favorite,unfavorite,copyLink,duplicate,rename,moveTo,trash,editedBy}`, `sidebar.dnd.*`,
`search.{title,placeholder,pages,recent,edited,noResults,noResultsHint,create,move,open,newTab,close}`,
`trash.{search,where,restore,delete,retention,empty,confirmTitle,confirmBody,moved,undo,banner,restorePage,deleteForever}`.
