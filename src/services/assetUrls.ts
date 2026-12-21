import { GET_ASSET_URLS } from '~/graphql/queries/asset';
import { client } from '~/services/apollo/client';

/** How documents refer to an uploaded image. S3 URLs expire and carry a signature, so they are never stored. */
const ASSET_SCHEME = 'notiq-asset://';

/** The backend's limit per request. */
const MAX_IDS = 100;

/** Signed URLs last an hour. Stop handing one out while it still has time to load. */
const EXPIRY_MARGIN = 5 * 60 * 1000;

interface AssetUrl {
  id: string;
  url: string;
  expiresAt: string;
}

interface Entry {
  url: Promise<string | null>;
  staleAt: number;
}

interface Waiter {
  id: string;
  resolve: (asset: AssetUrl | null) => void;
  reject: (error: unknown) => void;
}

const entries = new Map<string, Entry>();
let queue: Waiter[] = [];

async function load(waiters: Waiter[]) {
  try {
    const { data } = await client.query<{ assetUrls: AssetUrl[] }>({
      query: GET_ASSET_URLS,
      variables: { ids: waiters.map(({ id }) => id) },
      errorPolicy: 'none',
      fetchPolicy: 'no-cache',
    });
    const assets = new Map(data.assetUrls.map((asset) => [asset.id, asset]));
    waiters.forEach(({ id, resolve }) => resolve(assets.get(id) ?? null));
  } catch (error) {
    waiters.forEach(({ reject }) => reject(error));
  }
}

function flush() {
  const waiters = queue;
  queue = [];
  for (let start = 0; start < waiters.length; start += MAX_IDS) void load(waiters.slice(start, start + MAX_IDS));
}

/** Everything asked for in the same tick goes out as one request. */
function request(id: string) {
  return new Promise<AssetUrl | null>((resolve, reject) => {
    if (queue.length === 0) setTimeout(flush);
    queue.push({ id, resolve, reject });
  });
}

/** A URL that shows the asset, or null if it doesn't exist or isn't the user's. Rejects if the request fails. */
function getAssetUrl(id: string): Promise<string | null> {
  const cached = entries.get(id);
  if (cached && Date.now() < cached.staleAt) return cached.url;

  const asset = request(id);
  // Never stale while waiting, so others share the request.
  const entry: Entry = { url: asset.then((found) => found?.url ?? null), staleAt: Infinity };
  const forget = () => {
    if (entries.get(id) === entry) entries.delete(id);
  };
  asset.then((found) => {
    if (found) entry.staleAt = Date.parse(found.expiresAt) - EXPIRY_MARGIN;
    else forget();
  }, forget);
  entries.set(id, entry);
  return entry.url;
}

export const toAssetRef = (id: string) => `${ASSET_SCHEME}${id}`;

export const isAssetRef = (url: string) => url.startsWith(ASSET_SCHEME);

/**
 * Turns an image URL from a document into one an `<img>` can load. Null for an asset that's gone, and for anything
 * other than an asset or an `https://` link.
 */
export async function resolveImageUrl(url: string): Promise<string | null> {
  if (isAssetRef(url)) return getAssetUrl(url.slice(ASSET_SCHEME.length));
  return url.startsWith('https://') ? url : null;
}

/** After signing out or deleting a page forever: its URLs would keep working until they expire. */
export function clearAssetUrls() {
  entries.clear();
}
