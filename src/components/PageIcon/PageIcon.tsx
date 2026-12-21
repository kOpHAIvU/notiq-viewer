import { faFile } from '@fortawesome/free-solid-svg-icons';
import { cn, Icon } from '@vulh/dsys';
import Image from 'next/image';

import { PAGE_ICON_BY_NAME } from '~/constants/pageIcons';
import { useImageUrl } from '~/hooks/useImageUrl';
import type { PageIconValue } from '~/interfaces/page.interface';
import { toAssetRef } from '~/services/assetUrls';

interface PageIconProps {
  /** A page without an icon shows a plain file. */
  icon: PageIconValue | null;
  className?: string;
}

function UploadedIcon({ assetId, className }: { assetId: string; className?: string }) {
  const { src, markBroken } = useImageUrl(toAssetRef(assetId));

  if (!src) return <Icon icon={faFile} className={className} />;
  return (
    <Image
      src={src}
      alt=""
      width={72}
      height={72}
      unoptimized
      className={cn('size-4 shrink-0 rounded-sm object-cover', className)}
      onError={markBroken}
    />
  );
}

/** Decorative: the page title next to it is the name. */
export function PageIcon({ icon, className }: PageIconProps) {
  if (icon?.type === 'ASSET') return <UploadedIcon assetId={icon.value} className={className} />;
  return <Icon icon={PAGE_ICON_BY_NAME.get(icon?.value ?? '') ?? faFile} className={className} />;
}
