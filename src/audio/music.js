// The music of the game: a menu / results track and the driving tracks, all its own (tools/make-music.mjs composes and plays them, nobody
// else has a right to them). Two <audio> players with a cross-fade, a track list that goes round by itself, a "duck" for the pause menu,
// silence while the page is not on the screen, and the "Музика" switch. No file in the manifest = silence. Starts only after a tap.
// The two players are kept for the whole visit. On an iPhone one may sound only after load() or play() was called on it inside a tap, so a
// player made later, for the next track or for the ride, would stay silent; and its volume cannot be set there (it always reads 1), so the
// level goes through the AudioContext of the game.
const FADE = 3;          // s of cross-fade between tracks / when the section changes
const VOLUME = 0.32;     // the music's own level: quiet, in the background, under the reaction sounds (the effects are not touched)
const PLAYERS = 2;

export class MusicPlayer {
  // horn: has the AudioContext (src/vehicle/horn.js)
  constructor(horn = null) { this.horn = horn; this.players = []; this.allowed = false; this.deaf = false; this.hidden = false; this.tracks = {}; this.kind = null; this.cur = null; this.on = true; this.duck = 1; this.timer = 0; this.i = { drive: 0 }; this.fading = []; }
  // music: { menu: "file", drive: ["file", ...] } (paths relative to base)
  configure(music, base) { this.tracks = {}; for (const [k, v] of Object.entries(music || {})) this.tracks[k] = (Array.isArray(v) ? v : [v]).map((f) => base + f); }
  setOn(on) { this.on = !!on; if (!on) this.stopAll(); else if (this.kind) { const k = this.kind; this.kind = null; this.set(k); } }
  setDuck(d) { this.duck = d; this.apply(); }
  // the page is out of sight (another app, a locked phone): nothing plays there; back on the screen it goes on from the same note
  setHidden(on) { if (on === this.hidden) return; this.hidden = on; for (const t of this.fading) if (on) t.p.el.pause(); else this.run(t); }
  report() { const n = Object.values(this.tracks).reduce((a, l) => a + l.length, 0); return `треків ${n}, зараз ${this.cur ? this.cur.kind : 'тиша'}${this.deaf ? ', гучність через AudioContext' : ''}${this.errors ? `, не завантажилось ${this.errors} (${this.lastError})` : ''}`; }
  // the section: 'menu' | 'drive' | null (silence)
  set(kind) {
    if (kind === this.kind) return;
    this.kind = kind;
    if (!this.on || !kind || !this.tracks[kind] || !this.tracks[kind].length) { this.fadeOut(); return; }
    this.startNext(kind);
  }
  // inside every tap: from the first one on both players are allowed to sound, the track that the browser had refused before it begins, and one that a phone call has stopped goes on
  tapped() {
    if (!this.on || !Object.keys(this.tracks).length) return;
    if (!this.allowed) { this.allowed = true; while (this.players.length < PLAYERS) this.make(); if (this.deaf && this.horn) this.horn.unlock(); for (const p of this.players) if (!this.fading.some((t) => t.p === p)) p.el.load(); }
    for (const t of this.fading) if (t.p.el.paused && !t.p.el.ended) this.run(t);
    if (this.kind && !this.cur) this.startNext(this.kind);
  }
  make() {
    const el = new Audio(), p = { el, gain: null }; el.preload = 'auto'; el.volume = 0.5; this.deaf = el.volume !== 0.5; el.addEventListener('error', () => this.failed(p)); this.players.push(p); return p;
  }
  // a player for the next track: a silent one, a new one, or the quieter of two that still fade (a third track within three seconds)
  free() {
    const idle = this.players.find((p) => !this.fading.some((t) => t.p === p)); if (idle) return idle; if (this.players.length < PLAYERS) return this.make();
    const [t] = [...this.fading].sort((a, b) => a.vol - b.vol); t.p.el.pause(); this.fading = this.fading.filter((q) => q !== t); return t.p;
  }
  startNext(kind) {
    const list = this.tracks[kind]; if (!list || !list.length) return;
    const idx = (this.i[kind] = ((this.i[kind] ?? -1) + 1) % list.length);
    this.fadeOut();
    const t = { p: this.free(), kind, list, idx, vol: 0, target: 1, done: false, again: false }; this.cur = t; this.fading.push(t); this.level(t.p, 0);
    t.p.el.src = list[idx]; this.run(t); this.tick();
  }
  run(t) {
    if (this.hidden) return;
    const q = t.p.el.play(); if (q && q.catch) q.catch(() => { if (this.cur === t && !t.again && !t.p.el.error && !this.hidden) { this.drop(t); this.i[t.kind] = t.idx - 1; } });   // no tap yet: the same track begins with it
  }
  drop(t) { t.p.el.pause(); this.fading = this.fading.filter((q) => q !== t); if (this.cur === t) this.cur = null; }
  // some hosts (a sandboxed page) refuse a media element but allow fetch(): the file is then read whole and played from memory
  async failed(p) {
    const t = this.cur; if (!t || t.p !== p) return;
    if (!t.again) { t.again = true; try { const r = await fetch(t.list[t.idx]); if (!r.ok) throw new Error(r.status); t.list[t.idx] = URL.createObjectURL(await r.blob()); if (this.cur === t) { p.el.src = t.list[t.idx]; await p.el.play(); } return; } catch { /* no such file */ } }
    this.errors = (this.errors || 0) + 1; this.lastError = t.list[t.idx]; this.drop(t);
  }
  fadeOut() { for (const t of this.fading) t.target = 0; this.cur = null; this.tick(); }
  stopAll() { for (const t of [...this.fading]) this.drop(t); clearInterval(this.timer); this.timer = 0; }
  apply() { for (const t of this.fading) this.level(t.p, Math.max(0, Math.min(1, t.vol * VOLUME * this.duck))); }
  level(p, v) {
    if (!this.deaf) { p.el.volume = v; return; }
    const ctx = this.horn && this.horn.ctx; if (!ctx) return;
    if (!p.gain) { p.gain = ctx.createGain(); p.gain.gain.value = 0; ctx.createMediaElementSource(p.el).connect(p.gain).connect(ctx.destination); }
    p.gain.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
  }
  tick() {
    if (this.timer) return; let at = performance.now();
    this.timer = setInterval(() => {
      const now = performance.now(), dt = Math.min(0.5, (now - at) / 1000); at = now; if (this.hidden) return;   // the clock, not the count of the steps: a busy phone skips some
      for (const t of this.fading) {
        t.vol += Math.sign(t.target - t.vol) * Math.min(Math.abs(t.target - t.vol), dt / FADE);
        // the end of a track: the next one of this section comes in while this one goes out
        if (t === this.cur && t.p.el.duration && t.p.el.duration - t.p.el.currentTime < FADE + 0.2 && !t.done) { t.done = true; this.startNext(t.kind); }
      }
      this.apply();
      for (const t of this.fading) if ((t.target === 0 && t.vol <= 0.001) || (t !== this.cur && t.p.el.ended)) this.drop(t);
      if (!this.fading.length) { clearInterval(this.timer); this.timer = 0; }
    }, 100);
  }
}
