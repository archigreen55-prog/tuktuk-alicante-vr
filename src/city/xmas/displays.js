// The big things of light of December 2026, drawn by eye after seven phone pictures the owner sent (models only, none is in the game):
// the arch of gift boxes, the moon with a star and a bench on Constitució, the house with a tower, the fountain and the train before the
// Provincial Palace, the golden curtain over the department store, and strings round the palms. What the pictures hide is a guess.
import * as THREE from 'three';

const GOLD = [1.5, 0.98, 0.36], AMBER = [1.25, 0.74, 0.2], WHITE = [0.95, 1.0, 1.15], COLD = [0.72, 0.95, 1.2], ROPE = [1.0, 0.8, 0.42], BLUE = [0.35, 0.5, 1.5], PURPLE = [0.75, 0.22, 1.1], RED = [1.5, 0.16, 0.12], GREEN = [0.2, 1.15, 0.4];

// t: { led, put, pool, round, H }; a place on the ground with its own axes: a along, y up, b to the front
export class Place {
  constructor(t, x, z, ax, az) { Object.assign(this, { t, x, z, y: t.H(x, z), u: [ax, az], n: [-az, ax] }); }
  P(a, y, b = 0) { return [this.x + this.u[0] * a + this.n[0] * b, this.y + y, this.z + this.u[1] * a + this.n[1] * b]; }
  solid(v, c) { const g = new THREE.BufferGeometry(), q = v.length === 3 ? v.flat() : [...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]]; g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); this.t.put(g, c); }
  // a face hung with strings: corners in the order lower left, lower right, upper right, upper left, seen from outside
  face(v, light, back, lift = 0.03, dense = 1) {
    if (back) this.solid(v, back); const e = [0, 1, 2].map((i) => v[1][i] - v[0][i]), f = [0, 1, 2].map((i) => v[3][i] - v[0][i]);
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1, o = (q) => q.map((c, i) => c + n[i] / l * lift), w = Math.hypot(...e) * dense, w2 = Math.hypot(...[0, 1, 2].map((i) => v[2][i] - v[3][i])) * dense, h = Math.hypot(...f) * dense, off = (v[0][0] * 7.3 + v[0][1]) % 1.6;
    this.t.led.strings(v.map(o), [[off, 0], [off + w, 0], [off + (w + w2) / 2, h], [off + (w - w2) / 2, h]], light);
  }
  // an upright box: four faces of strings, its edges in rope light
  box(a0, a1, y0, y1, b0, b1, light, { back = null, edge = ROPE, r = 0.035, dense = 1, lid = false, veil = null } = {}) {
    const c = [[a0, b1], [a1, b1], [a1, b0], [a0, b0]];
    c.forEach(([a, b], i) => { const [d, e] = c[(i + 1) % 4]; if (veil) this.t.led.art('solid', [this.P(a, y0, b), this.P(d, y0, e), this.P(d, y1, e), this.P(a, y1, b)], veil); this.face([this.P(a, y0, b), this.P(d, y0, e), this.P(d, y1, e), this.P(a, y1, b)], light, back, 0.03, dense); if (edge) this.t.led.tube([this.P(a, y0, b), this.P(a, y1, b)], r, edge); });
    if (edge) for (const y of [y0, y1]) this.t.led.tube([...c, c[0]].map(([a, b]) => this.P(a, y, b)), r, edge);
    if (lid) for (const y of [y0, y1]) this.face([this.P(a0, y, b1), this.P(a1, y, b1), this.P(a1, y, b0), this.P(a0, y, b0)], light, back, y === y0 ? -0.03 : 0.03, dense);
  }
  arc(ca, cy, b, ra, ry, t0, t1, n = 12) { return Array.from({ length: n + 1 }, (_, i) => { const t = t0 + (t1 - t0) * i / n; return this.P(ca + Math.cos(t) * ra, cy + Math.sin(t) * ry, b); }); }
  bow(a, y, b, s = 1) { for (const k of [-1, 1]) { this.t.led.tube(this.arc(a + k * 0.36 * s, y + 0.26 * s, b, 0.38 * s, 0.28 * s, k > 0 ? 3.6 : -0.46, k > 0 ? 9.88 : 5.82, 12), 0.05 * s, AMBER); } }
}

// ---------- three gift boxes: two stand, one lies across; one walks through ----------
export function giftArch(t, x, z, ax, az) {
  const p = new Place(t, x, z, ax, az), L = 0.55, tinsel = (a0, a1, y0, y1, b0, b1) => p.box(a0, a1, y0, y1, b0, b1, GOLD, { back: '#8a5a10', edge: null, dense: 1.7 });
  p.box(-2.15, -1.05, 0.05, 4.75, -L, L, COLD, { dense: 1.9, veil: [0.05, 0.075, 0.085], edge: AMBER }); tinsel(-1.78, -1.42, 0.05, 4.78, -L - 0.03, L + 0.03);
  p.box(-1.05, 2.0, 3.65, 4.55, -L + 0.06, L - 0.06, COLD, { dense: 1.9, veil: [0.05, 0.075, 0.085], edge: AMBER, lid: true }); tinsel(0.98, 1.3, 3.63, 4.58, -L + 0.02, L - 0.02);
  p.box(0.92, 2.12, 2.75, 3.65, -L, L, COLD, { dense: 1.9, veil: [0.05, 0.075, 0.085], edge: AMBER }); tinsel(0.9, 2.14, 3.05, 3.35, -L - 0.03, L + 0.03);
  p.box(1.1, 1.95, 0.05, 2.75, -L + 0.1, L - 0.1, COLD, { dense: 1.9, veil: [0.05, 0.075, 0.085], edge: AMBER }); tinsel(1.08, 1.97, 1.65, 1.87, -L + 0.07, L - 0.07);
  for (const b of [-0.2, 0.2]) { p.bow(-1.6, 4.8, b); p.bow(1.14, 4.58, b); }
  t.led.glow(p.P(0, 2.6), 6.5, [0.2, 0.17, 0.11]); for (const a of [-1.6, 1.52]) { const q = p.P(a, 0); t.round(q[0], q[2], 0.75, 8); } t.pool(x, z, 15, [225, 185, 120]);
}

// ---------- the crescent with a star on its tip, a golden bench between its horns ----------
export function moonSeat(t, x, z, ax, az) {
  const p = new Place(t, x, z, ax, az), D = 0.22, N = 22, C = [0, 1.75], R = 1.55, c = [0.34, 2.0], r = 1.32, base = 0.22;
  { const v = [[-1.9, 0.85], [1.9, 0.85], [1.9, -0.85], [-1.9, -0.85]]; v.forEach(([a, b], i) => { const [d, e] = v[(i + 1) % 4]; p.solid([p.P(a, 0, b), p.P(d, 0, e), p.P(d, base, e), p.P(a, base, b)], '#a8741f'); }); p.solid(v.map(([a, b]) => p.P(a, base, b)), '#b8862c'); }
  // the bench
  { const v = [[-0.55, 0.42], [0.6, 0.42], [0.6, -0.42], [-0.55, -0.42]]; v.forEach(([a, b], i) => { const [d, e] = v[(i + 1) % 4]; p.solid([p.P(a, base, b), p.P(d, base, e), p.P(d, 0.78, e), p.P(a, 0.78, b)], '#c08a24'); }); p.solid(v.map(([a, b]) => p.P(a, 0.78, b)), '#d6a23c'); }
  // outer and inner edge meet in two points: upper right and lower right
  const from = 0.82, to = 5.72, out = (i) => { const q = from + (to - from) * i / N; return [C[0] + Math.cos(q) * R, C[1] + Math.sin(q) * R]; }, a0 = Math.atan2(out(0)[1] - c[1], out(0)[0] - c[0]), a1 = Math.atan2(out(N)[1] - c[1], out(N)[0] - c[0]) + Math.PI * 2;
  const inn = (i) => { const q = a0 + (a1 - a0) * i / N, w = Math.sin(Math.PI * i / N), k = r * (1 - 0.12 * w); return [c[0] + Math.cos(q) * k, c[1] + Math.sin(q) * k]; }, W = ([a, y], b) => p.P(a, Math.max(base, y), b);
  for (let i = 0; i < N; i++) { const A = out(i), B = out(i + 1), a = inn(i), b = inn(i + 1); for (const [d, v] of [[1, [W(A, D), W(B, D), W(b, D), W(a, D)]], [-1, [W(a, -D), W(b, -D), W(B, -D), W(A, -D)]]]) p.face(v, COLD, '#8fa9b4', 0.03, 1.6); p.face([W(A, -D), W(B, -D), W(B, D), W(A, D)], WHITE, '#7f98a4', 0.03, 1.6); p.face([W(a, D), W(b, D), W(b, -D), W(a, -D)], WHITE, '#7f98a4', 0.03, 1.6); }
  for (const b of [-D, D]) { t.led.tube(Array.from({ length: N + 1 }, (_, i) => W(out(i), b)), 0.03, [1, 0.95, 0.75]); t.led.tube(Array.from({ length: N + 1 }, (_, i) => W(inn(i), b)), 0.025, [1, 0.95, 0.75]); }
  // the star: two outlines, one within the other, front and back
  const S = [1.42, 3.45], star = (R0, R1, b) => Array.from({ length: 11 }, (_, i) => { const q = Math.PI / 2 + 0.16 + i * Math.PI / 5, k = i % 2 ? R1 : R0; return p.P(S[0] + Math.cos(q) * k, S[1] + Math.sin(q) * k, b); });
  for (const b of [-0.16, 0.16]) { t.led.tube(star(0.92, 0.4, b), 0.035, GOLD); t.led.tube(star(0.62, 0.27, b), 0.025, ROPE); } t.led.glow(p.P(S[0], S[1]), 2.2, [0.36, 0.25, 0.09]); t.led.glow(p.P(-0.3, 1.8), 3.6, [0.13, 0.18, 0.2]);
  t.round(...[0, 2].map((i) => p.P(0, 0)[i]), 1.55, 10); t.pool(x, z, 11, [200, 185, 140]);
}

// ---------- before the palace of the Diputació: a snowed house with a tower, a fountain, a blue tree, a train ----------
export function palaceShow(t, x, z, ax, az) {
  const p = new Place(t, x, z, ax, az), { led } = t, V = (a, y, b) => p.P(a, y, b);
  // the tower narrows upwards: gold in the middle, purple at the edges and the storey bands
  const half = (y) => 1.75 - y * 0.075, TOP = 6.6, side = (y) => { const h = half(y); return [[-h, h], [h, h], [h, -h], [-h, -h]]; }, bands = [[0.1, 2.9, AMBER, '#5c3a08'], [2.9, 3.25, PURPLE, '#3a0f52'], [3.25, TOP - 0.25, AMBER, '#5c3a08'], [TOP - 0.25, TOP, PURPLE, '#3a0f52']];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4; for (const [y0, y1, l, c] of bands) { const A = side(y0), B = side(y1); p.face([V(A[i][0], y0, A[i][1]), V(A[j][0], y0, A[j][1]), V(B[j][0], y1, B[j][1]), V(B[i][0], y1, B[i][1])], l, c, 0.03, 1.5); }
    led.tube([V(...ins(side(0.1)[i], 0.1)), V(...ins(side(TOP)[i], TOP))], 0.07, [0.8, 0.8, 1.3]);
    // windows with round heads in white and gold rope light
    const at = (u, y, o = 0.09) => { const h = half(y), q = [[u, h + o], [h + o, -u], [-u, -h - o], [-h - o, u]][i]; return V(q[0], y, q[1]); };
    for (const [y, w, h, c] of [[1.05, 0.72, 0.85, BLUE], [4.2, 0.5, 0.95, PURPLE]]) { const f = (k) => [at(-w * k, y), at(-w * k, y + h), ...Array.from({ length: 9 }, (_, q) => at(-Math.cos(q / 8 * Math.PI) * w * k, y + h + Math.sin(q / 8 * Math.PI) * w * k)), at(w * k, y), at(-w * k, y)]; led.tube(f(1), 0.05, WHITE); led.tube(f(0.78), 0.035, GOLD); led.art('solid', [at(-w * 0.7, y + 0.05, 0.05), at(w * 0.7, y + 0.05, 0.05), at(w * 0.7, y + h, 0.05), at(-w * 0.7, y + h, 0.05)], c.map((v) => v * 0.3)); led.tube([at(0, y), at(0, y + h + w * 0.75)], 0.03, ROPE); led.tube([at(-w * 0.75, y + h), at(w * 0.75, y + h)], 0.03, ROPE); }
    // the roof with snow hanging from its edge
    const E = 1.72, R = [[-E, E], [E, E], [E, -E], [-E, -E]], a = V(R[i][0], TOP - 0.2, R[i][1]), b = V(R[j][0], TOP - 0.2, R[j][1]), top = V(0, TOP + 2.75, 0); p.face([a, b, top, top], WHITE, '#93a9ba', 0.03, 1.7); led.tube([a, b], 0.05, GOLD); led.tube([a, top], 0.03, WHITE); p.face([V(R[i][0], TOP - 0.62, R[i][1]), V(R[j][0], TOP - 0.62, R[j][1]), b, a], WHITE, null, 0.03, 1.2);
  }
  function ins([a, b], y) { return [a, y, b]; }
  // the weather vane: an arrow under a snow crystal
  led.tube([V(0, TOP + 2.7), V(0, TOP + 3.1)], 0.04, WHITE); led.tube([V(-0.7, TOP + 3.2), V(0.75, TOP + 3.0)], 0.045, GOLD); led.tube([V(0.45, TOP + 3.3), V(0.78, TOP + 3.0), V(0.4, TOP + 2.82)], 0.045, GOLD); led.art('burst', [V(-0.55, TOP + 3.2), V(0.55, TOP + 3.2), V(0.55, TOP + 4.3), V(-0.55, TOP + 4.3)], [1.2, 1.2, 1.4]);
  // the long house behind it: purple walls, a round white roof
  const HL = 8.6, HB = [-0.9, -4.6], M = 6, roof = (i) => { const q = i / M * Math.PI; return [(HB[0] + HB[1]) / 2 + Math.cos(q) * 2.25, 2.0 + Math.sin(q) * 1.75]; };
  p.face([V(1.2, 0.1, HB[0]), V(HL, 0.1, HB[0]), V(HL, 2.1, HB[0]), V(1.2, 2.1, HB[0])], PURPLE, '#3a0f52', 0.03, 1.5); p.face([V(HL, 0.1, HB[0]), V(HL, 0.1, HB[1]), V(HL, 2.1, HB[1]), V(HL, 2.1, HB[0])], PURPLE, '#3a0f52', 0.03, 1.5); p.face([V(HL, 0.1, HB[1]), V(-1.5, 0.1, HB[1]), V(-1.5, 2.1, HB[1]), V(HL, 2.1, HB[1])], PURPLE, '#3a0f52', 0.03, 1.5);
  for (let i = 0; i < M; i++) { const [b0, y0] = roof(i), [b1, y1] = roof(i + 1); p.face([V(1.0, y0, b0), V(HL + 0.2, y0, b0), V(HL + 0.2, y1, b1), V(1.0, y1, b1)], WHITE, '#8fa3b6', 0.03, 1.6); p.face([V(HL + 0.2, 2, b0), V(HL + 0.2, 2, b1), V(HL + 0.2, y1, b1), V(HL + 0.2, y0, b0)], AMBER, '#5c3a08', 0.03, 1.4); } led.tube([V(1.2, 2.05, HB[0] + 0.45), V(HL + 0.2, 2.05, HB[0] + 0.45)], 0.05, GOLD); led.tube(Array.from({ length: M + 1 }, (_, i) => V(HL + 0.25, roof(i)[1], roof(i)[0])), 0.05, GOLD);
  for (const a of [3.2, 5.2, 7.2]) led.tube([V(a - 0.42, 0.6, HB[0] + 0.08), V(a - 0.42, 1.3, HB[0] + 0.08), ...p.arc(a, 1.3, HB[0] + 0.08, 0.42, 0.42, Math.PI, 0, 8), V(a + 0.42, 0.6, HB[0] + 0.08), V(a - 0.42, 0.6, HB[0] + 0.08)], 0.045, GOLD);
  // the fountain: turned outlines of white rope, two bowls, falling drops
  { const F = [-1.5, 3.6], prof = [[1.0, 0.05], [0.75, 0.5], [0.45, 0.9], [0.62, 1.4], [1.35, 1.72], [1.35, 1.82], [0.34, 1.95], [0.26, 2.5], [0.8, 2.86], [0.8, 2.94], [0.16, 3.05], [0.22, 3.4], [0.02, 3.65]], K = 10, q = (k, [r, y]) => V(F[0] + Math.cos(k / K * 6.2832) * r, y, F[1] + Math.sin(k / K * 6.2832) * r); for (let k = 0; k < K; k++) led.tube(prof.map((v) => q(k, v)), 0.022, [0.8, 0.88, 1.0]); for (const v of [prof[0], prof[5], prof[9]]) led.tube(Array.from({ length: K + 1 }, (_, k) => q(k, v)), 0.04, WHITE); for (let k = 0; k < K; k++) { led.strings([q(k, [1.3, 0.1]), q(k + 1, [1.3, 0.1]), q(k + 1, [1.35, 1.75]), q(k, [1.35, 1.75])], [[k * 0.8, 0], [k * 0.8 + 0.8, 0], [k * 0.8 + 0.8, 1.6], [k * 0.8, 1.6]], [0.8, 0.88, 1.0]); } const c = V(F[0], 0, F[1]); t.round(c[0], c[2], 1.3, 8); }
  // the blue tree
  { const B = [1.7, 3.9], twig = (a, y, b, q, e, l, d) => { const a2 = a + Math.cos(q) * Math.cos(e) * l, b2 = b + Math.sin(q) * Math.cos(e) * l, y2 = y + Math.sin(e) * l; const g = new THREE.CylinderGeometry(0.02 + d * 0.012, 0.03 + d * 0.016, l, 4, 1, true), m = new THREE.Vector3(...V(a2, y2, b2)).sub(new THREE.Vector3(...V(a, y, b))).normalize(); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), m)); const c = V((a + a2) / 2, (y + y2) / 2, (b + b2) / 2); g.translate(...c); t.put(g, '#17161c'); if (d < 3) for (let i = 1; i <= 3; i++) { const f = i / 3; led.art('burst', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, h]) => V(a + (a2 - a) * f + s * 0.17, y + (y2 - y) * f + h * 0.17, b + (b2 - b) * f)), [0.55, 0.75, 1.7]); } if (d > 1) for (let i = 0; i < 4; i++) twig(a2, y2, b2, q + (i - 1.5) * 0.85, e * 0.72 + (i % 2) * 0.3, l * 0.72, d - 1); };
    const g = new THREE.CylinderGeometry(0.06, 0.1, 1.5, 7); const c = V(B[0], 0.75, B[1]); g.translate(...c); t.put(g, '#17161c'); for (let i = 0; i < 7; i++) twig(B[0], 1.45, B[1], i * 0.9, 0.55 + (i % 3) * 0.28, 0.95, 2); led.glow(V(B[0], 2.4, B[1]), 2.6, [0.1, 0.16, 0.42]); t.round(c[0], c[2], 0.3, 6); }
  // the train: an engine in red and green with golden wheels, one waggon
  { const T = 4.3, b0 = 2.7, b1 = 4.3, wheel = (a, r, b) => { led.tube(p.arc(a, r + 0.05, b, r, r, 0, 6.2832, 12), 0.05, GOLD); for (let i = 0; i < 4; i++) { const q = i * Math.PI / 4; led.tube([V(a - Math.cos(q) * r, r + 0.05 - Math.sin(q) * r, b), V(a + Math.cos(q) * r, r + 0.05 + Math.sin(q) * r, b)], 0.025, GOLD); } };
    p.box(T, T + 1.7, 0.6, 2.7, b0, b1, RED, { back: '#5a0a0a', edge: GOLD, dense: 1.5 }); p.box(T - 0.15, T + 1.85, 2.7, 2.9, b0 - 0.15, b1 + 0.15, WHITE, { back: '#93a9ba', edge: GOLD, lid: true, dense: 1.6 }); p.box(T + 1.7, T + 4.1, 0.75, 1.95, b0 + 0.2, b1 - 0.2, GREEN, { back: '#0a4a1c', edge: GOLD, lid: true, dense: 1.5 }); p.box(T + 3.4, T + 3.8, 1.95, 2.8, b0 + 0.6, b1 - 0.6, RED, { back: '#5a0a0a', edge: GOLD, dense: 1.5 }); p.box(T + 2.35, T + 2.75, 1.95, 2.35, b0 + 0.6, b1 - 0.6, AMBER, { back: '#5c3a08', edge: null });
    for (const b of [b0 - 0.06, b1 + 0.06]) { wheel(T + 0.8, 0.62, b); wheel(T + 2.3, 0.42, b); wheel(T + 3.5, 0.42, b); led.tube([V(T + 0.35, 1.6, b), V(T + 0.35, 2.45, b), V(T + 1.35, 2.45, b), V(T + 1.35, 1.6, b), V(T + 0.35, 1.6, b)], 0.04, WHITE); }
    for (let i = 0; i < 3; i++) led.glow(V(T + 3.6 - i * 0.25, 3.1 + i * 0.5, 3.5), 0.5 + i * 0.18, [0.4, 0.45, 0.55]); }
  led.glow(V(0, 4), 8, [0.16, 0.1, 0.12]); led.glow(V(6, 2), 6, [0.16, 0.06, 0.05]); const h = [[-1.8, 1.8], [1.8, 1.8], [1.8, 0], [HL + 0.2, 0], [HL + 0.2, -5], [-1.8, -5]].map(([a, b]) => V(a, 0, b)), tr = [[4.1, 2.5], [8.5, 2.5], [8.5, 4.5], [4.1, 4.5]].map(([a, b]) => V(a, 0, b));
  for (const [a, b, r, c] of [[0, 2, 12, [215, 165, 95]], [5.5, 4.5, 10, [205, 95, 70]], [-1.5, 4, 8, [150, 160, 190]]]) { const q = V(a, 0, b); t.pool(q[0], q[2], r, c); } return [h, tr].map((f) => f.flatMap((q) => [q[0], q[2]]));
}

// ---------- the store at the corner of Maisonnave under a curtain of golden lights; W: its bent wall (avenue.js) ----------
export function goldCurtain(t, W, y0, y1, z) {
  const cuts = [0]; for (let u = 5; u < W.c0; u += 5) cuts.push(u); for (let i = 0; i <= 14; i++) cuts.push(W.c0 + (W.c1 - W.c0) * i / 14); for (let u = W.c1 + 5; u < W.L; u += 5) cuts.push(u); cuts.push(W.L); let s = 0;
  for (let i = 1; i < cuts.length; i++) { const a = cuts[i - 1], b = cuts[i], p = W.P(a, y0, z), q = W.P(b, y0, z), w = Math.hypot(q[0] - p[0], q[2] - p[2]); if (w < 0.05) continue; const v = [p, q, W.P(b, y1, z), W.P(a, y1, z)], o = (d) => v.map((c, k) => { const n = W.N(k === 0 || k === 3 ? a : b); return [c[0] + n[0] * d, c[1], c[2] + n[2] * d]; }), h = y1 - y0;
    t.led.art('solid', v, [0.24, 0.11, 0.008]); t.led.strings(o(0.05), [[s, 0], [s + w, 0], [s + w, h], [s, h]].map(([x, y]) => [x * 1.3, y * 1.3]), [0.85, 0.46, 0.06]); t.led.strings(o(0.1), [[s, 0], [s + w, 0], [s + w, h], [s, h]].map(([x, y]) => [x * 0.55 + 0.7, y * 0.55 + 0.4]), [0.7, 0.42, 0.1]); t.led.tube([o(0.1)[0], o(0.1)[1]], 0.09, ROPE);
    if (i % 2) { const c = W.P((a + b) / 2, 0, 7); t.pool(c[0], c[2], 13, [150, 104, 40]); } s += w; }
}

// ---------- strings round the trunk of a palm and along some of its leaves; [x, z, turn, size] as the palm was planted ----------
export function palmLights(led, H, list, low) {
  const S = low ? 4 : 6, F = low ? 7 : 9;
  for (const [x, z, turn, k] of list) {
    const y = H(x, z), top = 7.15 * k, r = 0.4 * k, n = Math.round(top / 3.2) || 1; for (let i = 0; i < S; i++) { const a = i / S * 6.2832, b = (i + 1) / S * 6.2832, P = (q, h) => [x + Math.cos(q) * r, y + h, z + Math.sin(q) * r]; led.strings([P(a, 0.35), P(b, 0.35), P(b, top), P(a, top)], [[i * 0.9, 0], [i * 0.9 + 0.9, 0], [i * 0.9 + 0.9, n * 4.8], [i * 0.9, n * 4.8]], [2.4, 1.45, 0.42]); }
    for (let i = 0; i < F; i++) { const a = turn + i / F * 6.2832, L = 3.3 * k; let u = 0, h = top + 0.2, p = 0.75 - (i % 3) * 0.22; const pts = [[x, y + h, z]]; for (let s = 0; s < 4; s++) { u += Math.cos(p) * L / 4; h += Math.sin(p) * L / 4; p -= 0.46; pts.push([x + Math.cos(a) * u, y + h, z + Math.sin(a) * u]); }
      for (let s = 0; s < 4; s++) { const [A, B] = [pts[s], pts[s + 1]], w = 0.22; led.strings([[A[0], A[1] - w, A[2]], [B[0], B[1] - w, B[2]], [B[0], B[1] + w, B[2]], [A[0], A[1] + w, A[2]]], [[s * 1.1, i * 0.3], [s * 1.1 + 1.1, i * 0.3], [s * 1.1 + 1.1, i * 0.3 + 0.5], [s * 1.1, i * 0.3 + 0.5]], [3.2, 2.1, 0.75]); } }
    led.glow([x, y + top * 0.6, z], 2.6 * k, [0.2, 0.12, 0.035]);
  }
}

// ---------- a low fence of wooden pickets round a figure; face: the direction it looks, w and d: half its width and depth ----------
export function picketFence(t, x, z, face, size, w, d) {
  const n = [Math.sin(face), Math.cos(face)], u = [n[1], -n[0]], y = t.H(x, z), at = (a, b) => [x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b], bar = (a, b, sx, sy, sz, h, c) => { const [px, pz] = at(a, b); t.put(new THREE.BoxGeometry(sx, sy, sz).rotateY(face), c, px, y + h, pz); };
  const row = (a0, b0, a1, b1) => { const l = Math.hypot(a1 - a0, b1 - b0), k = Math.round(l / 0.24), along = Math.abs(a1 - a0) > 0.01; for (let i = 0; i <= k; i++) bar(a0 + (a1 - a0) * i / k, b0 + (b1 - b0) * i / k, along ? 0.1 : 0.03, 0.8, along ? 0.03 : 0.1, 0.45, i % 2 ? '#a8895c' : '#97784e'); for (const h of [0.25, 0.65]) bar((a0 + a1) / 2, (b0 + b1) / 2, along ? l : 0.05, 0.07, along ? 0.05 : l, h, '#8a6c45'); };
  row(-w, d, w, d); row(-w, -d * 0.6, -w, d); row(w, -d * 0.6, w, d);
}
