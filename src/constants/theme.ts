/** dsys switches its tokens to the dark set under this class (dsys/styles/tokens.css). */
export const DARK_CLASS = 'dark';

export const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';

/**
 * Runs in <head> before the first paint and follows the OS color scheme, so a dark page never flashes light while
 * React loads, and keeps following it if the user switches while the tab is open.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var m=window.matchMedia('${DARK_MEDIA_QUERY}');var a=function(){var d=document.documentElement;d.classList.toggle('${DARK_CLASS}',m.matches);d.style.colorScheme=m.matches?'dark':'light';};a();m.addEventListener('change',a);}catch(e){}})();`;
