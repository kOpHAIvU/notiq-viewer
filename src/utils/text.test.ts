import { normalizeText, toTitle } from './text';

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
