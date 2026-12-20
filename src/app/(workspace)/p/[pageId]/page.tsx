import PageView from '~/views/Page';

/**
 * Page ids are only known at runtime. The server build renders any id on demand; a static export needs one file to
 * exist, so it writes `/p/_/`, which the host serves for every `/p/*` URL (see README). PageView reads the id from the
 * address bar, not from `params`, for that reason.
 */
export function generateStaticParams() {
  return process.env.STATIC_EXPORT === 'true' ? [{ pageId: '_' }] : [];
}

export default function PageRoute() {
  return <PageView />;
}
