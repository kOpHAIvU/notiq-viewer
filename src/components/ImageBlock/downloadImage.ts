import { isAssetRef, resolveImageUrl } from '~/services/assetUrls';

/** Saves an uploaded image under its original name. An embedded link opens in a new tab: its site may not allow more. */
export async function downloadImage(url: string, name: string) {
  if (!isAssetRef(url)) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }

  const src = await resolveImageUrl(url);
  if (!src) throw new Error('Image unavailable');
  // `download` on a link is ignored for another origin, so fetch the bytes. Not from the cache: the copy the <img>
  // left there has no CORS headers.
  const response = await fetch(src, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Download failed with status ${response.status}`);

  const objectUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl));
}
