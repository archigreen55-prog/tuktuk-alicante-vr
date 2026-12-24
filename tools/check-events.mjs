// The form of data/events.json (the poster columns, src/game/agenda.js): used by tools/sync-stories.mjs before it takes the file and by tools/test-agenda.mjs.
// checkEvents(data, { ids: the stories an event may lead to, posters: the drawings of src/ui/posters.js }) returns { errors: [text], notes: [text], n }
// By hand, also beside the common file: node check-events.mjs events.json
import { readFileSync } from 'node:fs';
const LANGS = ['uk', 'en', 'es', 'de'], OFFICIAL = /(^|\.)(alicante\.es|alicanteturismo\.com|spain\.info|comunitatvalenciana\.com|puertoalicante\.com|theoceanrace\.com|alicantepuertodesalida\.com|semanasantaalicante\.com|hogueras\.es|mediamaratondealicante\.com|marqalicante\.com)$/, WHEN = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/;
const real = (s) => { const d = new Date(s + ':00Z'); return WHEN.test(s || '') && !Number.isNaN(+d) && d.toISOString().slice(0, 16) === s; }, day = (s) => String(+s.slice(8, 10)), has = (text, n) => new RegExp(`(^|\\D)${n}(\\D|$)`).test(text);
export function checkEvents(data, { ids = null, posters = null } = {}) {
  const errors = [], notes = [], seen = new Set(), list = (data && data.events) || []; if (data.zone !== 'Europe/Madrid') errors.push('zone'); if (!(data.days >= 1 && data.days <= 60)) errors.push('days');
  for (const e of list) {
    const bad = (m) => errors.push(`${e.id}: ${m}`); if (!/^[a-z0-9]+$/.test(e.id || '') || seen.has(e.id)) bad('id'); seen.add(e.id); if (!e.icon) bad('icon');
    if (!real(e.from) || !real(e.to) || e.from >= e.to) { bad(`from ${e.from}, to ${e.to}`); continue; } if (e.days != null && !(e.days >= 0 && e.days <= 90)) bad('days');
    if (ids && !ids.has(e.story)) bad(`немає місця ${e.story}`); if (posters && !posters.includes(e.poster)) notes.push(`${e.id}: свого малюнка немає (${e.poster}), буде проста афіша зі значком`);
    // the last day as people say it: a night that ends before six belongs to the day before
    const last = e.to.slice(11) < '06:00' ? new Date(Date.parse(e.to + ':00Z') - 864e5).toISOString() : e.to, days = [day(e.from), day(last)], c = e.cartel || {}; if (!c.title || c.title.length > 18) bad('cartel.title'); if (!c.date || c.date.length > 18 || !days.every((n) => has(c.date, n))) bad(`cartel.date ${c.date}: не ${days.join('–')}`); if (!Array.isArray(c.lines) || !c.lines.length || c.lines.length > 2 || c.lines.some((s) => s.length > 34)) bad('cartel.lines'); if (/[А-яІіЇїЄєҐґ]/.test(JSON.stringify(c))) bad('cartel: кирилиця');
    for (const l of LANGS) { const q = e[l]; if (!q || !q.name || !q.when || !q.place || !Array.isArray(q.text) || !q.text.length) { bad(`${l}: чогось бракує`); continue; } if (q.name.length > 25) bad(`${l}.name довга (${q.name.length})`); if (q.when.length > 56 || q.place.length > 46) bad(`${l}.when або place задовгі`); if (!days.every((n) => has(q.when, n))) bad(`${l}.when ${q.when}: не ${days.join('–')}`); if (q.text.length > 2 || q.text.some((s) => s.length > 190 || !/[.!?]$/.test(s))) bad(`${l}.text: до двох речень по 190 знаків`); if (l !== 'uk' && /[А-яІіЇїЄєҐґ]/.test(JSON.stringify(q))) bad(`${l}: кирилиця`); if (/[—]/.test(JSON.stringify(q))) bad(`${l}: довге тире`); }
    if (!Array.isArray(e.sources) || !e.sources.length) bad('немає джерела'); for (const s of e.sources || []) { let h = ''; try { const u = new URL(s.url); h = u.protocol === 'https:' ? u.host : ''; } catch { /* not an address */ } if (!s.title || !OFFICIAL.test(h)) bad(`джерело не офіційне: ${s.url}`); }
  }
  return { errors, notes, n: list.length };
}
if (process.argv[1] && /check-events\.mjs$/.test(process.argv[1])) {
  const file = process.argv[2] || new URL('../data/events.json', import.meta.url), r = checkEvents(JSON.parse(readFileSync(file, 'utf8')));
  for (const x of r.notes) console.log('  · ' + x); for (const x of r.errors) console.log('  ✗ ' + x); console.log(`${r.n} подій: ${r.errors.length ? `помилок ${r.errors.length}` : 'усе гаразд'}`); process.exitCode = r.errors.length ? 1 : 0;
}
