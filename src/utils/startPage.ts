import { getChildPages, getPage } from '~/services/graphServices/page';

import { getLastPageId } from './lastPage';

/** The page `/` opens: the last opened one if it's still there, else the first root page, else null (no pages). */
export async function getStartPageId(): Promise<string | null> {
  const lastPageId = getLastPageId();
  if (lastPageId) {
    const lastPage = await getPage(lastPageId);
    if (lastPage && !lastPage.trashedAt) return lastPageId;
  }
  const rootPages = await getChildPages(null);
  return rootPages[0]?.id ?? null;
}
