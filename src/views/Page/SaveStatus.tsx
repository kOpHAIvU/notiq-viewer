import { faCheck, faCircleExclamation, faCloudArrowUp } from '@fortawesome/free-solid-svg-icons';
import { Button, Icon, Spinner, Text, Tooltip, TooltipContent, TooltipTrigger } from '@vulh/dsys';

import { useTranslation } from '~/hooks/useTranslation';

import type { SaveStatus as SaveStatusValue } from './pageSaver';

interface SaveStatusProps {
  status: SaveStatusValue;
  onRetry: () => void;
}

/** Quiet when fine, clear when not. Announced politely; never takes focus. */
export function SaveStatus({ status, onRetry }: SaveStatusProps) {
  const { t } = useTranslation();

  return (
    <div className="flex shrink-0 items-center justify-end gap-1.5 md:min-w-24">
      <div role="status" aria-live="polite" className="flex items-center gap-1.5">
        {status === 'saved' && (
          <>
            <Icon icon={faCheck} size="sm" className="text-muted-foreground" />
            <Text size="xs" variant="muted">
              {t('page.save.saved')}
            </Text>
          </>
        )}
        {status === 'saving' && (
          <>
            <Spinner size="sm" label="" className="text-muted-foreground" />
            <Text size="xs" variant="muted">
              {t('page.save.saving')}
            </Text>
          </>
        )}
        {status === 'offline' && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex items-center gap-1.5">
                <Icon icon={faCloudArrowUp} size="sm" className="text-warning" />
                {/* text-warning is too light for body text (dsys tokens.css). */}
                <Text size="xs" className="max-md:sr-only">
                  {t('page.save.offline')}
                </Text>
              </span>
            </TooltipTrigger>
            <TooltipContent className="md:hidden">{t('page.save.offline')}</TooltipContent>
          </Tooltip>
        )}
        {status === 'error' && (
          <>
            <Icon icon={faCircleExclamation} size="sm" className="text-destructive" />
            <Text size="xs" variant="destructive" className="max-sm:sr-only">
              {t('page.save.error')}
            </Text>
          </>
        )}
      </div>
      {status === 'error' && (
        <Button variant="link" size="xs" className="text-destructive max-md:min-h-11" onClick={onRetry}>
          {t('page.save.retry')}
        </Button>
      )}
    </div>
  );
}
