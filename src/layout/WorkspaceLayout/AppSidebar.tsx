import { faArrowRightFromBracket, faChevronDown, faGlobe, faPlus } from '@fortawesome/free-solid-svg-icons';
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
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  Spinner,
  useSidebar,
} from '@vulh/dsys';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useTranslation as useI18next } from 'react-i18next';

import { LANGUAGE_TEXT, LANGUAGES } from '~/constants/language';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { useSignOut } from '~/hooks/useSignOut';
import { useTranslation } from '~/hooks/useTranslation';
import { changeLanguage } from '~/localization';
import { getInitials } from '~/utils/initials';

interface AppSidebarProps {
  onCreatePage: () => void;
  creating: boolean;
}

/** Account menu and New page. The page tree, search, favorites and trash come with docs/specs/sidebar.md. */
export function AppSidebar({ onCreatePage, creating }: AppSidebarProps) {
  const { t } = useTranslation();
  const { i18n } = useI18next();
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const profile = useGetCurrentUser();
  const signOut = useSignOut();
  const name = profile?.fullName || profile?.email;

  // On a phone the sidebar covers the page, so get it out of the way once there's a new page to see.
  useEffect(() => setOpenMobile(false), [pathname, setOpenMobile]);

  return (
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
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton className="max-md:h-11" onClick={onCreatePage} disabled={creating}>
                  {creating ? <Spinner label="" /> : <Icon icon={faPlus} />}
                  <span>{t('sidebar.newPage')}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail label={t('page.header.toggleSidebar')} />
    </Sidebar>
  );
}
