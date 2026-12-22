// The sounds of the man on foot (0.26.0), made by code: the roar of the jetpack and the steps. They use the horn's audio context (opened by the first tap).
export class FootSound {
  constructor(horn) { this.horn = horn; this.jet = null; }
  start() {
    const ctx = this.horn.ctx; if (!ctx || this.jet) return !!this.jet;
    const n = ctx.sampleRate * 2, buf = this.noise = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = (b + 0.05 * w) / 1.05; d[i] = b * 6 + w * 0.12; }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = buf; src.loop = true; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0; src.connect(f).connect(g).connect(ctx.destination); src.start(); this.jet = { f, g }; return true;
  }
  update(thrust, boost) { if (!this.start()) return; const T = this.horn.ctx.currentTime, on = thrust > 0.04 && !this.horn.muted; this.jet.g.gain.setTargetAtTime(on ? 0.05 + 0.13 * thrust : 0, T, 0.06); this.jet.f.frequency.setTargetAtTime(380 + 900 * thrust + (boost ? 900 : 0), T, 0.08); }
  step(k = 1) {
    if (!this.start() || this.horn.muted) return; const ctx = this.horn.ctx, T = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = 260 + Math.random() * 160; f.Q.value = 0.9;
    g.gain.setValueAtTime(0.1 * k, T); g.gain.exponentialRampToValueAtTime(0.0008, T + 0.09 + 0.05 * k); s.connect(f).connect(g).connect(ctx.destination); s.start(T, Math.random() * 1.5, 0.2);
  }
  stop() { if (this.jet) this.jet.g.gain.setTargetAtTime(0, this.horn.ctx.currentTime, 0.05); }
}
