import type { ComponentProps as BlockNoteProps, Components } from '@blocknote/react';
import {
  Button,
  cn,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@vulh/dsys';
import { createContext, use, useState } from 'react';

type MenuProps = BlockNoteProps['Generic']['Menu'];
type TableProps = BlockNoteProps['TableHandle'];

interface MenuState {
  open: boolean;
  setOpen: (open: boolean) => void;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

const MenuContext = createContext<MenuState>({ open: false, setOpen: () => undefined });

function RootMenu({ children, position, onOpenChange }: MenuProps['Root']) {
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  const side = position?.split('-')[0] as MenuState['side'];

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <MenuContext value={{ open, setOpen, side }}>{children}</MenuContext>
    </DropdownMenu>
  );
}

function Menu(props: MenuProps['Root']) {
  if (!props.sub) return <RootMenu {...props} />;
  return <DropdownMenuSub onOpenChange={props.onOpenChange}>{props.children}</DropdownMenuSub>;
}

function MenuTrigger({ children, sub }: MenuProps['Trigger']) {
  const { open, setOpen } = use(MenuContext);
  if (sub) return <DropdownMenuSubTrigger>{children}</DropdownMenuSubTrigger>;
  return (
    // Radix opens on pointer down, which would stop a table handle from being dragged. Open on click instead.
    <DropdownMenuTrigger asChild onPointerDown={(event) => event.preventDefault()} onClick={() => setOpen(!open)}>
      {children}
    </DropdownMenuTrigger>
  );
}

function MenuDropdown({ children, className, sub }: MenuProps['Dropdown']) {
  const { side } = use(MenuContext);
  if (sub) return <DropdownMenuSubContent className={className}>{children}</DropdownMenuSubContent>;
  return (
    <DropdownMenuContent side={side} align="start" className={className}>
      {children}
    </DropdownMenuContent>
  );
}

function MenuItem({ children, className, icon, checked, disabled, subTrigger, onClick }: MenuProps['Item']) {
  // The surrounding sub trigger is the item.
  if (subTrigger) {
    return (
      <>
        {icon}
        {children}
      </>
    );
  }
  if (checked !== undefined) {
    return (
      <DropdownMenuCheckboxItem className={className} checked={checked} disabled={disabled} onSelect={onClick}>
        {children}
      </DropdownMenuCheckboxItem>
    );
  }
  return (
    <DropdownMenuItem className={className} disabled={disabled} onSelect={onClick}>
      {icon}
      {children}
    </DropdownMenuItem>
  );
}

function MenuButton({ children, icon, label, className, ...props }: MenuProps['Button']) {
  return (
    <Button variant="ghost" size="icon-xs" aria-label={label} className={className} {...props}>
      {icon}
      {children}
    </Button>
  );
}

function TableHandle({ children, className, label, ...props }: TableProps['Root']) {
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      className={cn('h-4 w-5 cursor-grab border border-border bg-background text-muted-foreground', className)}
      {...props}
    >
      {children}
    </Button>
  );
}

function ExtendButton({ children, className, ...props }: TableProps['ExtendButton']) {
  return (
    // A mouse shortcut: the handle's menu adds rows and columns too.
    <Button
      variant="ghost"
      size="icon-xs"
      aria-hidden
      tabIndex={-1}
      className={cn('size-full rounded-sm bg-muted', className)}
      {...props}
    >
      {children}
    </Button>
  );
}

/** A slot of a BlockNote feature the editor turns off or replaces (see Editor.tsx). */
function Unused(): never {
  throw new Error('This BlockNote component has no dsys version. Add one in dsysComponents.tsx.');
}

const TOOLBAR = { Root: Unused, Button: Unused, Select: Unused };

/**
 * dsys versions of the parts BlockNote's table handles are made of. The slash menu, toolbars, side menu and image panel
 * are whole components of ours, so BlockNote never asks for their parts.
 *
 * Not `@blocknote/shadcn`: it passes Base UI props (`render`, `container`) to the components it's given, and dsys is
 * built on Radix.
 */
export const dsysComponents: Components = {
  TableHandle: { Root: TableHandle, ExtendButton },
  Generic: {
    Menu: {
      Root: Menu,
      Trigger: MenuTrigger,
      Dropdown: MenuDropdown,
      Item: MenuItem,
      Button: MenuButton,
      Divider: DropdownMenuSeparator,
      Label: DropdownMenuLabel,
    },
    Badge: { Root: Unused, Group: Unused },
    Form: { Root: Unused, TextInput: Unused },
    Popover: { Root: Unused, Content: Unused, Trigger: Unused },
    Toolbar: TOOLBAR,
  },
  FormattingToolbar: TOOLBAR,
  LinkToolbar: TOOLBAR,
  SideMenu: { Root: Unused, Button: Unused },
  SuggestionMenu: { Root: Unused, EmptyItem: Unused, Item: Unused, Label: Unused, Loader: Unused },
  FilePanel: { Root: Unused, Button: Unused, FileInput: Unused, TabPanel: Unused, TextInput: Unused },
  Comments: { Card: Unused, CardSection: Unused, ExpandSectionsPrompt: Unused, Editor: Unused, Comment: Unused },
  Versioning: { Sidebar: Unused, Header: Unused, Name: Unused, Snapshot: Unused, Loader: Unused },
  AttributionTooltip: { Root: Unused },
};
