import {
  faArrowRightFromBracket,
  faChevronDown,
  faGear,
  faGlobe,
  faHouse,
  faMagnifyingGlass,
  faPenToSquare,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';
import {
  Avatar,
  AvatarFallback,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Icon,
  Kbd,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@vulh/dsys';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTranslation as useI18next } from 'react-i18next';

import { MovePageDialog } from '~/components/MovePageDialog';
import { FavoritePages, PageTree, SidebarPagesContext } from '~/components/PageTree';
import { SearchDialog } from '~/components/SearchDialog';
import { TrashPopover } from '~/components/TrashPopover';
import { LANGUAGE_TEXT, LANGUAGES } from '~/constants/language';
import { getPageIdFromPath, ROUTERS } from '~/constants/routers';
import { useCreatePage } from '~/hooks/useCreatePage';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { usePageActions } from '~/hooks/usePageActions';
import { getShortcutLabel, useShortcut } from '~/hooks/useShortcut';
import { useSignOut } from '~/hooks/useSignOut';
import { useTranslation } from '~/hooks/useTranslation';
import type { PageRow } from '~/interfaces/page.interface';
import { changeLanguage } from '~/localization';
import { getInitials } from '~/utils/initials';

/** Where everything about pages starts: account menu, search, favorites, the page tree and Trash. */
export function AppSidebar() {
  const { t } = useTranslation();
  const { i18n } = useI18next();
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const profile = useGetCurrentUser();
  const signOut = useSignOut();
  const { create } = useCreatePage();
  const actions = usePageActions();
  const [searchOpen, setSearchOpen] = useState(false);
  const [movingPage, setMovingPage] = useState<PageRow>();
  const [moveOpen, setMoveOpen] = useState(false);
  const [reordering, setReordering] = useState(false);
  const name = profile?.fullName || profile?.email;
  const buttonSize = isMobile ? 'lg' : 'default';

  // On a phone the sidebar covers the page, so get it out of the way once there's a new page to see.
  useEffect(() => setOpenMobile(false), [pathname, setOpenMobile]);

  const openSearch = () => {
    setOpenMobile(false);
    setSearchOpen(true);
  };
  const addPage = () => {
    void create();
  };

  useShortcut({ code: 'KeyK' }, openSearch);
  useShortcut({ code: 'KeyP' }, openSearch);
  useShortcut({ code: 'KeyN', alt: true }, addPage);

  const pages = {
    activeId: getPageIdFromPath(pathname),
    actions,
    onAddChild: (parentId: string) => {
      void create({ parentId });
    },
    onMove: (page: PageRow) => {
      setMovingPage(page);
      setMoveOpen(true);
    },
    reordering: isMobile && reordering,
    onReorderingChange: setReordering,
  };

  return (
    <SidebarPagesContext value={pages}>
      <Sidebar mobileTitle={t('sidebar.title')} mobileDescription={t('sidebar.description')}>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton size="lg">
                    <Avatar className="size-6 rounded-md">
                      <AvatarFallback className="rounded-md text-xs">{name ? getInitials(name) : null}</AvatarFallback>
                    </Avatar>
                    <span className="truncate font-semibold">
                      {name ? t('sidebar.workspace', { name }) : t('sidebar.defaultName')}
                    </span>
                    <Icon icon={faChevronDown} className="ml-auto size-3!" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64">
                  {profile && <DropdownMenuLabel className="truncate">{profile.email}</DropdownMenuLabel>}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Icon icon={faGlobe} />
                      {t('accessibility.language')}
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuRadioGroup
                        value={i18n.language}
                        onValueChange={(value) => {
                          void changeLanguage(value as LANGUAGES);
                        }}
                      >
                        {Object.values(LANGUAGES).map((language) => (
                          <DropdownMenuRadioItem key={language} value={language}>
                            {LANGUAGE_TEXT[language]}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={signOut}>
                    <Icon icon={faArrowRightFromBracket} />
                    {t('sidebar.signOut')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <SidebarMenuAction aria-label={t('sidebar.newPage')} className="top-3.5!" onClick={addPage}>
                <Icon icon={faPenToSquare} />
              </SidebarMenuAction>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size={buttonSize} onClick={openSearch}>
                <Icon icon={faMagnifyingGlass} />
                <span>{t('sidebar.search')}</span>
                <Kbd className="ml-auto max-md:hidden">{getShortcutLabel({ code: 'KeyK' })}</Kbd>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton size={buttonSize} isActive={pathname === ROUTERS.HOME} asChild>
                <Link href={ROUTERS.HOME}>
                  <Icon icon={faHouse} />
                  <span>{t('sidebar.home')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              {/* There's no settings screen yet. */}
              <SidebarMenuButton size={buttonSize} disabled>
                <Icon icon={faGear} />
                <span>{t('sidebar.settings')}</span>
                <span className="ml-auto text-xs">{t('sidebar.comingSoon')}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <FavoritePages />
          <PageTree onAddPage={addPage} />
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <TrashPopover />
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton size={buttonSize} onClick={addPage}>
                <Icon icon={faPlus} />
                <span>{t('sidebar.newPage')}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail label={t('page.header.toggleSidebar')} />
      </Sidebar>
      {/* Outside the sidebar: on a phone it unmounts when it closes. */}
      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onCreate={(title) => {
          void create({ title });
        }}
      />
      {movingPage && <MovePageDialog page={movingPage} open={moveOpen} onOpenChange={setMoveOpen} />}
    </SidebarPagesContext>
  );
}
