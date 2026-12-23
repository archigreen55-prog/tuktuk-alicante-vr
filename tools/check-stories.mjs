// The texts of the places (data/stories.json): is everything there that the game, the site and the audio guide need?
//   node tools/check-stories.mjs [file]            the report; exit code 1 when something must be repaired
// The form of one place: { id, group, icon, uk: { name, title, short: [2 sentences], long: [paragraphs], look?, legend?, say?, questions? }, en: { … }, es, fr, de as they come, sources: [{ title, url }], reviewed }
// It has no imports of the game, so that a copy of it works beside the texts too (/mnt/project-files/platform/texts/).
import { readFileSync } from 'node:fs';

export const LIMIT = { name: 24, title: 64, short: 190, para: 900 };
const LANGS = ['uk', 'en'], EXTRA = ['es', 'fr', 'de'], CYR = /[А-Яа-яІіЇїЄєҐґ]/;
// returns { errors: [text], notes: [text], n } ; ids: what must be there (the places of data/stories-map.json)
export function checkStories(data, ids = null) {
  const errors = [], notes = [], seen = new Set(), list = (data && data.stories) || []; if (!list.length) errors.push('немає жодної історії (поле stories)');
  for (const s of list) {
    const at = s.id || '(без id)'; if (!s.id) errors.push('історія без id'); if (seen.has(s.id)) errors.push(`${at}: id повторюється`); seen.add(s.id);
    for (const lang of [...LANGS, ...EXTRA.filter((l) => s[l])]) {
      const q = s[lang], w = `${at}.${lang}`; if (!q) { errors.push(`${w}: немає тексту`); continue; }
      if (!q.name || q.name.length > LIMIT.name) errors.push(`${w}.name: потрібна назва до ${LIMIT.name} знаків${q.name ? `, зараз ${q.name.length}: «${q.name}»` : ''}`);
      if (!q.title) errors.push(`${w}.title: немає заголовка`); else if (q.title.length > LIMIT.title) notes.push(`${w}.title: довгий заголовок (${q.title.length})`);
      if (!Array.isArray(q.short) || !q.short.length || q.short.length > 4) errors.push(`${w}.short: потрібні два речення списком`); else if (q.short.length !== 2) notes.push(`${w}.short: речень ${q.short.length}, а не два`);
      if (!Array.isArray(q.long)) errors.push(`${w}.long: потрібен список абзаців`);
      if (q.say && (!Array.isArray(q.say) || q.say.length !== (q.short || []).length)) errors.push(`${w}.say: стільки ж речень, скільки в short`);
      const texts = [...(q.short || []).map((x, i) => [`short[${i}]`, x, LIMIT.short]), ...(q.long || []).map((x, i) => [`long[${i}]`, x, LIMIT.para]), ['look', q.look || '', LIMIT.para], ['legend', q.legend || '', LIMIT.para]];
      for (const [f, x, max] of texts) {
        if (typeof x !== 'string') { errors.push(`${w}.${f}: не текст`); continue; } if (!x) { if (/\[/.test(f)) errors.push(`${w}.${f}: порожньо`); continue; }
        if (x.length > max) notes.push(`${w}.${f}: ${x.length} знаків, довго слухати`); if (x !== x.trim() || / {2}/.test(x)) errors.push(`${w}.${f}: зайві пробіли`); if (!/[.!?…»”")]$/.test(x)) errors.push(`${w}.${f}: немає крапки в кінці: «…${x.slice(-24)}»`);
        if (/точк[аиу] \d|наступна точка|\(point \d|next point/i.test(x)) notes.push(`${w}.${f}: говорить про номер чи наступну точку, а місця відкривають у будь-якому порядку`);
      }
      if (lang !== 'uk' && CYR.test(JSON.stringify({ ...q }))) errors.push(`${w}: у тексті є кирилиця`);
    }
    if (s.uk && s.en) { if ((s.uk.long || []).length !== (s.en.long || []).length) notes.push(`${at}: абзаців ${s.uk.long.length} українською й ${s.en.long.length} англійською`); for (const f of ['look', 'legend']) if (!!s.uk[f] !== !!s.en[f]) errors.push(`${at}.${f}: є лише однією мовою`); }
    if (!(s.sources || []).length) errors.push(`${at}: немає джерел`); for (const q of s.sources || []) if (!q.title || !/^https?:\/\//.test(q.url || '')) errors.push(`${at}: джерело без назви чи адреси`); else if (CYR.test(q.title)) errors.push(`${at}: назву джерела бачать усіма мовами, а вона кирилицею: «${q.title}»`);
  }
  if (ids) { for (const id of ids) if (!seen.has(id)) errors.push(`${id}: місце є на карті, а історії немає`); for (const id of seen) if (!ids.includes(id)) errors.push(`${id}: історія є, а місця на карті немає`); }
  return { errors, notes, n: list.length };
}
if (process.argv[1] && /check-stories\.mjs$/.test(process.argv[1])) {
  const file = process.argv[2] || new URL('../data/stories.json', import.meta.url), r = checkStories(JSON.parse(readFileSync(file, 'utf8')));
  for (const x of r.notes) console.log('  · ' + x); for (const x of r.errors) console.log('  ✗ ' + x); console.log(`${r.n} місць: ${r.errors.length ? `помилок ${r.errors.length}` : 'усе гаразд'}, зауважень ${r.notes.length}`); process.exitCode = r.errors.length ? 1 : 0;
}
