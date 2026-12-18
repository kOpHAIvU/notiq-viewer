import { getLanguage, getLanguageFromUrl, getPathnameWithoutLanguage, setStoredLanguage } from './getLanguage';
import { LANGUAGES } from '../constants/language';

const setPath = (path: string) => window.history.replaceState({}, '', path);

describe('getLanguage', () => {
  afterEach(() => {
    localStorage.clear();
    setPath('/');
    vi.restoreAllMocks();
  });

  it('reads a supported language from the URL prefix', () => {
    setPath('/vi/dashboard');
    expect(getLanguageFromUrl()).toBe('vi');
    expect(getPathnameWithoutLanguage()).toBe('/dashboard');
  });

  it('ignores an unsupported URL prefix', () => {
    setPath('/xx/dashboard');
    expect(getLanguageFromUrl()).toBe('');
    expect(getPathnameWithoutLanguage()).toBe('/xx/dashboard');
  });

  it('prefers the stored language over the URL and browser', () => {
    setPath('/en/dashboard');
    setStoredLanguage(LANGUAGES.VI);
    expect(getLanguage()).toBe(LANGUAGES.VI);
  });

  it('falls back to English for an unsupported browser language', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('fr-FR');
    expect(getLanguage()).toBe(LANGUAGES.EN);
  });
});
