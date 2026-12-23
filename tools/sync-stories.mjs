// The texts of the places: one source for the game, the TukTuk OS site and the audio guide. This takes them into the game.
//   node tools/sync-stories.mjs                      from the shared file of the project, /mnt/project-files/platform/texts/stories.json
//   node tools/sync-stories.mjs --file <stories.json>
//   node tools/sync-stories.mjs --repo <TukTuk-OS> --ref <branch>     from client/src/content/stories/stories.json of a branch (read only)
//   --dry-run: only the report; --link-voice: the recordings in data/stories-voice.json belong to the texts as they are now
// It checks the form (tools/check-stories.mjs) and that every story has its place on the map (data/stories-map.json), writes data/stories.json, and takes the recordings
// of the texts that have changed out of data/stories-voice.json: the voice must not say other words than the card. Do not edit data/stories.json by hand.
// The events of the poster columns, events.json beside the shared file, come the same way into data/events.json (tools/check-events.mjs).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStories } from './check-stories.mjs';
import { checkEvents } from './check-events.mjs';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..'), arg = (n) => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1]; }, has = (n) => process.argv.includes('--' + n);
const SHARED = '/mnt/project-files/platform/texts/stories.json', IN_OS = 'client/src/content/stories/stories.json', OUT = join(ROOT, 'data/stories.json'), EVENTS = join(ROOT, 'data/events.json'), VOICE = join(ROOT, 'data/stories-voice.json');
const stop = (m) => { console.error('✗ ' + m); process.exit(1); }, read = (f) => JSON.parse(readFileSync(f, 'utf8'));
// the mark of the words a recording was made for
export const mark = (lines) => { let h = 2166136261; for (const c of lines.join('\n')) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(16).padStart(8, '0'); };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ref = arg('ref'), file = arg('file') || SHARED, before = existsSync(OUT) ? read(OUT) : { stories: [] }, map = read(join(ROOT, 'data/stories-map.json')), voice = existsSync(VOICE) ? read(VOICE) : { clips: {} };
  let data, from = file; if (ref) { from = `${ref}:${IN_OS}`; try { data = JSON.parse(execFileSync('git', ['-C', arg('repo') || '.', 'show', from], { encoding: 'utf8', maxBuffer: 64e6 })); } catch (e) { stop(`не читається ${from}: ${e.message.split('\n')[0]}`); } } else if (!existsSync(file)) stop(`немає файла ${file}`); else data = read(file);
  const { errors, notes, n } = checkStories(data, [...Object.keys(map.places), ...Object.keys(map.stories)]);
  for (const x of notes) console.log('  · ' + x); for (const x of errors) console.log('  ✗ ' + x); if (errors.length) stop(`${from}: помилок ${errors.length}, нічого не записано`);
  const old = new Map(before.stories.map((s) => [s.id, s])), now = new Map(data.stories.map((s) => [s.id, s])), fresh = data.stories.filter((s) => !old.has(s.id)).map((s) => s.id), changed = data.stories.filter((s) => old.has(s.id) && JSON.stringify(s) !== JSON.stringify(old.get(s.id))).map((s) => s.id);
  // the recordings
  const silent = []; for (const [id, langs] of Object.entries(voice.clips)) for (const [lang, c] of Object.entries(langs)) { const s = now.get(id), m = s && s[lang] ? mark(s[lang].short) : ''; if (has('link-voice')) c.of = m; else if (c.of !== m) { silent.push(`${id}.${lang} (${c.url})`); delete langs[lang]; } if (!Object.keys(langs).length) delete voice.clips[id]; }
  console.log(`${from}: ${n} місць${fresh.length ? `; нові: ${fresh.join(', ')}` : ''}${changed.length ? `; змінено: ${changed.join(', ')}` : ''}${!fresh.length && !changed.length ? '; змін немає' : ''}`); if (silent.length) console.log(`  уривки, яким змінили текст, прибрано (файли можна видалити): ${silent.join(', ')}`);
  // the events
  const agenda = ref ? '' : join(dirname(file), 'events.json'); let events = null; if (agenda && existsSync(agenda)) { const d = read(agenda), was = existsSync(EVENTS) ? read(EVENTS) : { events: [] }, r = checkEvents(d, { ids: new Set([...Object.keys(map.places), ...Object.keys(map.stories)]) }); for (const x of r.errors) console.log('  ✗ ' + x); if (r.errors.length) stop(`${agenda}: помилок ${r.errors.length}, нічого не записано`); const diff = d.events.filter((e) => JSON.stringify(e) !== JSON.stringify(was.events.find((q) => q.id === e.id))).map((e) => e.id), gone = was.events.filter((e) => !d.events.some((q) => q.id === e.id)).map((e) => e.id); console.log(`${agenda}: ${r.n} подій${diff.length ? `; нові або змінені: ${diff.join(', ')}` : ''}${gone.length ? `; прибрано: ${gone.join(', ')}` : ''}${diff.length || gone.length ? '' : '; змін немає'}`); events = d; }
  if (has('dry-run')) console.log('(--dry-run: нічого не записано)'); else {
    if (events) writeFileSync(EVENTS, JSON.stringify(events, null, 1) + '\n');
    writeFileSync(OUT, JSON.stringify({ ...data, _help: 'TAKEN by tools/sync-stories.mjs from the common texts of the project (the game, the site, the audio guide): do not edit here. Where each one stands: data/stories-map.json. reviewed: true once the owner, a guide, has read it.' }, null, 1) + '\n');
    writeFileSync(VOICE, '{\n "_help": ' + JSON.stringify(voice._help) + ',\n "clips": {\n' + Object.entries(voice.clips).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n }\n}\n'); console.log('✓ data/stories.json записано');
  }
}
