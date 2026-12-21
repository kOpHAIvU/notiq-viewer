import { collapseAncestors } from './breadcrumb';

describe('collapseAncestors', () => {
  it('shows up to 3 ancestors', () => {
    expect(collapseAncestors(['a', 'b', 'c'])).toEqual({ first: ['a', 'b', 'c'], hidden: [], last: [] });
  });

  it('past 3, hides everything between the first and the last two', () => {
    expect(collapseAncestors(['a', 'b', 'c', 'd', 'e'])).toEqual({
      first: ['a'],
      hidden: ['b', 'c'],
      last: ['d', 'e'],
    });
  });
});
