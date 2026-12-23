// Languages of the interface (0.19.0): English, Spanish, German (0.68.0) and Ukrainian. t('key', { n: 3 }) gives the string of the current language ({n} is
// replaced); the dictionaries are src/i18n/<language>.js (flat keys). en.js and uk.js have every key, what es.js or de.js does not have is shown in English.
// The language: ?lang=en|es|de|uk (the QR cards), else the saved choice (tuktuk.lang), else the phone's: Ukrainian when it lists uk, otherwise the first of its
// languages that the game knows, otherwise English (the loading screen in index.html chooses the same way). setLang() saves it and fires 'tuktuk-lang' on window:
// the screens that are built once rebuild their texts on it. pick(obj) takes obj[lang] from data objects ({ uk, en, es, de }: level titles, facts).
import { loadSetting, saveSetting } from './settings.js';
import en from './i18n/en.js';
import es from './i18n/es.js';
import de from './i18n/de.js';
import uk from './i18n/uk.js';

const DICT = { en, es, de, uk };
export const LANGS = [['en', 'EN', 'English'], ['es', 'ES', 'Español'], ['de', 'DE', 'Deutsch'], ['uk', 'UA', 'Українська']];   // id, the short label of the buttons, the name in the list
let lang = 'en';

const BROWSER = typeof window !== 'undefined' && typeof document !== 'undefined';   // the tools (node) import the game modules too
// the language of a phone that lists these
export const fromPhone = (list) => (list.some((l) => /^uk/i.test(l)) ? 'uk' : list.map((l) => String(l).slice(0, 2).toLowerCase()).find((l) => DICT[l]) || 'en');
export function detectLang(params = BROWSER ? new URLSearchParams(location.search) : new URLSearchParams()) {
  const q = params.get('lang'); if (q && DICT[q]) return q;
  const saved = loadSetting('lang', null); if (saved && DICT[saved]) return saved;
  return fromPhone(BROWSER ? navigator.languages || [navigator.language || 'en'] : ['uk']);
}
export function setLang(l, { save = true } = {}) {
  if (!DICT[l] || l === lang) return false;
  lang = l; if (save) saveSetting('lang', l);
  if (BROWSER) { document.documentElement.lang = l; dispatchEvent(new CustomEvent('tuktuk-lang', { detail: l })); }
  return true;
}
export const getLang = () => lang;
export function t(key, vars) {
  let s = DICT[lang][key]; if (s == null) s = DICT.en[key]; if (s == null) return key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m)) : s;
}
export const pick = (obj, fallback = '') => (obj && typeof obj === 'object' ? (obj[lang] || obj.en || obj.uk || fallback) : (obj ?? fallback));
// a text of the data in the language of the interface: the plain field is Ukrainian, the others are <field>_en, <field>_es, <field>_de; what is not translated is shown in English
export const field = (o, k, l = lang) => (l !== 'uk' && (o[`${k}_${l}`] || o[`${k}_en`])) || o[k];
// the dictionaries, for the tests (every key of en must be in uk and the other way round)
export const dictionaries = DICT;
// the start-up: the language before any screen is built
lang = detectLang(); if (BROWSER) document.documentElement.lang = lang;
