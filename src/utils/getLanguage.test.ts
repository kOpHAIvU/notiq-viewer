import { LANGUAGES } from '~/constants/language';

import { getLanguage, setStoredLanguage } from './getLanguage';

describe('getLanguage', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('prefers the stored language over the browser language', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-US');
    setStoredLanguage(LANGUAGES.VI);
    expect(getLanguage()).toBe(LANGUAGES.VI);
  });

  it('uses a supported browser language when nothing is stored', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('vi-VN');
    expect(getLanguage()).toBe(LANGUAGES.VI);
  });

  it('ignores an unsupported stored value', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-US');
    localStorage.setItem('app_language', 'xx');
    expect(getLanguage()).toBe(LANGUAGES.EN);
  });

  it('falls back to English for an unsupported browser language', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('fr-FR');
    expect(getLanguage()).toBe(LANGUAGES.EN);
  });
});
