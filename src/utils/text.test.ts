import { findMatch, normalizeText, toTitle } from './text';

describe('toTitle', () => {
  it('flattens lines and cuts at 200 characters', () => {
    expect(toTitle('One\r\ntwo\n\nthree')).toBe('One two three');
    expect(toTitle('x'.repeat(250))).toHaveLength(200);
  });
});

describe('normalizeText', () => {
  it('ignores case and Vietnamese diacritics', () => {
    expect(normalizeText('Biểu Đồ')).toBe('bieu do');
  });
});

describe('findMatch', () => {
  const matched = (text: string, query: string) => {
    const match = findMatch(text, query);
    return match && text.slice(...match);
  };

  it('finds the original text whatever the case and accents', () => {
    expect(matched('Trang Tiêu đề chính', 'tieu de')).toBe('Tiêu đề');
    expect(matched('Tiêu đề'.normalize('NFD'), 'TIEU')).toBe('Tiêu'.normalize('NFD'));
  });

  it('is null without a match or a query', () => {
    expect(findMatch('Roadmap', 'plan')).toBeNull();
    expect(findMatch('Roadmap', ' ')).toBeNull();
  });
});
