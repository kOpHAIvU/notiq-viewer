import { faEllipsis } from '@fortawesome/free-solid-svg-icons';
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Icon,
  useSidebar,
} from '@vulh/dsys';
import { useTranslation as useI18next } from 'react-i18next';

import { PAGE_SHORTCUTS } from '~/constants/pageShortcuts';
import { getShortcutLabel } from '~/hooks/useShortcut';
import { useTranslation } from '~/hooks/useTranslation';

interface PageMenuProps {
  fullWidth: boolean;
  updatedAt: string;
  readOnly: boolean;
  onFullWidthChange: (fullWidth: boolean) => void;
  onCopyLink: () => void;
  onDuplicate: () => void;
  onMove: () => void;
  onTrash: () => void;
}

export function PageMenu({
  fullWidth,
  updatedAt,
  readOnly,
  onFullWidthChange,
  onCopyLink,
  onDuplicate,
  onMove,
  onTrash,
}: PageMenuProps) {
  const { t } = useTranslation();
  const { i18n } = useI18next();
  const { isMobile } = useSidebar();
  const when = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(updatedAt),
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={isMobile ? 'icon-lg' : 'icon-sm'}
          className="max-md:min-h-11"
          aria-label={t('page.header.menu')}
        >
          <Icon icon={faEllipsis} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 max-md:**:[[role^=menuitem]]:min-h-11">
        <DropdownMenuItem disabled className="sm:hidden">
          {t('page.header.share')}
          <DropdownMenuShortcut>{t('page.header.shareSoon')}</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onCopyLink}>
          {t('page.menu.copyLink')}
          <DropdownMenuShortcut>{getShortcutLabel(PAGE_SHORTCUTS.copyLink)}</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled={readOnly} onSelect={onDuplicate}>
          {t('page.menu.duplicate')}
          <DropdownMenuShortcut>{getShortcutLabel(PAGE_SHORTCUTS.duplicate)}</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled={readOnly} onSelect={onMove}>
          {t('page.menu.moveTo')}
          <DropdownMenuShortcut>{getShortcutLabel(PAGE_SHORTCUTS.moveTo)}</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuCheckboxItem disabled={readOnly} checked={fullWidth} onCheckedChange={onFullWidthChange}>
          {t('page.menu.fullWidth')}
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" disabled={readOnly} onSelect={onTrash}>
          {t('page.menu.trash')}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="pb-2 font-normal">{t('page.menu.lastEdited', { when })}</DropdownMenuLabel>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
