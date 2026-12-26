import { DEFAULT_LANGUAGE, LANGUAGES, LANGUAGE_STORAGE_KEY } from "./i18n/languages";

/**
 * Runs in <head> before the first paint:
 * - applies the saved (or system) theme, so the page never flashes the wrong colours;
 * - when the visitor chose another language, marks the page `data-i18n="pending"`
 *   so it stays hidden until that language is loaded (globals.css has a failsafe).
 *
 * Plain module (not "use client") so the server layout can inline the string.
 */
const others = LANGUAGES.filter((lang) => lang !== DEFAULT_LANGUAGE);

export const headScript = `(function(){var d=document.documentElement;try{var s=localStorage.getItem("theme"),t=s==="light"||s==="dark"?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");d.dataset.theme=t;d.style.colorScheme=t;}catch(e){}try{var l=localStorage.getItem(${JSON.stringify(
  LANGUAGE_STORAGE_KEY,
)});if(${JSON.stringify(others)}.indexOf(l)>-1){d.lang=l;d.dataset.i18n="pending";}}catch(e){}})();`;
