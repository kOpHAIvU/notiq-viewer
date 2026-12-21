import { getNextPath, getSignInPath } from './nextPath';

describe('getNextPath', () => {
  it('returns the path the sign-in URL was made for', () => {
    const { search } = new URL(getSignInPath('/p/1?a=b#block-2'), window.location.origin);
    expect(getNextPath(search)).toBe('/p/1?a=b#block-2');
  });

  it.each([
    ['nothing', ''],
    ['another site', '?next=https://evil.example'],
    ['a protocol-relative URL', '?next=//evil.example'],
    ['a backslash browsers read as a slash', '?next=/\\evil.example'],
    ['a tab browsers drop', '?next=/%09/evil.example'],
    ['dots that normalise to //', '?next=/..//evil.example'],
    ['a script', '?next=javascript:alert(1)'],
  ])('goes home for %s', (_, search) => {
    expect(getNextPath(search)).toBe('/');
  });
});
