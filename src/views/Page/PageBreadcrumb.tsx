import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@vulh/dsys';
import Link from 'next/link';

import { ROUTERS } from '~/constants/routers';
import { useTranslation } from '~/hooks/useTranslation';
import type { PageRef } from '~/interfaces/page.interface';
import { collapseAncestors } from '~/utils/breadcrumb';

// Below 640 px there's only room for the current page.
const WIDE_ONLY = 'max-sm:hidden';

function AncestorLink({ ancestor }: { ancestor: PageRef }) {
  const { t } = useTranslation();
  const title = ancestor.title || t('page.title.untitled');

  return (
    <>
      <BreadcrumbItem className={`min-w-0 ${WIDE_ONLY}`}>
        <Tooltip>
          <TooltipTrigger asChild>
            <BreadcrumbLink className="max-w-40 truncate" asChild>
              <Link href={ROUTERS.PAGE(ancestor.id)}>{title}</Link>
            </BreadcrumbLink>
          </TooltipTrigger>
          <TooltipContent>{title}</TooltipContent>
        </Tooltip>
      </BreadcrumbItem>
      <BreadcrumbSeparator className={WIDE_ONLY} />
    </>
  );
}

function HiddenAncestors({ ancestors }: { ancestors: PageRef[] }) {
  const { t } = useTranslation();

  return (
    <>
      <BreadcrumbItem className={WIDE_ONLY}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-xs">
              <BreadcrumbEllipsis className="size-4" label={t('page.header.hiddenPages')} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-w-64">
            {ancestors.map(({ id, title }) => (
              <DropdownMenuItem key={id} asChild>
                <Link href={ROUTERS.PAGE(id)}>
                  <span className="truncate">{title || t('page.title.untitled')}</span>
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </BreadcrumbItem>
      <BreadcrumbSeparator className={WIDE_ONLY} />
    </>
  );
}

interface PageBreadcrumbProps {
  /** Root first. */
  ancestors: PageRef[];
  title: string;
}

export function PageBreadcrumb({ ancestors, title }: PageBreadcrumbProps) {
  const { t } = useTranslation();
  const { first, hidden, last } = collapseAncestors(ancestors);
  const currentTitle = title || t('page.title.untitled');

  return (
    <Breadcrumb aria-label={t('page.header.breadcrumb')} className="min-w-0 flex-1">
      <BreadcrumbList className="flex-nowrap sm:gap-1.5">
        {first.map((ancestor) => (
          <AncestorLink key={ancestor.id} ancestor={ancestor} />
        ))}
        {hidden.length > 0 && <HiddenAncestors ancestors={hidden} />}
        {last.map((ancestor) => (
          <AncestorLink key={ancestor.id} ancestor={ancestor} />
        ))}
        <BreadcrumbItem className="min-w-0">
          <Tooltip>
            <TooltipTrigger asChild>
              <BreadcrumbPage className="max-w-40 truncate">{currentTitle}</BreadcrumbPage>
            </TooltipTrigger>
            <TooltipContent>{currentTitle}</TooltipContent>
          </Tooltip>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
