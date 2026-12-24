// Sound files of Crazy Tuk (the owner's decision of 2026-10-08: real recordings instead of synthesis). One manifest,
// assets/audio/manifest.json, says which file is which sound; a sound without a file is simply silent, so the game runs with an
// empty manifest. Effects and loops are decoded into the shared AudioContext (the horn's, unlocked by the first tap); music is
// streamed by music.js. Formats: AAC in .m4a (plays everywhere a phone browser plays); see assets/audio/README.md.
//
// manifest: {
//   "sfx":   { "hit.light": ["sfx/hit1.m4a", "sfx/hit2.m4a"], "tourist.cheer": [...], "horn": [...], ... },   // one-shots, a random variant each time
//   "loops": { "engine": { "file": "loops/engine.m4a", "kmh": [0, 150], "rate": [0.7, 1.9], "gain": [0.35, 0.7] }, ... },   // see arcadeSound.js
//   "music": { "menu": "music/menu.m4a", "drive": ["music/drive-1.m4a", "music/drive-2.m4a"] },
//   "gain": { "horn": 1, "gate.exact": 0.55, ... },   // the level of a one-shot slot (default 1)
//   "credits": ["Назва: автор, ліцензія, посилання", ...], "attribution": [{ title, author, license, url }]   // the CC BY works, shown in the credits line
// }
export class SoundBank {
  constructor(horn, base = 'assets/audio/') {
    this.horn = horn; this.base = base; this.manifest = { sfx: {}, loops: {}, music: {}, credits: [] };
    this.buffers = new Map(); this.loading = null; this.loaded = false; this.master = null; this.muted = false;
    this.stats = { decoded: 0, failed: [], plays: {}, blocked: {} };   // for «Діагностика → звіт» (0.19.1): what was decoded, what was played, what was refused and why
  }

  // reads the manifest (once); decoding starts when the audio context exists
  async init(version = '') {
    try {
      const r = await fetch(`${this.base}manifest.json${version ? '?v=' + version : ''}`, { cache: 'no-store' });
      if (r.ok) this.manifest = { sfx: {}, loops: {}, music: {}, credits: [], ...(await r.json()) };
    } catch (e) { /* no manifest: a silent game */ }
    return this.manifest;
  }
  get ctx() { return this.horn && this.horn.ctx; }
  get credits() { return this.manifest.credits || []; }
  get attribution() { return this.manifest.attribution || []; }
  get music() { return this.manifest.music || {}; }
  has(name) { return !!(this.manifest.sfx[name] && this.manifest.sfx[name].length); }
  // the slot can sound right now: a file of it is decoded and the context runs (has() only says the manifest lists one)
  ready(name) { const ctx = this.ctx, list = this.manifest.sfx[name]; return !!(ctx && ctx.state === 'running' && this.master && list && list.some((f) => this.buffers.has(f))); }
  hasLoop(name) { return !!(this.manifest.loops[name] && this.manifest.loops[name].file); }

  // decode every effect and loop (call when the context runs; safe to call again)
  prepare() {
    const ctx = this.ctx;
    if (!ctx || this.loading) return this.loading;
    const files = new Set();
    for (const list of Object.values(this.manifest.sfx)) for (const f of list) files.add(f);
    for (const l of Object.values(this.manifest.loops)) if (l.file) files.add(l.file);
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 1; this.master.connect(ctx.destination);
    this.loading = Promise.all([...files].map(async (f) => {
      try { const r = await fetch(this.base + f); if (!r.ok) throw new Error(r.status); this.buffers.set(f, await ctx.decodeAudioData(await r.arrayBuffer())); this.stats.decoded++; }
      catch (e) { this.stats.failed.push(`${f}: ${e.message}`); console.warn(`audio ${f}: ${e.message}`); }
    })).then(() => { this.loaded = true; });
    return this.loading;
  }
  // one line for the diagnostics report
  report() {
    const ctx = this.ctx, s = this.stats, files = new Set(); for (const l of Object.values(this.manifest.sfx)) for (const f of l) files.add(f); for (const l of Object.values(this.manifest.loops)) if (l.file) files.add(l.file);
    const plays = Object.entries(s.plays).map(([k, n]) => `${k} ×${n}`).join(', ') || 'нічого не грало';
    const blocked = Object.entries(s.blocked).map(([k, n]) => `${k} ×${n}`).join(', ');
    return `контекст ${ctx ? ctx.state + (ctx.sampleRate ? ' ' + ctx.sampleRate + ' Гц' : '') : 'немає'} · вимкнено: ${this.muted ? 'так' : 'ні'} · файлів у маніфесті ${files.size}, розкодовано ${s.decoded}${s.failed.length ? ', не розкодовано ' + s.failed.length + ' (' + s.failed.join('; ') + ')' : ''} · грало: ${plays}${blocked ? ' · відмовлено: ' + blocked : ''}`;
  }
  setMuted(m) { this.muted = !!m; if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.05); }

  // a one-shot: opts { gain, rate, variant: the number of the file, else a random one }. Returns the source or null (no file / not ready / muted)
  play(name, { gain = 1, rate = 1, variant = null } = {}) {
    const ctx = this.ctx, list = this.manifest.sfx[name];
    const why = !list || !list.length ? 'no-file' : !ctx ? 'no-context' : ctx.state !== 'running' ? 'context-' + ctx.state : !this.master ? 'not-prepared' : this.muted ? 'muted' : null;
    if (why) { this.stats.blocked[name + ':' + why] = (this.stats.blocked[name + ':' + why] || 0) + 1; return null; }
    const ok = list.filter((f) => this.buffers.has(f));   // a variant that failed to decode is skipped, not played as silence
    if (!ok.length) { this.stats.blocked[name + ':not-decoded'] = (this.stats.blocked[name + ':not-decoded'] || 0) + 1; return null; }
    this.stats.plays[name] = (this.stats.plays[name] || 0) + 1;
    const buf = this.buffers.get(variant == null ? ok[Math.floor(Math.random() * ok.length)] : this.buffers.has(list[variant % list.length]) ? list[variant % list.length] : ok[0]);
    const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.value = gain * ((this.manifest.gain && this.manifest.gain[name]) ?? 1);   // manifest.gain: the level of the slot (the horn and the tourists loud, the chimes quieter)
    src.connect(g).connect(this.master); src.start();
    return src;
  }

  // a loop that runs all the time at gain 0 and is steered by setGain / setRate; null when the file is missing
  loop(name) {
    const ctx = this.ctx, cfg = this.manifest.loops[name];
    if (!ctx || !this.master || !cfg || !cfg.file) return null;
    const buf = this.buffers.get(cfg.file); if (!buf) return null;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const g = ctx.createGain(); g.gain.value = 0; src.connect(g).connect(this.master); src.start();
    return { src, g, cfg, setGain: (v, tc = 0.12) => g.gain.setTargetAtTime(v, ctx.currentTime, tc), setRate: (v, tc = 0.08) => src.playbackRate.setTargetAtTime(v, ctx.currentTime, tc), stop: () => { try { src.stop(); } catch (e) { /* stopped */ } } };
  }
}
