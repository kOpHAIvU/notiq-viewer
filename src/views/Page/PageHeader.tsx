import { faStar as faStarOutline } from '@fortawesome/free-regular-svg-icons';
import { faStar } from '@fortawesome/free-solid-svg-icons';
import { Button, Icon, Toggle, Tooltip, TooltipContent, TooltipTrigger, useSidebar } from '@vulh/dsys';

import { useTranslation } from '~/hooks/useTranslation';
import type { Page, PageChanges } from '~/interfaces/page.interface';

import { PageBreadcrumb } from './PageBreadcrumb';
import { PageMenu } from './PageMenu';
import type { SaveStatus as SaveStatusValue } from './pageSaver';
import { SaveStatus } from './SaveStatus';

interface PageHeaderProps {
  page: Page;
  saveStatus: SaveStatusValue;
  /** In Trash: only Copy link works. */
  readOnly: boolean;
  onChange: (changes: PageChanges) => void;
  onRetrySave: () => void;
  onCopyLink: () => void;
  onDuplicate: () => void;
  onMove: () => void;
  onTrash: () => void;
}

/** What a page puts in the workspace header. */
export function PageHeader({ page, saveStatus, readOnly, onChange, onRetrySave, ...menuActions }: PageHeaderProps) {
  const { t } = useTranslation();
  const { isMobile } = useSidebar();

  return (
    <>
      <PageBreadcrumb ancestors={page.ancestors} title={page.title} />
      <SaveStatus status={saveStatus} onRetry={onRetrySave} />
      <Tooltip>
        <TooltipTrigger asChild>
          {/* A disabled button gets no pointer or focus events; the wrapper shows the tooltip for it. */}
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
          <span tabIndex={0} className="rounded-md max-sm:hidden">
            <Button variant="outline" size="sm" disabled>
              {t('page.header.share')}
            </Button>
          </span>
        </TooltipTrigger>
        <TooltipContent>{t('page.header.shareSoon')}</TooltipContent>
      </Tooltip>
      <Toggle
        size={isMobile ? 'lg' : 'sm'}
        className="max-md:min-h-11 data-[state=on]:bg-transparent"
        pressed={page.isFavorite}
        disabled={readOnly}
        aria-label={t('page.header.favorite')}
        onPressedChange={(isFavorite) => onChange({ isFavorite })}
      >
        <Icon
          icon={page.isFavorite ? faStar : faStarOutline}
          className={page.isFavorite ? 'text-warning' : 'text-muted-foreground'}
        />
      </Toggle>
      <PageMenu
        fullWidth={page.fullWidth}
        updatedAt={page.updatedAt}
        readOnly={readOnly}
        onFullWidthChange={(fullWidth) => onChange({ fullWidth })}
        {...menuActions}
      />
    </>
  );
}
