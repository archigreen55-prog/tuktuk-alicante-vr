// The music (src/audio/music.js) on a phone that asks for a tap for every player and does not take a volume, as an iPhone does, and on one that does neither. node tools/test-music.mjs
import { MusicPlayer } from '../src/audio/music.js';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };

let phone, tap = false, made = [], timers = [], clock = 0; performance.now = () => clock;
globalThis.setInterval = (f) => { timers.push(f); return timers.length; }; globalThis.clearInterval = (n) => { timers[n - 1] = null; };
const settle = () => new Promise((r) => { setImmediate(r); });
globalThis.Audio = class {
  constructor() { made.push(this); this.locked = phone.strict; this.paused = true; this.ended = false; this.currentTime = 0; this.v = 1; this.url = ''; this.on = {}; this.error = null; }
  get volume() { return this.v; } set volume(x) { if (!phone.deaf) this.v = x; }
  get src() { return this.url; } set src(u) { this.url = u; this.currentTime = 0; this.ended = false; this.error = null; if (/none/.test(u)) setImmediate(() => { this.error = { code: 4 }; if (this.on.error) this.on.error(); }); }
  get duration() { return this.url ? 90 : NaN; }
  addEventListener(n, f) { this.on[n] = f; }
  load() { if (tap) this.locked = false; }
  play() { if (tap) this.locked = false; if (this.locked || (!phone.strict && !phone.touched)) return Promise.reject(new Error('NotAllowedError')); this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
};
const param = () => ({ value: 1, setTargetAtTime(v) { this.value = v; } });
class Horn { constructor() { this.ctx = null; this.sources = []; } unlock() { const me = this; this.ctx = this.ctx || { currentTime: 0, destination: 'out', createGain: () => ({ gain: param(), connect(x) { this.to = x; return x; } }), createMediaElementSource(el) { if (me.sources.some((s) => s.el === el)) throw new Error('InvalidStateError: a second source for one element'); const s = { el, connect(g) { this.gain = g; return g; } }; me.sources.push(s); return s; } }; } }
const MUSIC = { menu: 'menu.m4a', drive: ['drive-1.m4a', 'drive-2.m4a'] };
async function start(p, music = MUSIC) { phone = p; made = []; timers = []; const horn = new Horn(), m = new MusicPlayer(horn); m.configure(music, 'music/'); m.set('menu'); await settle(); return [m, horn]; }
const touch = async (m, f = () => {}) => { phone.touched = true; tap = true; m.tapped(); f(); tap = false; await settle(); };
const steps = async (m, s) => { for (let i = 0; i < Math.round(s * 10); i++) { clock += 100; for (const e of made) if (!e.paused) { e.currentTime += 0.1; if (e.currentTime >= e.duration) { e.ended = true; e.paused = true; } } for (const f of [...timers]) if (f) f(); if (i % 5 === 0) await settle(); } };
const heard = (horn) => made.filter((e) => !e.paused).map((e) => { const s = horn.sources.find((q) => q.el === e); return [e.src.replace('music/', ''), Math.round((phone.deaf ? (s ? s.gain.gain.value : 1) : e.volume) * 100) / 100]; });

for (const [name, p] of [['an iPhone', { strict: true, deaf: true }], ['another phone', { strict: false, deaf: false }]]) {
  const [m, horn] = await start({ ...p }); check(!heard(horn).length && !m.cur, `${name}: silence before the first tap`);
  await touch(m); check(heard(horn).length === 1 && heard(horn)[0][1] === 0, `${name}: the tap starts the menu track, from silence`, JSON.stringify(heard(horn)));
  await steps(m, 4); check(String(heard(horn)) === 'menu.m4a,0.32', `${name}: at the level of the music, not of the phone`, JSON.stringify(heard(horn)));
  m.setDuck(0.35); await steps(m, 0.2); check(heard(horn)[0][1] === 0.11, `${name}: quieter in the pause menu`, heard(horn)[0][1]); m.setDuck(1);
  m.set('drive'); await settle(); await steps(m, 1.5); const both = heard(horn); check(both.length === 2 && both.every(([, v]) => v > 0.1 && v < 0.22), `${name}: the ride begins without a tap of its own, one track goes over into the other`, JSON.stringify(both));
  await steps(m, 2); check(String(heard(horn)) === 'drive-2.m4a,0.32', `${name}: then the music of the ride alone`, JSON.stringify(heard(horn)));
  await steps(m, 85); const next = heard(horn).map(([f]) => f); check(next.includes('drive-1.m4a'), `${name}: at its end the next track comes in`, next.join(' '));
  await steps(m, 4); m.setHidden(true); check(!heard(horn).length, `${name}: silence while the game is out of sight`); const at = m.cur.p.el.currentTime; await steps(m, 5); m.setHidden(false); await settle(); check(heard(horn).length === 1 && m.cur.p.el.currentTime === at, `${name}: and on from the same note`);
  m.cur.p.el.pause(); await touch(m); check(heard(horn).length === 1, `${name}: a tap after a phone call brings it back`);
  m.set('menu'); await steps(m, 0.5); m.set('drive'); await steps(m, 0.5); m.set('menu'); await steps(m, 0.5); check(made.length === 2 && heard(horn).length <= 2, `${name}: two players are enough, however fast the screens change`, made.length);
  await steps(m, 4); m.setOn(false); check(!heard(horn).length && !timers.some(Boolean), `${name}: the switch «Музика» is silence at once`); await touch(m); check(!heard(horn).length, `${name}: and no tap breaks it`); await touch(m, () => m.setOn(true)); await steps(m, 4); check(heard(horn).length === 1, `${name}: until it is switched on again`);
  check(phone.deaf === (horn.sources.length > 0), `${name}: ${phone.deaf ? 'the level goes through the AudioContext' : 'the AudioContext is left alone'}`, horn.sources.length);
}
{ // the switch is off at the start and turned on later in the settings
  const [m, horn] = await start({ strict: true, deaf: true }); m.setOn(false); await touch(m); check(!made.some((e) => !e.paused), 'music switched off: no tap starts it'); await touch(m, () => m.setOn(true)); await touch(m); m.set('drive'); await settle(); await steps(m, 4); check(heard(horn).length === 1 && heard(horn)[0][1] === 0.32, 'switched on in the settings, it also plays in the ride', JSON.stringify(heard(horn))); }
{ // a file that is not there
  globalThis.fetch = async () => ({ ok: false, status: 404 }); const [m, horn] = await start({ strict: false, deaf: false, touched: true }, { menu: 'none.m4a', drive: ['drive-1.m4a'] }); for (let i = 0; i < 6; i++) await settle();
  check(m.errors === 1 && !m.cur && !heard(horn).length, 'a missing file is silence and one line in the report', m.report()); m.set('drive'); await settle(); await steps(m, 4); check(String(heard(horn)) === 'drive-1.m4a,0.32', 'and the next section plays'); }
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
