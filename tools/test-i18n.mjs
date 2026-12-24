// The interface languages (0.19.0): English and Ukrainian carry the same keys, the English one has no Cyrillic, the {placeholders} match; Spanish and German
// (0.68.0) have no key of their own, and what they lack is listed: the game shows it in English;
// data/tour.json + the data of TukTuk OS have the English titles, short texts, Crazy Tuk lines and the reviews.
// Usage: node tools/test-i18n.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { loadSpec } from './lib/load-spec.mjs';
import { LINE_MAX, arcadeLines } from '../src/game/placesData.js';
import { dictionaries, t, setLang, pick, field, fromPhone, LANGS } from '../src/i18n.js';
import { BOOKING, GAME, bookingLink } from '../src/config.js';
import { HELP } from '../src/ui/help.js';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const { en, uk } = dictionaries;
const ke = Object.keys(en), ku = Object.keys(uk);
check(ke.length > 200, `dictionary size ${ke.length}`);
check(ke.filter((k) => !(k in uk)).length === 0, 'every English key is in Ukrainian', ke.filter((k) => !(k in uk)).join(','));
check(ku.filter((k) => !(k in en)).length === 0, 'every Ukrainian key is in English', ku.filter((k) => !(k in en)).join(','));
check(ke.every((k) => !/[А-Яа-яІіЇїЄєҐґ]/.test(en[k])), 'no Cyrillic in English', ke.filter((k) => /[А-Яа-яІіЇїЄєҐґ]/.test(en[k])).join(','));
const vars = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join('');
const diff = ke.filter((k) => vars(en[k]) !== vars(uk[k]));
check(diff.length === 0, 'the {placeholders} match in both languages', diff.join(','));
check(ke.every((k) => typeof en[k] === 'string' && en[k].length && typeof uk[k] === 'string' && uk[k].length), 'no empty strings');
for (const id of ['es', 'de']) {
  const d = dictionaries[id], k = Object.keys(d), extra = k.filter((x) => !(x in en)), off = k.filter((x) => en[x] && vars(en[x]) !== vars(d[x])), lack = ke.filter((x) => !(x in d) && x !== 'credit.base');
  check(!extra.length, `${id}: no key that English does not have`, extra.join(',')); check(!off.length, `${id}: the {placeholders} match`, off.join(','));
  check(k.every((x) => typeof d[x] === 'string' && d[x].length && !/[А-Яа-яІіЇїЄєҐґ]/.test(d[x])), `${id}: no empty string, no Cyrillic`, k.filter((x) => !d[x] || /[А-Яа-яІіЇїЄєҐґ]/.test(d[x])).join(','));
  console.log(lack.length ? `note ${id}: shown in English: ${lack.join(', ')}` : `ok   ${id}: complete`);
}
const shape = (h) => ['kb', 'quest', 'phone'].map((x) => h[x][1].length).join(); check(LANGS.every(([id]) => dictionaries[id] && HELP[id] && shape(HELP[id]) === shape(HELP.en)), 'every language has its help tables, with the same rows');
check(LANGS.every(([id]) => (BOOKING.text[id] || '').includes(GAME.name)), 'the message of the booking button exists in every language and names the game');
{ const was = BOOKING.whatsapp; BOOKING.whatsapp = ''; const none = bookingLink('es', 'Casa Carbonell'); BOOKING.whatsapp = '+34 600 123 456'; const say = (l, p) => decodeURIComponent(bookingLink(l, p).split('?text=')[1]);
  check(none === null && LANGS.every(([id]) => say(id) === BOOKING.text[id] && say(id, 'Casa Carbonell & Co').endsWith(`. ${BOOKING.see[id]}Casa Carbonell & Co`)) && bookingLink('de').startsWith('https://wa.me/34600123456?'), 'from the card of a place the message names the place; no number, no link'); BOOKING.whatsapp = was; }
check(fromPhone(['de-DE', 'de', 'en-US']) === 'de' && fromPhone(['ca-ES', 'es-ES', 'en']) === 'es' && fromPhone(['fr-FR', 'en']) === 'en' && fromPhone(['pl']) === 'en' && fromPhone(['en-GB', 'uk-UA']) === 'uk', 'the language of the phone is found');
const two = { a: 'У', a_en: 'E', a_de: 'D' }; check(field(two, 'a', 'uk') === 'У' && field(two, 'a', 'de') === 'D' && field(two, 'a', 'es') === 'E' && field({ a: 'У' }, 'a', 'es') === 'У', 'field() goes from the language to English, then to Ukrainian');
setLang('en', { save: false });
check(t('sum.gatesLine', { e: 1, g: 2, o: 3, m: 4, n: 6 }) === 'exact 1 · good 2 · hit 3 · missed 4 of 6', 't() fills the placeholders');
check(t('no.such.key') === 'no.such.key', 'an unknown key comes back as the key');
check(pick({ uk: 'У', en: 'E' }) === 'E' && (setLang('uk', { save: false }), pick({ uk: 'У', en: 'E' }) === 'У'), 'pick() follows the language');
const tour = await loadSpec();   // data/tour.json with the data of TukTuk OS merged in
const places = Object.entries(tour.places);
check(places.every(([, p]) => p.title_en), 'every place has title_en', places.filter(([, p]) => !p.title_en).map(([id]) => id).join(','));
check(tour.reviews_en && Object.keys(tour.reviews).every((k) => Array.isArray(tour.reviews_en[k]) && tour.reviews_en[k].length === tour.reviews[k].length), 'reviews_en mirrors reviews');
const cityPlaces = JSON.parse(readFileSync(new URL('../data/city.json', import.meta.url), 'utf8')).tour.places;
const withText = places.filter(([id, p]) => cityPlaces[id] && p.fact);
check(withText.every(([, p]) => p.line && p.line_en && p.line.length <= LINE_MAX && p.line_en.length <= LINE_MAX), `Crazy Tuk lines in uk and en (≤ ${LINE_MAX} characters) for every place of the game with a text`, withText.filter(([, p]) => !(p.line && p.line_en && p.line.length <= LINE_MAX && p.line_en.length <= LINE_MAX)).map(([id]) => id).join(','));
for (const id of ['es', 'de']) {
  const miss = withText.filter(([, p]) => !(p[`line_${id}`] && p[`line_${id}`].length <= LINE_MAX)).map(([x]) => x); check(!miss.length, `${id}: Crazy Tuk lines for the same places`, miss.join(','));
  check(Object.keys(tour.reviews).every((k) => (tour[`reviews_${id}`][k] || []).length === tour.reviews[k].length), `${id}: the reviews mirror the Ukrainian ones`);
}
const levels = ['levels', 'races'].flatMap((d) => readdirSync(new URL(`../data/${d}/`, import.meta.url)).map((f) => [f, JSON.parse(readFileSync(new URL(`../data/${d}/${f}`, import.meta.url), 'utf8'))])).filter(([, l]) => l.title && l.items);
check(levels.length > 8 && levels.every(([, l]) => LANGS.every(([id]) => l.title[id])), 'the names of the levels and tracks exist in every language', levels.filter(([, l]) => !LANGS.every(([id]) => l.title[id])).map(([f]) => f).join(','));
check(withText.every(([, p]) => p.fact_en), 'English short text for every place of the game with a text', withText.filter(([, p]) => !p.fact_en).map(([id]) => id).join(','));
check(Object.values(arcadeLines(tour, 'en')).length === Object.values(arcadeLines(tour, 'uk')).length, 'arcadeLines() has as many lines in en as in uk');

// no local variable may be called t in a file that binds the translation function as t (0.19.0 bug: the full map's `const t = getTuk()`
// shadowed it and t('map.title') threw)
import path from 'node:path';
const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : []; });
const SHADOW = /(^|[^\w.])(?:const|let|var)\s+t\s*=|\(\s*t\s*\)\s*=>|\(\s*t\s*,|,\s*t\s*\)\s*(?:=>|\{)|for\s*\(\s*(?:const|let)\s+t\s+of|function\s*\w*\s*\(\s*t\s*[,)]/;
const shadowed = [];
for (const f of walk(new URL('../src', import.meta.url).pathname)) {
  const src = readFileSync(f, 'utf8');
  if (!/import\s*\{[^}]*\bt\s*(?:,|\})[^}]*\}\s*from\s*'[^']*i18n\.js'/.test(src)) continue;
  src.split('\n').forEach((line, i) => { if (!/^\s*\/\//.test(line) && SHADOW.test(line)) shadowed.push(`${path.relative(process.cwd(), f)}:${i + 1}`); });
}
check(shadowed.length === 0, 'no local variable named t where t() is the translation', shadowed.join(', '));
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
