import { useQuery } from '@apollo/client';
import { faFile } from '@fortawesome/free-solid-svg-icons';
import { cn, Icon } from '@vulh/dsys';
import Image from 'next/image';
import { useState } from 'react';

import { PAGE_ICON_BY_NAME } from '~/constants/pageIcons';
import { GET_ASSET_URLS } from '~/graphql/queries/asset';
import type { PageIconValue } from '~/interfaces/page.interface';

interface PageIconProps {
  /** A page without an icon shows a plain file. */
  icon: PageIconValue | null;
  className?: string;
}

function UploadedIcon({ assetId, className }: { assetId: string; className?: string }) {
  // Signed URLs expire after an hour, so don't trust a cached one.
  const { data } = useQuery<{ assetUrls: { id: string; url: string }[] }>(GET_ASSET_URLS, {
    variables: { ids: [assetId] },
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
  });
  const [failedUrl, setFailedUrl] = useState<string>();
  const url = data?.assetUrls[0]?.url;

  if (!url || url === failedUrl) return <Icon icon={faFile} className={className} />;
  return (
    <Image
      src={url}
      alt=""
      width={72}
      height={72}
      unoptimized
      className={cn('size-4 shrink-0 rounded-sm object-cover', className)}
      onError={() => setFailedUrl(url)}
    />
  );
}

/** Decorative: the page title next to it is the name. */
export function PageIcon({ icon, className }: PageIconProps) {
  if (icon?.type === 'ASSET') return <UploadedIcon assetId={icon.value} className={className} />;
  return <Icon icon={PAGE_ICON_BY_NAME.get(icon?.value ?? '') ?? faFile} className={className} />;
}
