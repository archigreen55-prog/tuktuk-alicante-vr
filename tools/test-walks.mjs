// The walks on foot (src/game/walks.js) played in Node: when a walk is offered, how it leads, what the top gives, and when it keeps quiet.
// Usage: node tools/test-walks.mjs
import { readFile } from 'node:fs/promises';
const store = new Map(); globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
const { createWalks } = await import('../src/game/walks.js'), { setLang } = await import('../src/i18n.js'), { Way } = await import('../src/game/way.js');

let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const data = JSON.parse(await readFile('data/walks.json', 'utf8')), W = data.walks.find((w) => w.id === 'santacruz'), log = [], me = { x: 0, z: 0, low: true }; let on = false, line = null, marks = null; if (setLang) setLang('uk');
const g = { data, ui: { set: (q) => { line = q; } }, marks: { show: (way, s) => { marks = s; }, hide: () => { marks = null; } }, me: () => me, onFoot: () => on, out: () => { on = true; log.push('out'); }, story: (id) => log.push('story ' + id), flash: (s) => log.push(s), buzz() {}, sound() {}, earn: (v) => log.push('+' + v) };
const w = createWalks(g), at = (x, z) => { me.x = x; me.z = z; }, run = (n = 3, s = { kmh: 0, held: false }) => { for (let i = 0; i < n; i++) w.frame(0.21, s); };
const follow = (pts, step = 1.5) => { const y = new Way(pts); for (let s = 0; s < y.L; s += step) { const q = y.at(s); at(q.x, q.z); w.frame(0.2, { kmh: 0, held: false }); if (!w.line) return s; } at(...pts.at(-1)); run(1); return y.L; };

at(0, 0); run(); check(!line, 'nothing far away'); at(300, -159); run(1, { kmh: 60, held: false }); run(3, { kmh: 60, held: false }); check(!line, 'nothing at full speed');
run(); check(line && line.main === 'Піти' && w.now === 'near', 'the walk is offered at the foot of the stairs', line && `${line.title} | ${line.sub} | ${line.main}`); run(3, { kmh: 0, held: true }); check(!line, 'another card is up: no line'); run(3, { kmh: 0, held: false, told: true }); check(!line, 'a story is told: a new walk waits'); run(); check(!!line, 'and comes back after it'); w.close(); run(); check(!line, 'the cross hides it'); at(300, -60); run(); at(300, -159); run(); check(!!line, 'and it comes back after a while away');
w.main(); check(on && log.includes('out') && w.now === 'up' && w.line, 'the button leaves the tuk-tuk and starts', w.line && `${Math.round(new Way(w.line).L)} m`); run(1); check(marks != null && line && line.main === null, 'marks on the ground, metres on the line', line && line.sub); run(1, { kmh: 0, held: false, told: true }); check(!!line, 'a walk that is on stays on the screen while a story is told');
const v = w.version; follow(W.up); check(log.includes('+20') && log.includes('story santacruzbarrio') && !w.line && w.version > v, 'the top: money, a word and the story', log.slice(1).join(' | '));
run(); check(line && w.now === 'down' && line.main === 'Веди', 'then the way down is offered', line && `${line.title} | ${line.sub}`); w.main(); check(w.now === 'down', 'it leads down'); follow(W.down); check(log.at(-1) === 'Ти знову внизу, біля сходів', 'and ends at the foot', log.at(-1));
at(541, -46); on = false; run(); check(!line, 'beside the basilica it is offered only before the first time'); w.done.clear(); run(); check(line && w.now === 'far', 'there it is, the first time', line && `${line.sub} | ${line.main}`);
w.main(); check(!on && w.now === 'up', 'there he may stay in the tuk-tuk'); const far = W.starts.find((s) => s.p).p; at(...far.at(-3)); run(); at(...far.at(-1)); run(); check(line && line.main === 'Вийти', 'at the stairs the button says: get out', line && line.sub); w.main(); check(on, 'and lets him out');
me.low = false; at(...W.end); run(); check(w.now === 'up', 'flying over the top does not count'); me.low = true; run(); check(w.now !== 'up', 'landing there does'); run(20, null); check(!line && !w.line, 'a race or a menu puts it away');
console.log(bad ? `${bad} FAILED` : 'all ok'); process.exit(bad ? 1 : 0);
