import { mockGraphql } from '~/test/graphql';
import { makeUploadHandlers } from '~/test/upload';

import { clearAssetUrls, resolveImageUrl, toAssetRef } from './assetUrls';

const MINUTE = 60_000;
const resolve = (id: string) => resolveImageUrl(toAssetRef(id));

describe('resolveImageUrl', () => {
  beforeEach(clearAssetUrls);
  afterEach(() => vi.restoreAllMocks());

  it('asks for every image of a page in one request, each id once', async () => {
    const requests = mockGraphql(makeUploadHandlers());

    const urls = await Promise.all(['a', 'b', 'a'].map(resolve));

    expect(urls).toEqual(['https://s3.test/a?signature', 'https://s3.test/b?signature', 'https://s3.test/a?signature']);
    expect(requests.map(({ variables }) => variables)).toEqual([{ ids: ['a', 'b'] }]);
  });

  it('sends at most 100 ids per request', async () => {
    const requests = mockGraphql(makeUploadHandlers());

    await Promise.all(Array.from({ length: 130 }, (_, index) => resolve(`i${index}`)));

    expect(requests.map(({ variables }) => (variables.ids as string[]).length)).toEqual([100, 30]);
  });

  it('keeps a URL until 5 minutes before it expires', async () => {
    const requests = mockGraphql(makeUploadHandlers());
    const start = Date.now();
    const now = vi.spyOn(Date, 'now').mockReturnValue(start);
    await resolve('a');

    now.mockReturnValue(start + 54 * MINUTE);
    await resolve('a');
    expect(requests).toHaveLength(1);

    now.mockReturnValue(start + 56 * MINUTE);
    await resolve('a');
    expect(requests).toHaveLength(2);
  });

  it('gives null for a missing asset', async () => {
    mockGraphql({ assetUrls: () => ({ assetUrls: [] }) });

    expect(await resolve('gone')).toBeNull();
  });

  it('asks again after a failed request', async () => {
    let online = false;
    const handlers = makeUploadHandlers();
    mockGraphql({
      assetUrls: (variables) => {
        if (!online) throw new TypeError('Failed to fetch');
        return handlers.assetUrls(variables);
      },
    });
    await expect(resolve('a')).rejects.toThrow();

    online = true;
    expect(await resolve('a')).toBe('https://s3.test/a?signature');
  });

  it('only lets https links through', async () => {
    expect(await resolveImageUrl('https://example.com/a.png')).toBe('https://example.com/a.png');
    expect(await resolveImageUrl('blob:https://notiq.test/1')).toBeNull();
    expect(await resolveImageUrl('data:image/svg+xml,x')).toBeNull();
  });
});
