import { GraphqlFailure, makePage, mockGraphql } from '~/test/graphql';

import { setLastPageId } from './lastPage';
import { getStartPageId } from './startPage';

const ROOT_PAGES = [
  { __typename: 'Page', id: 'first', position: 'a0' },
  { __typename: 'Page', id: 'second', position: 'a1' },
];
const childPages = () => ({ pages: ROOT_PAGES });

describe('getStartPageId', () => {
  beforeEach(() => localStorage.clear());

  it('is the last opened page when it still exists', async () => {
    setLastPageId('p1');
    mockGraphql({ page: () => ({ page: makePage() }), childPages });

    expect(await getStartPageId()).toBe('p1');
  });

  it.each([
    ['deleted', () => ({ page: null })],
    [
      "someone else's",
      () => {
        throw new GraphqlFailure(201);
      },
    ],
    ['in Trash', () => ({ page: makePage({ trashedAt: '2026-12-20T10:00:00Z' }) })],
  ])('is the first root page when the last one is %s', async (_, page) => {
    setLastPageId('p1');
    mockGraphql({ page, childPages });

    expect(await getStartPageId()).toBe('first');
  });

  it('is null without any pages', async () => {
    mockGraphql({ childPages: () => ({ pages: [] }) });

    expect(await getStartPageId()).toBeNull();
  });

  it('rejects when the server fails, rather than claiming there are no pages', async () => {
    setLastPageId('p1');
    mockGraphql({});

    await expect(getStartPageId()).rejects.toThrow();
  });
});
