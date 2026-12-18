import { getInitials } from './initials';

describe('getInitials', () => {
  it('takes the first letter of the first two words', () => {
    expect(getInitials('alice nguyen thi')).toBe('AN');
  });

  it('takes one letter from an email', () => {
    expect(getInitials('bob@example.com')).toBe('B');
  });

  it('returns a placeholder when there is nothing to show', () => {
    expect(getInitials('  ')).toBe('?');
    expect(getInitials(null)).toBe('?');
  });
});
