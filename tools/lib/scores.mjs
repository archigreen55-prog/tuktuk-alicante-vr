// The notes of the game's music for tools/make-music.mjs. A bar has 16 steps; a tune is written as "note steps note steps ... | next bar", r is a rest.
// Chords are the six strings of a guitar, low to high: near the head of the neck, and higher up for the second guitar.
const CHORD = {
  Am: [[null, 45, 52, 57, 60, 64], [45, 52, 57, 60, 64, 69], 33], G: [[43, 47, 50, 55, 59, 67], [43, 50, 55, 59, 62, 67], 31], F: [[41, 48, 53, 57, 60, 64], [null, 53, 60, 65, 69, 72], 29], E: [[40, 47, 52, 56, 59, 64], [null, 52, 59, 64, 68, 71], 28],
  C: [[null, 48, 52, 55, 60, 64], [null, 48, 55, 60, 64, 67], 36], D: [[null, 45, 50, 57, 62, 66], [null, 50, 57, 62, 66, 69], 38], Em: [[40, 47, 52, 55, 59, 64], [null, 52, 59, 64, 67, 71], 28], Bm: [[null, 47, 54, 59, 62, 66], [47, 54, 59, 62, 66, 71], 35],
  A: [[null, 45, 52, 57, 61, 64], [45, 52, 57, 61, 64, 69], 33], Ac: [[null, 49, 52, 57, 61, 64], [null, 49, 57, 61, 64, 69], 37], Fs: [[42, 49, 52, 58, 61, 66], [null, 49, 58, 61, 64, 70], 30], G7: [[43, 47, 50, 55, 59, 65], [43, 50, 53, 59, 62, 67], 31],
};
const WHITE = [0, 2, 4, 5, 7, 9, 11];   // C major: Rumba del Tuk stands in A minor, the same keys
const tones = (chord) => new Set(CHORD[chord][0].filter((n) => n !== null).map((n) => n % 12));
// the second voice: a third below in the scale of the key; a note that is held goes to the nearest tone of the chord under it
function below(h, key, chord) {
  const s = h.n - key; let o = Math.floor(s / 12), k = s - o * 12, i = WHITE.indexOf(k); if (i < 0) i = WHITE.indexOf(k - 1); i -= 2; if (i < 0) { i += 7; o--; } const m = key + o * 12 + WHITE[i], T = tones(chord);
  return h.len < 3 || T.has(m % 12) ? m : [m - 1, m + 1, m - 2, m - 3].find((v) => T.has(v % 12)) ?? m;
}

// a band for one tune: it knows the time, the chords of every bar, and how each player likes to play
class Band {
  constructor(T, { bpm, bars, tail = 4, swing = 0.06, chords }) {
    this.T = T; this.S = 60 / bpm / 4; this.swing = swing; this.chords = chords; this.len = Math.round((bars * 16 * this.S + tail) * T.SR); this.g = [[], []]; this.tap = [[], []]; this.lead = []; this.second = []; this.b = []; this.c = []; this.p = []; this.k = []; this.s = []; this.h = [[], []]; this.w = []; this.pad = []; this.turn = 0;
  }
  at(step) { const i = Math.floor(step), f = step - i, on = (k) => (k + (k % 2 ? this.swing : 0)) * this.S; return on(i) + f * (on(i + 1) - on(i)) + 0.03; }
  bars(from, to, f) { for (let b = from; b < to; b++) f(b, this.chords[b % this.chords.length], b - from); }

  // one stroke over the strings: down, up, a slap that stops them, or a fan of the fingers
  stroke(who, step, chord, kind, v = 1, ring = 1.1) {
    const { spread } = this.T, t = this.at(step) + spread(0.0035), str = CHORD[chord][who].map((n, k) => [k, n]).filter((s) => s[1] !== null), G = this.g[who];
    if (kind === 'X') { for (const [k] of str) G.push({ t: t + k * 0.001, str: k, n: null, ring: 0.045 }); this.tap[who].push({ t, v: v * 0.5 }); return; }
    if (kind === 'R') { [0, 0.75, 1.5, 2.25, 3].forEach((d, i) => this.stroke(who, step + d, chord, i % 2 ? 'U' : 'D', v * (0.6 + i * 0.1), ring)); return; }
    const list = kind === 'D' ? str : kind === 'd' ? str.slice(0, 4) : kind === 'U' ? str.slice(-4).reverse() : str.slice(-3).reverse(), gap = (kind === 'D' ? 0.0085 : 0.0065) * (1 + spread(0.2));
    list.forEach(([k, n], i) => G.push({ t: t + i * gap, str: k, n, v: v * (kind === 'D' || kind === 'U' ? 0.8 : 0.5) * (1 + spread(0.12)) * (1 - i * 0.03), ring }));
  }
  // a bar of strumming, a letter for every step: D d U u X R, . = nothing
  strum(who, bar, chord, pattern, v = 1, ring) { [...pattern.replace(/ /g, '')].forEach((c, i) => { if (c !== '.') this.stroke(who, bar * 16 + i, chord, c, v, ring); }); }
  // picking the strings of a chord one by one: 0 = its lowest string, 9 = its fifth in the bass, 3 4 5 = the thin ones
  pick(who, bar, chord, pattern, v = 1, ring = 2.4) {
    const C = CHORD[chord][who], low = C.findIndex((n) => n !== null); [...pattern.replace(/ /g, '')].forEach((c, i) => { if (c === '.') return; const k = c === '0' ? low : c === '9' ? low + 1 : +c; this.g[who].push({ t: this.at(bar * 16 + i) + this.T.spread(0.005), str: k, n: C[k], v: v * (c === '0' ? 0.85 : 0.62) * (1 + this.T.spread(0.1)), ring }); });
  }
  // the notes of a tune -> [{ t, d, n, v, step, len, bar }]
  tune(text, from, { up = 0, v = 1 } = {}) {
    const out = []; text.trim().split('|').forEach((bar, b) => { const w = bar.trim().split(/\s+/); let st = 0; for (let i = 0; i < w.length; i += 2) { const len = +w[i + 1]; if (w[i] !== 'r') { const step = (from + b) * 16 + st, t = this.at(step); out.push({ t, d: this.at(step + len) - t, n: this.T.midi(w[i]) + up, v: v * (st % 8 === 0 ? 1 : st % 2 ? 0.84 : 0.9) * (1 + this.T.spread(0.05)), step, len, bar: from + b }); } st += len; } if (st !== 16) throw new Error(`bar ${b + 1} has ${st} steps: ${bar}`); });
    return out;
  }
  // the solo guitar: every note on the next string, the one before is stopped by the finger that leaves it; long notes tremble
  solo(notes, { to = this.lead, tremolo = true, v = 1, key = null } = {}) {
    for (const h of notes) {
      const n = key === null ? h.n : below(h, key, this.chords[h.bar % this.chords.length]), hits = tremolo && h.len >= 6 ? h.len : 1;
      for (let i = 0; i < hits; i++) { const k = 3 + (this.turn++ % 3), t = i ? this.at(h.step + i) : h.t; if (i === 0) for (let j = 3; j < 6; j++) if (j !== k) to.push({ t: t + 0.012, str: j, n: null, ring: 0.09 }); to.push({ t: t + 0.0001 * k, str: i ? to[to.length - 1].str : k, n, v: v * h.v * (i ? 0.52 + 0.1 * (i % 2 ? 0 : 1) : 0.95), ring: 1.9 }); }
    }
  }
  blow(notes, { second = false, key = 60, v = 1 } = {}) { for (const h of notes) { this.h[0].push({ ...h, v: v * h.v }); this.h[1].push({ ...h, n: second ? below(h, key, this.chords[h.bar % this.chords.length]) : h.n, v: v * h.v * 0.82 }); } }
  bassline(bar, chord, pattern, next) {   // R root, F fifth, O octave, N a step before the next root
    const r = CHORD[chord][2], to = CHORD[next || chord][2]; [...pattern.replace(/ /g, '')].forEach((c, i) => { if (c === '.') return; const n = c === 'R' ? r : c === 'F' ? r + (r > 33 ? -5 : 7) : c === 'O' ? r + 12 : to + (to > r ? -1 : to < r ? 2 : 7); this.b.push({ t: this.at(bar * 16 + i), n, v: c === 'R' ? 1 : 0.8 }); });
  }
  // a letter for every step. cajon: B b = low, S s g = slap, softer, ghost; hands: P p = open, cupped; castanets: C c; shaker: 1-9 its strength
  beat(bar, { box = '', hands = '', wood = '', shake = '' }) {
    const each = (text, f) => [...text.replace(/ /g, '')].forEach((c, i) => { if (c !== '.') f(c, this.at(bar * 16 + i) + this.T.spread(0.002)); });
    each(box, (c, t) => this.c.push({ t, k: 'Bb'.includes(c) ? 'low' : 'slap', v: { B: 1, b: 0.55, S: 0.95, s: 0.55, g: 0.2 }[c] * (1 + this.T.spread(0.08)) })); each(hands, (c, t) => this.p.push({ t, v: (c === 'P' ? 0.95 : 0.5) * (1 + this.T.spread(0.1)) }));
    each(wood, (c, t) => { if (c === 'C') this.k.push({ t, v: 1, k: 0 }); else for (let i = 0; i < 2; i++) this.k.push({ t: t + i * this.S * 0.5, v: 0.5 + 0.12 * i, k: i }); }); each(shake, (c, t) => this.s.push({ t: t - 0.012, v: +c / 9 }));
  }
  hold(bar, bars, chord, oct = 12) { const C = CHORD[chord][1].filter((n) => n !== null).slice(0, 4); this.pad.push({ t: this.at(bar * 16), d: bars * 16 * this.S - 0.1, notes: C.map((n) => (n < 55 ? n + oct : n)) }); }

  desk(L) {   // L: how loud each player is
    const T = this.T, d = new T.Desk(this.len), n = this.len, by = (l) => l.sort((a, b) => a.t - b.t), nylon = { dull: 0.3, ring: 2.4, at: 0.16, hard: 0.55 };
    if (this.g[0].length) d.add(T.guitar(n, by(this.g[0]), this.tap[0], nylon), L.g, -0.55, 0.1); if (this.g[1].length) d.add(T.guitar(n, by(this.g[1]), this.tap[1], { ...nylon, dull: 0.27, at: 0.13 }), L.g - 1, 0.6, 0.1);
    if (this.lead.length) d.add(T.guitar(n, by(this.lead), [], { dull: 0.27, ring: 2.8, at: 0.13, hard: 0.6, nail: 0.28 }), L.lead, 0.05, 0.2); if (this.second.length) d.add(T.guitar(n, by(this.second), [], { dull: 0.28, ring: 2.6, at: 0.15, hard: 0.55, nail: 0.28 }), L.lead - 4, -0.2, 0.2);
    if (this.b.length) d.add(T.bass(n, by(this.b)), L.b, 0, 0.02); if (this.c.length) d.add(T.cajon(n, this.c), L.c, 0, 0.09); if (this.p.length) d.add(T.palmas(n, this.p), L.p, 0, 0.3); if (this.k.length) d.add(T.castanets(n, this.k), L.k, 0.4, 0.25); if (this.s.length) d.add(T.shaker(n, this.s), L.s, -0.35, 0.08);
    if (this.h[0].length) { d.add(T.brass(n, this.h[0], 4), L.h, -0.22, 0.24); d.add(T.brass(n, this.h[1], -5), L.h - 2, 0.3, 0.24); } if (this.w.length) d.add(T.whistle(n, this.w), L.w, 0.08, 0.32);
    if (this.pad.length) d.add([T.bed(n, this.pad, -1), T.bed(n, this.pad, 1)], L.pad, 0, 0.25); return d;
  }
}

// ---- Rumba del Tuk: A minor, the four chords that come down the stairs -----------------------------------------------------------------------------------------
function rumba(T) {
  const four = ['Am', 'G', 'F', 'E'], up = ['F', 'G', 'C', 'Am', 'F', 'G', 'E', 'E'], chords = [...four, ...four, ...four, ...four, ...four, ...up, ...four, ...four, ...up, 'Am', 'Am', 'F', 'E', ...up, ...four, 'Am'], B = new Band(T, { bpm: 122, bars: 60, tail: 4.2, chords });
  const A = `e5 3 e5 3 d5 2 c5 2 d5 2 e5 4 | d5 3 d5 3 c5 2 b4 2 c5 2 d5 4 | c5 3 c5 3 b4 2 a4 2 b4 2 c5 4 | b4 3 g#4 3 b4 2 e5 6 r 2 |
    e5 3 e5 3 f5 2 e5 2 d5 2 c5 4 | d5 3 d5 3 e5 2 d5 2 c5 2 b4 4 | c5 2 a4 2 c5 2 f5 2 e5 2 d5 2 c5 2 d5 2 | e5 3 f5 1 e5 2 d5 2 c5 2 b4 2 g#4 2 r 2`;
  const C = `c5 3 c5 3 c5 2 d5 4 c5 4 | d5 3 d5 3 d5 2 e5 4 d5 4 | e5 3 e5 3 e5 2 f5 4 e5 4 | c5 8 r 2 e5 2 d5 2 c5 2 | a4 3 c5 3 f5 2 e5 4 d5 4 | b4 3 d5 3 g5 2 f5 4 e5 4 | e5 6 f5 2 e5 4 d5 4 | e5 10 r 6`;
  const RUN = `a4 1 b4 1 c5 1 d5 1 e5 1 d5 1 c5 1 b4 1 a4 1 b4 1 c5 1 a4 1 e5 4 | g4 1 a4 1 b4 1 c5 1 d5 1 c5 1 b4 1 a4 1 g4 1 a4 1 b4 1 g4 1 d5 4 | f4 1 g4 1 a4 1 b4 1 c5 1 b4 1 a4 1 g4 1 f4 1 g4 1 a4 1 f4 1 c5 4 | e4 1 f4 1 g#4 1 a4 1 b4 1 a4 1 g#4 1 f4 1 e4 4 r 4 |
    a4 1 c5 1 e5 1 a5 1 e5 1 c5 1 a4 1 c5 1 e5 1 a5 1 e5 1 c5 1 a5 4 | g4 1 b4 1 d5 1 g5 1 d5 1 b4 1 g4 1 b4 1 d5 1 g5 1 d5 1 b4 1 g5 4 | f4 1 a4 1 c5 1 f5 1 c5 1 a4 1 f4 1 a4 1 c5 1 f5 1 c5 1 a4 1 f5 4 | e5 1 f5 1 e5 1 d5 1 c5 1 b4 1 a4 1 g#4 1 f4 1 e4 1 f4 1 g#4 1 b4 2 e5 2`;
  const full = 'D.uU X.Du D.uU X.Du', high = 'D..U X.D. D..U X.Du', walk = 'R.....F. R..F..N.';
  B.bars(0, 60, (b, ch) => { if (b >= 44 && b < 47) return; if (b === 59 || b === 47) { B.stroke(0, b * 16, ch, 'D', 0.9); B.stroke(0, b * 16 + 6, ch, 'D', 0.8); B.stroke(0, b * 16 + 11.5, ch, 'R', 1); B.stroke(1, b * 16 + 11.5, ch, 'R', 0.9); return; } B.strum(0, b, ch, full, b < 2 ? 0.8 : 1); if (b >= 4) B.strum(1, b, ch, high, b < 20 ? 0.75 : 1); });
  B.bars(4, 60, (b, ch) => { if (b < 44 || b >= 48) B.bassline(b, ch, walk, chords[b + 1]); });
  B.bars(2, 60, (b, ch, i) => {
    const loud = (b >= 20 && b < 28) || (b >= 36 && b < 44) || b >= 48, end = b % 8 === 3 || b === 47 || b === 59; if (b >= 44 && b < 47) return;
    B.beat(b, { box: b < 4 ? (b === 3 ? '.... .... gsgs sSsS' : '') : end ? 'B.g. S.bg B.gs SsSS' : 'B.g. S.bg b.gb S.bg', hands: b < 4 ? '..p. ..p. ..p. ..p.' : loud ? 'p..P ..P. p..P ..P.' : '..p. ..p. ..p. ..p.', wood: end ? 'C.C. ..C. .... cccc' : loud ? 'C..C ..C. ...C ..C.' : '', shake: loud ? '5273 5273 5273 5273' : '' });
  });
  // the stop: the guitars strike together, the hands answer
  for (const b of [44, 45, 46]) { const ch = chords[b]; for (const s of [0, 3, 6]) { B.stroke(0, b * 16 + s, ch, 'D', 1, 0.8); B.stroke(1, b * 16 + s, ch, 'D', 1, 0.8); B.b.push({ t: B.at(b * 16 + s), n: CHORD[ch][2], v: 1 }); } B.stroke(0, b * 16 + 8, ch, 'X', 0.9); B.stroke(1, b * 16 + 8, ch, 'X', 0.9); B.beat(b, { box: 'B..B ..S. .... ..g.', hands: '.... .... P.PP .PP.', wood: '.... .... .... cC..' }); }
  B.beat(47, { hands: 'P.P. P.P. PPPP PPPP' }); B.b.push({ t: B.at(47 * 16), n: 28, v: 1 }, { t: B.at(47 * 16 + 8), n: 40, v: 0.9 });
  B.solo(B.tune(A, 4)); B.solo(B.tune(A, 12)); B.solo(B.tune(A, 12), { to: B.second, key: 60, v: 0.9 }); B.solo(B.tune(RUN, 28), { v: 1.05 }); const last = B.tune(A.split('|').slice(0, 4).join('|'), 56); B.solo(last); B.solo(last, { to: B.second, key: 60, v: 0.9 }); B.blow(last, { second: true, v: 0.8 });
  for (const b of [20, 36, 48]) { const c = B.tune(C, b); B.blow(c, { second: b > 20 }); if (b === 48) B.solo(c, { v: 0.9 }); B.bars(b, b + 8, (x, ch) => B.hold(x, 1, ch)); } const answer = 'r 16 | r 16 | r 16 | r 8 a5 1 g5 1 e5 1 d5 1 c5 1 a4 1 e5 2 | r 16 | r 16 | r 16 | r 8 e5 1 f5 1 g#5 1 b5 1 a5 1 g#5 1 f5 1 e5 1'; B.solo(B.tune(answer, 36), { v: 0.9 });
  // the last chord rings into the next piece
  for (const w of [0, 1]) B.stroke(w, 960, 'Am', 'R', 1, 3.2); B.b.push({ t: B.at(960), n: 33, v: 1, ring: 3 }); B.beat(60, { box: 'B... ....', hands: 'P... ....', wood: 'C... ....' }); B.blow([{ t: B.at(960), d: 0.5, n: 69, v: 0.9, bar: 60 }], { second: true });
  return B.desk({ g: -22, lead: -20.5, b: -22.5, c: -22, p: -27, k: -33, s: -36, h: -24.5, pad: -28 });
}

// ---- Tardes en la Explanada: D major, the evening by the sea; a guitar begins, somebody whistles along ----------------------------------------------------------
function evening(T) {
  const verse = ['D', 'Ac', 'Bm', 'G', 'D', 'A', 'G', 'A'], chords = ['D', 'G', 'D', 'A', ...verse, ...verse, 'Em', 'Fs', 'Bm', 'G', 'Em', 'A', 'D', 'A', ...verse, 'D', 'G', 'A', 'D', 'D'], B = new Band(T, { bpm: 92, bars: 40, tail: 4.6, swing: 0.1, chords });
  const V = `f#5 6 e5 2 d5 4 a4 4 | e5 6 d5 2 c#5 4 a4 4 | d5 6 c#5 2 b4 4 d5 4 | b4 8 a4 4 r 4 | a4 2 d5 2 f#5 4 a5 6 f#5 2 | e5 6 f#5 2 e5 8 | d5 4 b4 4 d5 4 g5 4 | f#5 4 e5 8 r 4`;
  const M = `g5 6 f#5 2 e5 4 g5 4 | f#5 6 e5 2 c#5 4 a#4 4 | b4 4 d5 4 f#5 4 b5 4 | a5 6 g5 2 d5 8 | e5 4 g5 4 b5 4 a5 4 | a5 6 g5 2 e5 4 c#5 4 | d5 12 r 4 | r 16`;
  const roll = '0.3.4.5. 9.3.5.4.', soft = '..d. X..u ..d. X.du';
  B.bars(0, 40, (b, ch) => { if (b === 39) return; B.pick(0, b, ch, b % 8 === 7 ? '0.3.4.5. 0.543.4.' : roll, b < 4 ? 0.9 : 0.8); if (b >= 12) B.strum(1, b, ch, soft, 0.62, 0.8); });
  B.bars(4, 39, (b, ch) => B.bassline(b, ch, b % 2 ? 'R.....F. R.....N.' : 'R.....R. F.....N.', chords[b + 1]));
  B.bars(8, 39, (b) => B.beat(b, { box: b < 12 ? 'b... g... ..b. g...' : b % 8 === 3 ? 'B... s..g ..b. s.ss' : 'B... s..g ..b. s..g', hands: b >= 20 && b < 28 ? '.... p... .... p.p.' : '', shake: b >= 12 ? '4152 4152 4152 4152' : '' }));
  B.solo(B.tune(V, 4, { up: -12 }), { tremolo: false }); for (const [from, text] of [[12, V], [20, M], [28, V]]) B.w.push(...B.tune(text, from)); B.solo(B.tune(V, 28, { up: -12 }), { tremolo: false, v: 0.8 });
  B.solo(B.tune(`r 16 | r 16 | r 8 d5 2 e5 2 f#5 2 a5 2`, 1, { up: -12 }), { tremolo: false }); B.solo(B.tune('r 8 a5 2 g5 2 f#5 2 e5 2 | d5 2 e5 2 c#5 2 a4 2 b4 2 c#5 2 e5 2 g5 2', 26, { up: -12 }), { tremolo: false }); B.w.push(...B.tune('f#5 6 e5 2 d5 4 a4 4 | b4 6 a4 2 g4 4 b4 4 | a4 4 b4 4 c#5 4 e5 4 | d5 14 r 2', 36));
  B.bars(20, 39, (b, ch) => B.hold(b, 1, ch, 12)); B.bars(12, 20, (b, ch) => { if (b % 2 === 0) B.hold(b, 1, ch, 12); });
  B.pick(0, 39, 'D', '0.3.4.5. 4.3.0...', 0.8, 3.4); for (const w of [0, 1]) B.stroke(w, 640, 'D', 'D', 0.7, 3.6); B.b.push({ t: B.at(39 * 16), n: 38, v: 0.8, ring: 3 }, { t: B.at(640), n: 26 + 12, v: 0.9, ring: 3.4 });
  return B.desk({ g: -21, lead: -20.5, b: -23.5, c: -26, p: -33, k: -36, s: -37, w: -22, h: -30, pad: -29 });
}

// ---- Fiesta en la Rambla: G major, the bright one ------------------------------------------------------------------------------------------------------------------
function fiesta(T) {
  const verse = ['G', 'Em', 'Am', 'D'], song = ['C', 'D', 'Bm', 'Em', 'C', 'D', 'G', 'G'], chords = ['G', 'Em', 'Am', 'D', ...verse, ...verse, ...verse, ...verse, ...song, ...verse, ...verse, ...song, 'Em', 'Em', 'Am', 'D', ...song, 'G', 'Em', 'Am', 'D', 'G'], B = new Band(T, { bpm: 128, bars: 60, tail: 4.2, chords });
  const A = `b4 3 b4 3 a4 2 b4 2 d5 2 b4 4 | g4 3 g4 3 f#4 2 g4 2 b4 2 g4 4 | a4 3 a4 3 g4 2 a4 2 c5 2 e5 4 | d5 3 c5 3 a4 2 b4 4 a4 4 | b4 3 b4 3 a4 2 b4 2 d5 2 g5 4 | e5 3 d5 3 b4 2 d5 2 b4 2 g4 4 | a4 2 c5 2 e5 2 a5 2 g5 2 e5 2 c5 2 a4 2 | f#5 3 e5 3 d5 2 a4 6 r 2`;
  const C = `e5 6 g5 2 e5 4 c5 4 | f#5 6 a5 2 f#5 4 d5 4 | d5 3 f#5 3 b5 2 a5 4 f#5 4 | g5 8 r 2 e5 2 f#5 2 g5 2 | c5 3 e5 3 g5 2 a5 4 g5 4 | f#5 3 a5 3 d5 2 f#5 4 e5 4 | d5 6 e5 2 d5 4 b4 4 | g4 10 r 6`;
  const RUN = `g4 1 b4 1 d5 1 g5 1 b5 1 g5 1 d5 1 b4 1 g4 1 b4 1 d5 1 g5 1 b5 4 | e4 1 g4 1 b4 1 e5 1 g5 1 e5 1 b4 1 g4 1 e4 1 g4 1 b4 1 e5 1 g5 4 | a4 1 b4 1 c5 1 d5 1 e5 1 d5 1 c5 1 b4 1 a4 1 c5 1 e5 1 a5 1 c6 4 | d5 1 e5 1 f#5 1 g5 1 a5 1 g5 1 f#5 1 e5 1 d5 1 c5 1 a4 1 f#4 1 a4 4 |
    b4 2 d5 1 b4 1 g5 2 d5 1 b4 1 d5 2 g5 1 d5 1 b5 4 | g4 2 b4 1 g4 1 e5 2 b4 1 g4 1 b4 2 e5 1 b4 1 g5 4 | c5 1 e5 1 a5 1 e5 1 c5 1 e5 1 a5 1 e5 1 c5 1 e5 1 a5 1 b5 1 c6 4 | a5 1 g5 1 f#5 1 e5 1 d5 1 e5 1 f#5 1 g5 1 a5 2 f#5 2 d5 2 r 2`;
  const full = 'D.uU X.Du .uDu X.Du', high = 'D..U X.D. ..DU X.Du', walk = 'R..R..F. O..F..N.';
  B.bars(0, 60, (b, ch) => { if (b >= 44 && b < 47) return; if (b === 59 || b === 47) { B.stroke(0, b * 16, ch, 'D', 0.9); B.stroke(0, b * 16 + 6, ch, 'D', 0.8); B.stroke(0, b * 16 + 11.5, ch, 'R', 1); B.stroke(1, b * 16 + 11.5, ch, 'R', 0.9); return; } B.strum(0, b, ch, full, b < 2 ? 0.8 : 1); if (b >= 4) B.strum(1, b, ch, high, b < 20 ? 0.75 : 1); });
  B.bars(4, 60, (b, ch) => { if (b < 44 || b >= 48) B.bassline(b, ch, walk, chords[b + 1]); });
  B.bars(1, 60, (b) => {
    const loud = (b >= 20 && b < 28) || (b >= 36 && b < 44) || b >= 48, end = b % 8 === 3 || b === 47 || b === 59; if (b >= 44 && b < 47) return;
    B.beat(b, { box: b < 4 ? (b === 3 ? '.... .... gsgs sSsS' : '') : end ? 'B..b S.b. B.gs SsSS' : 'B..b S.b. B.gb S.bg', hands: b < 4 ? 'p.p. p.p. p.p. p.p.' : loud ? 'P..P ..P. ..P. P...' : 'p..p ..p. ..p. p...', wood: end ? 'C.C. C... .... cccc' : loud ? 'C..C ..C. ..C. C...' : '', shake: loud || b >= 12 ? '5273 5273 5273 5273' : '' });
  });
  for (const b of [44, 45, 46]) { const ch = chords[b]; for (const s of [0, 3, 6]) { B.stroke(0, b * 16 + s, ch, 'D', 1, 0.8); B.stroke(1, b * 16 + s, ch, 'D', 1, 0.8); B.b.push({ t: B.at(b * 16 + s), n: CHORD[ch][2], v: 1 }); } B.stroke(0, b * 16 + 8, ch, 'X', 0.9); B.stroke(1, b * 16 + 8, ch, 'X', 0.9); B.beat(b, { box: 'B..B ..S. .... ..g.', hands: '.... .... P.PP .PP.', wood: '.... .... .... cC..' }); }
  B.beat(47, { hands: 'P.P. P.P. PPPP PPPP' }); B.b.push({ t: B.at(47 * 16), n: 38, v: 1 }, { t: B.at(47 * 16 + 8), n: 38, v: 0.9 });
  B.solo(B.tune(A, 4)); const again = B.tune(A, 12); B.solo(again, { v: 0.9 }); B.w.push(...B.tune(A, 12, { up: 12 }).map((h) => ({ ...h, d: h.d * 0.86 }))); B.solo(B.tune(RUN, 28), { v: 1.05 }); const last = B.tune(A.split('|').slice(0, 4).join('|'), 56); B.solo(last); B.blow(last, { second: true, key: 67, v: 0.8 });
  for (const b of [20, 36, 48]) { const c = B.tune(C, b); B.blow(c, { second: b > 20, key: 67 }); if (b === 48) B.solo(c, { v: 0.9 }); B.bars(b, b + 8, (x, ch) => B.hold(x, 1, ch)); } B.solo(B.tune('r 16 | r 16 | r 16 | r 8 b5 1 a5 1 g5 1 f#5 1 e5 1 d5 1 b4 2 | r 16 | r 16 | r 16 | r 8 d5 1 e5 1 g5 1 a5 1 b5 1 a5 1 g5 1 d5 1', 36), { v: 0.9 });
  for (const w of [0, 1]) B.stroke(w, 960, 'G', 'R', 1, 3.2); B.b.push({ t: B.at(960), n: 31, v: 1, ring: 3 }); B.beat(60, { box: 'B... ....', hands: 'P... ....', wood: 'C... ....' }); B.blow([{ t: B.at(960), d: 0.5, n: 79, v: 0.9, bar: 60 }], { second: true, key: 67 });
  return B.desk({ g: -22, lead: -20.5, b: -22.5, c: -22, p: -27, k: -33, s: -36, h: -24.5, w: -25.5, pad: -28 });
}
export const SCORES = { 'menu-1': evening, 'drive-1': rumba, 'drive-2': fiesta };
