// The stories of the places (data/stories.json, stories-map.json, stories-voice.json; src/game/stories.js): the texts are whole, every one has its place in the city,
// its photo and its author, the finger and the neighbourhood find the right thing, and "Take me there" finds a road for each.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { Stories, NEAR, sentences } from '../src/game/stories.js';
import { applyStories, mergePlaces } from '../src/game/placesData.js';
import { checkStories } from './check-stories.mjs';
import { mark } from './sync-stories.mjs';
import uk from '../src/i18n/uk.js';
import en from '../src/i18n/en.js';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); }, ROOT = new URL('../', import.meta.url), J = (f) => JSON.parse(readFileSync(new URL('data/' + f, ROOT)));
const city = J('city.json'), data = J('stories.json'), map = J('stories-map.json'), voice = J('stories-voice.json'), spec = J('tour.json');
mergePlaces(spec, J('places-os.json'), J('places-os.en.json'), J('tuktuk-os-arcade.json')); applyStories(spec, data);
{ const r = checkStories(data, [...Object.keys(map.places), ...Object.keys(map.stories)]); check(!r.errors.length, `${r.n} texts are whole`, r.errors.join('; ')); }
// the monuments of the city, read from the source: that module needs three.js
const src = ['monuments.js', 'statues.js'].map((f) => readFileSync(new URL('src/city/real/' + f, ROOT), 'utf8')).join('\n'), stones = [...src.matchAll(/\['([^']+)',\s*(-?[\d.]+),\s*(-?[\d.]+)/g)].map((m) => ({ name: m[1], x: +m[2], z: +m[3], r: 1 }));
const S = new Stories({ data, map, when: 'navidad', spec, places: city.tour.places, buildings: city.buildings, monuments: stones, H: () => 0 }); check(!S.missing.length, 'every story has its place in the city', S.missing.join('; '));
check(S.list.length === data.stories.length - Object.keys(map.places).filter((id) => !city.tour.places[id]).length, `${S.list.length} stories in the game`);
{ const only = Object.keys(map.stories).filter((id) => map.stories[id].when), P = new Stories({ data, map, spec, places: city.tour.places, buildings: city.buildings, monuments: stones, H: () => 0 }); check(only.length && only.every((id) => S.of(id) && !P.of(id)) && P.list.length === S.list.length - only.length && !P.missing.length, 'what stands in the streets only at Christmas has a story only then', only.join(', ')); }
{ const lost = []; for (const s of S.list) for (const lang of ['uk', 'en']) { const q = S.text(s.id, lang, spec.places); if (!q || !q.name || !q.title || !q.say.length || !q.sources.length) lost.push(`${s.id}.${lang}`); } check(!lost.length, 'every story can be read in both languages', lost.join(', ')); }
{ const lost = []; for (const s of data.stories) if (s.photo) { const c = s.photo.credit || {}; if (!existsSync(new URL(s.photo.src, ROOT)) || statSync(new URL(s.photo.src, ROOT)).size > 160e3 || !c.author || !c.license || !c.sourceUrl) lost.push(s.id); } check(!lost.length, 'the photos are there, light, with authors and licences', lost.join(', ')); }
{ const lost = []; for (const [id, langs] of Object.entries(voice.clips)) for (const [lang, c] of Object.entries(langs)) { const t = S.texts.get(id); if (!existsSync(new URL(c.url, ROOT)) || c.lines.length !== c.starts.length || !t || c.of !== mark(t[lang].short)) lost.push(`${id}.${lang}`); } check(!lost.length, 'the recordings belong to the texts as they are', lost.join(', ')); }
{ const lost = S.groups.filter((g) => !uk['sto.g.' + g] || !en['sto.g.' + g]); check(!lost.length, 'the groups have names', lost.join(', ')); const inside = S.list.filter((s) => s.album && !S.groups.includes(s.album)); check(!inside.length, 'what is inside a place leads to a group', inside.map((s) => s.id).join(', ')); }
{ const lost = [], far = []; for (const s of S.list) { const p = S.stop(s.id, city.roads); if (!p) { lost.push(s.id); continue; } const o = s.room ? S.list.find((q) => q.album === s.group) : s, d = Math.hypot(p[0] - o.at[0], p[1] - o.at[1]); if (d > 60) far.push(`${s.id} ${Math.round(d)} m`); } check(!lost.length, '"Take me there" finds a road for every story', lost.join(', ')); check(far.length < 12, 'most of them stop near by', far.join(', ')); }
{ // on foot right in front of a statue or a sign that thing is offered
  const wrong = []; let n = 0; for (const s of S.list) { if (s.room || !s.spots.length || s.kind === 'square' || s.kind === 'street') continue; n++; const [x, z] = s.at, q = S.near({ x: x + 2.5, z: z + 2.5, dir: Math.atan2(2.5, 2.5) }, NEAR.foot); if (!q || q.id !== s.id) wrong.push(`${s.id} -> ${q && q.id}`); } check(wrong.length <= n * 0.1, `beside ${n} monuments their own story is offered`, wrong.join(', '));
}
{ const ids = Object.entries(map.stories).filter(([, m]) => m.picture).map(([id, m]) => [m.picture, id]); check(ids.every(([p, id]) => city.tour.places[p] && S.of(p) === id), 'the drawings of the map open their stories', ids.map((q) => q[0]).join(', ')); check(Object.keys(city.tour.places).every((p) => S.of(p)), 'no place of the map is without a story', Object.keys(city.tour.places).filter((p) => !S.of(p)).join(', ')); }
check(sentences('Св. Марія. Так? Так!').length >= 2 && sentences('').length === 0, 'the sentences');
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
