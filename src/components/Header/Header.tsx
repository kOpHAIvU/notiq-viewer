'use client';

import { faArrowRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import {
  Avatar,
  AvatarFallback,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Icon,
} from '@vulh/dsys';
import Image from 'next/image';
import Link from 'next/link';

import { LanguageSelect } from '~/components/LanguageSelect';
import { IMAGES } from '~/constants/images';
import { ROUTERS } from '~/constants/routers';
import { useGetCurrentUser } from '~/hooks/useGetCurrentUser';
import { useSignOut } from '~/hooks/useSignOut';
import { useTranslation } from '~/hooks/useTranslation';
import { getInitials } from '~/utils/initials';

export default function Header() {
  const { t } = useTranslation();
  const profile = useGetCurrentUser();
  const signOut = useSignOut();

  return (
    <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href={ROUTERS.HOME} className="flex shrink-0 items-center gap-2 rounded-md">
          <Image src={IMAGES.logo} alt="" width={28} height={28} unoptimized />
          <span className="text-base font-semibold tracking-tight">{t('app.brand')}</span>
        </Link>

        <div className="flex items-center gap-2">
          <LanguageSelect />

          {profile?.id ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  aria-label={t('accessibility.accountMenu')}
                >
                  <Avatar className="size-8">
                    <AvatarFallback>{getInitials(profile.fullName || profile.email)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="truncate">{profile.fullName || profile.email}</span>
                  {profile.fullName && (
                    <span className="truncate text-xs font-normal text-muted-foreground">{profile.email}</span>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={signOut}>
                  <Icon icon={faArrowRightFromBracket} />
                  {t('header.logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" className="hidden sm:inline-flex" asChild>
                <Link href={ROUTERS.SIGN_IN}>{t('common.signIn')}</Link>
              </Button>
              <Button className="hidden sm:inline-flex" asChild>
                <Link href={ROUTERS.SIGN_UP}>{t('common.signUp')}</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
