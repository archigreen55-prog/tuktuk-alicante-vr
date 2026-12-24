// Ordinary houses drawn one by one: houseSpecs.js says what each one looks like, the kit (kit.js) makes the geometry.
// Houses of one block share their meshes; a light version stands in from a distance.
import { batchHouses } from './houseBatch.js';
import { pack } from './slim.js';
import * as THREE from 'three';
import { pairs, orient, rand } from '../geo.js';
import { Kit, Wall, col } from './kit.js';
import { HOUSES as DRAWN, ARCHES } from './houseSpecs.js';
import { CARDS } from './cardSpecs.js';
import { bay as glazedBay } from './centre.js';

const HOUSES = { ...DRAWN, ...CARDS };
export const houseIds = () => new Set(Object.keys(HOUSES));
const hole = (u, w, y0, y1, rise = 0, d = 0.26) => ({ u0: u - w / 2, u1: u + w / 2, y0, y1, rise, d });
const DARK = col('#231c18'), LAMP = col('#ffe2b0');

// one outline of the map can hold several real houses: `parts` of its entry are drawn instead, each with its own outline
const split = (b) => { const S = HOUSES[b.id]; return S.parts ? S.parts.map((q, i) => ({ S: q, b: { ...b, id: `${b.id}#${i}`, p: q.p, e: q.e, holes: null } })) : [{ S, b }]; };

// walls from left to right as seen from outside, with the index of their edge
function wallsOf(k, b, base, spec) {
  const p = pairs(b.p), flip = orient(p) > 0, t = spec.tower, n = p.length, out = [];
  for (let i = 0; i < n; i++) { if (t && i >= t.from && i <= t.to - 1) continue; const a = p[i], c = p[(i + 1) % n], W = new Wall(k, { a: flip ? c : a, b: flip ? a : c, seed: i * 0.31 }, base); W.i = i; W.shared = ((b.e.charCodeAt(i) - 48) & 1) === 1; out.push(W); }
  return out;
}
const columns = (L, pitch) => { const n = L < 2.5 ? 0 : Math.max(1, Math.round(L / pitch)); return Array.from({ length: n }, (_, i) => (L * (i + 0.5)) / n); };
const bay = (L, pitch) => L / Math.max(1, Math.round(L / pitch));
const hash = (id) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };

function baseOf(b, H, S = {}) {   // the pavement: the middle of the heights in front of the free walls
  const p = pairs(b.p), s = orient(p) > 0 ? 1 : -1, ys = []; p.forEach((a, i) => { if (S.front ? !S.front.includes(i) : (b.e.charCodeAt(i) - 48) & 1) return; const c = p[(i + 1) % p.length], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz); if (l < 3) return; for (const t of [0.2, 0.5, 0.8]) ys.push(H(a[0] + dx * t + (s * dz / l) * 1.4, a[1] + dz * t - (s * dx / l) * 1.4)); });
  ys.sort((a, c) => a - c); return (ys[Math.floor(ys.length * 0.3)] ?? b.y ?? 0) + 0.08;
}

function drawWall(k, W, S, seed) {
  const L = W.L, [wm, wh, wk] = S.wall, wc = col(wh, wk), bc = col(S.base[1], S.base[2]), tc = col(...S.trim), iron = col(S.iron), sh = { frame: col(S.frame), shutter: col(S.shutter) }, E = (S.edges || {})[W.i] || {}, g = E.gf || S.gf, top = S.top.y;
  if (W.shared || (S.only && !S.only.includes(W.i))) { W.rect(wm, 0, L, -4, top, 0, wc); return; }
  const us = columns(L, S.pitch), pw = bay(L, S.pitch), low = [], up = [], win = [];
  const free = (i) => !(E.blank || []).includes(i);
  // ground floor
  const way = E.passage; if (way) { const h = hole(way.u, way.w, 0, way.top, way.w / 2, 5); low.push(h); if (k.lite) W.rect('vertex', h.u0, h.u1, 0, way.top - way.w * 0.18, 0.03, col('#3f382f')); else { W.rect('vertex', h.u0, h.u1, 0, way.top, -4.99, col('#4a4238')); W.flat('stone', h.u0, h.u1, 0.02, -5, 0, 1, col('#b9ad98')); W.arch('trim', h, 0.55, 0.05, tc); W.rect('vertex', h.u0, h.u1, -2, 0.7, 0.09, col('#4a4238')); } }
  us.forEach((u, i) => {
    if (way && Math.abs(u - way.u) < way.w / 2 + pw * g.w / 2) return;
    const w = Math.min(pw * g.w, pw - 0.9), r = (q) => rand(seed * 31 + W.i * 97 + i * 13 + q);
    if (g.type === 'arcade') {
      if (!free(i)) { const h = hole(u, 1.5, 0, 4.2, 0, 1.2); low.push(h); W.rect('vertex', h.u0, h.u1, 0, 4.2, k.lite ? 0.03 : -1.15, DARK); return; }
      const h = hole(u, w, 0, g.top, w / 2, g.depth); low.push(h);
      if (k.lite) { W.rect('vertex', h.u0, h.u1, 0, g.top - w * 0.18, 0.03, col('#54422f')); return; }
      // the back of the gallery: a door or a window, a lamp under the arch
      const z = -g.depth + 0.01, back = bc.clone().multiplyScalar(0.62); W.rect(S.base[0], h.u0, h.u1, 0, g.top, z, back); W.flat('stone', h.u0, h.u1, 0.02, -g.depth, 0, 1, col('#cfc0a8'));
      const c = Math.floor(r(1) * 5), e = 0.004; if (r(2) < 0.7) { W.image('room', u - w * 0.34, u + w * 0.34, 0.3, 3.0, z + 0.03, c === 4 ? [e, e, 0.25 - e, 0.5 - e] : [c / 4 + e, 0.5 + e, (c + 1) / 4 - e, 1 - e]); for (const q of [-0.34, 0, 0.34]) W.rect('vertex', u + w * q - 0.05, u + w * q + 0.05, 0, 3.05, z + 0.05, DARK); W.rect('vertex', u - w * 0.36, u + w * 0.36, 3.0, 3.16, z + 0.06, DARK); } else W.rect('wood', u - 0.75, u + 0.75, 0, 2.8, z + 0.03, col('#4a2f1d'));
      W.arch('trim', h, 0.24, 0.05, tc); for (const s of [-1, 1]) W.box('trim', u + s * w / 2 - 0.13, u + s * w / 2 + 0.13, g.top - w / 2 - 0.22, g.top - w / 2, -0.4, 0.09, tc);
      const P = W.P(u, 0, -0.9); k.revolve('vertex', P[0], P[2], W.base, [[0.02, g.top - 1.3], [0.02, g.top - 0.2]], 4, iron); k.revolve('vertex', P[0], P[2], W.base, [[0.1, g.top - 1.95], [0.2, g.top - 1.45], [0.06, g.top - 1.25]], 6, LAMP);
    } else if (g.type === 'windows') {   // a dwelling below: windows (barred: bars) and one door
      const at = (g.door || {})[W.i], door = at === i, h = hole(u, door ? 1.5 : g.w, door ? 0 : g.y0, g.top, g.rise || 0, 0.3); low.push(h); if (door) W.rect('wood', h.u0, h.u1, 0, k.lite ? g.top - (g.rise || 0) * 0.3 : g.top, k.lite ? 0.03 : -0.28, col('#4a2f1d')); else win.push([h, { ...sh, seed, lit: 0.05 }]);
      if (!k.lite) { if (g.rise) W.arch('trim', h, 0.2, 0.05, tc); else { for (const s of [-1, 1]) W.box('trim', s < 0 ? h.u0 - 0.2 : h.u1, s < 0 ? h.u0 : h.u1 + 0.2, h.y0, g.top, 0, 0.05, tc); W.box('trim', h.u0 - 0.2, h.u1 + 0.2, g.top, g.top + 0.22, 0, 0.07, tc); } if (g.bars && !door) W.rail(h.u0, h.u1, h.y0, 0.03, h.y1 - h.y0 - (g.rise || 0), iron, false); }
    } else {
      const h = hole(u, w, 0, g.top, 0, 0.35); low.push(h); if (k.lite) { W.rect('vertex', h.u0, h.u1, 0, g.top, 0.03, DARK); } else if (i === Math.floor(us.length / 2)) { W.rect('wood', h.u0, h.u1, 0, g.top, -0.33, col('#3b2618')); for (const [a, c] of [[0.05, 0.47], [0.53, 0.95]]) W.box('wood', h.u0 + w * a, h.u0 + w * c, 0.15, g.top - 0.7, -0.33, -0.26, col('#54361f')); } else if (r(3) < 0.35) W.rect('slats', h.u0, h.u1, 0, g.top, -0.3, col('#a39f95'));
      else { const c = Math.floor(r(1) * 5), e = 0.004; W.image('room', h.u0, h.u1, 0.4, g.top, -0.34, c === 4 ? [e, e, 0.25 - e, 0.5 - e] : [c / 4 + e, 0.5 + e, (c + 1) / 4 - e, 1 - e]); W.box('vertex', h.u0, h.u1, 0, 0.42, -0.35, -0.26, DARK); for (const q of [0, 0.5, 1]) W.rect('vertex', h.u0 + (w - 0.09) * q, h.u0 + (w - 0.09) * q + 0.09, 0.4, g.top, -0.28, DARK); }
      if (g.mezz) { const m = hole(u, 1.3, ...g.mezz, 0.2); low.push(m); win.push([m, { ...sh, seed }]); W.rail(m.u0 - 0.05, m.u1 + 0.05, m.y0, 0.08, 0.75, iron, false); }
    }
  });
  W.rect(S.base[0], 0, L, -4, 0, 0.04, bc); W.holes(S.base[0], 0, L, 0, g.h, low, bc);
  if (!k.lite) { W.profile(S.base[0], 0, L, us.length && g.type === 'arcade' ? [[0, 0], [0.02, 0], [0.02, 0.3], [0, 0.32]] : [[0.04, 0], [0.08, 0], [0.08, 0.6], [0, 0.66]], S.foot ? col(S.foot.col, 1.1) : bc.clone().multiplyScalar(0.8)); if (g.rustic) for (let y = 0.9; y < g.h - 0.4; y += 0.62) { let u = 0; for (const h of low.filter((q) => q.y0 < y && q.y1 > y).sort((a, c) => a.u0 - c.u0)) { W.rect('vertex', u, h.u0, y, y + 0.035, 0.006, bc.clone().multiplyScalar(0.3)); u = h.u1; } W.rect('vertex', u, L, y, y + 0.035, 0.006, bc.clone().multiplyScalar(0.3)); } }
  W.profile('trim', 0, L, [[0, g.h - 0.34], [0.1, g.h - 0.28], [0.18, g.h - 0.08], [0.18, g.h], [0, g.h + 0.02]], tc);
  if (S.foot && !k.lite) { let u = 0; for (const h of [...low.filter((q) => q.y0 < S.foot.h), { u0: L, u1: L }]) { if (h.u0 > u) W.box('stone', u, h.u0, -4, S.foot.h, 0, 0.06, col(S.foot.col, 1.3)); u = h.u1; } }
  const bows = E.bows || [], bowed = (i, y) => bows.some((q) => q.i === i && y > q.y0 - 0.6 && y < q.y1);
  // upper floors
  S.floors.forEach((f, fi) => us.forEach((u, i) => {
    if (!free(i) || bowed(i, f.y0)) return; const w = Math.min(f.w, pw - 0.7), h = hole(u, w, f.y0, f.y1, f.rise || 0, f.open ? 1.3 : 0.26), closed = rand(seed * 7 + W.i * 61 + i * 17 + fi * 5) < (f.closed || 0); up.push(h);
    if (f.open) { if (k.lite) W.rect('vertex', h.u0, h.u1, h.y0, h.y1, 0.03, col('#6b5f52')); else { W.rect(wm, h.u0, h.u1, h.y0, h.y1, -1.29, wc.clone().multiplyScalar(0.7)); const v = { ...hole(u, w * 0.5, f.y0, f.y1 - 0.4), d: 1.27 }; W.image('room', v.u0, v.u1, v.y0, v.y1, -1.26, [0.004, 0.504, 0.246, 0.996]); W.rect('vertex', u - 0.05, u + 0.05, v.y0, v.y1, -1.24, sh.frame); } } else win.push([h, { ...sh, leaves: closed ? 'closed' : f.leaves || null, leaf: 0.42, seed: seed + fi }]);
    const y1 = h.y1;
    if (!k.lite) {
      if (f.sur === 'flat' || f.sur === 'crest') { for (const s of [-1, 1]) W.box('trim', u + s * (w / 2 + 0.09) - 0.08, u + s * (w / 2 + 0.09) + 0.08, f.y0, y1, 0, 0.05, tc); W.box('trim', u - w / 2 - 0.17, u + w / 2 + 0.17, y1, y1 + 0.18, 0, 0.06, tc); }
      if (f.sur === 'crest') { W.profile('trim', u - w / 2 - 0.3, u + w / 2 + 0.3, [[0, y1 + 0.18], [0.14, y1 + 0.26], [0.18, y1 + 0.38], [0, y1 + 0.42]], tc); W.art('swag', u, y1 + 0.62, w, 0.4, 0.05, tc); }
      if (f.sur === 'panel') W.box('vertex', u - w / 2, u + w / 2, y1, y1 + 0.42, 0, 0.03, col(S.panel)); if (f.swag) W.art('swag', u, f.y0 - 0.42, w * 1.1, 0.6, 0.05, tc);
      if (f.rise) W.arch('trim', h, 0.16, 0.05, tc); if (!f.bal && !f.rise) W.box('trim', u - w / 2 - 0.12, u + w / 2 + 0.12, f.y0 - 0.12, f.y0, 0, 0.12, tc);
      if (f.pillars) for (const s of [-1, 1]) W.pilaster(u + s * (w / 2 + 0.25), 0.26, f.y0 - 0.2, y1 + 0.5, 0.14, tc);
    }
    if (f.bal === 'each') W.balcony(u - w / 2 - 0.35, u + w / 2 + 0.35, f.y0 - 0.02, 0.6, tc, iron, { h: 0.95 }); if (f.bal === 'rail') W.rail(h.u0, h.u1, f.y0, 0.04, 0.9, iron, false);
  }));
  for (const q of bows) {   // a glazed bay: wooden or plastered, on a moulded foot, with a cornice
    const u = us[q.i], u0 = u - q.w / 2, u1 = u + q.w / 2, z = q.z || 0.75, c = col(q.col, 1.05), t2 = q.trim ? col(q.trim, 1.1) : c;
    glazedBay(k, W, u0, u1, z, q.y0, q.y1, q.rows, 0, q.rowH, q.n || 3, c, { frame: col(q.frame || q.col), shutter: sh.shutter, leaves: null, lit: 0.1 }, null);
    W.profile('trim', u0 - 0.06, u1 + 0.06, [[0, q.y0 - 0.5], [z * 0.6, q.y0 - 0.34], [z + 0.05, q.y0 - 0.08], [z + 0.05, q.y0 + 0.06], [0, q.y0 + 0.08]], t2); W.profile('trim', u0 - 0.1, u1 + 0.1, [[0, q.y1 - 0.12], [z + 0.06, q.y1 - 0.08], [z + 0.16, q.y1 + 0.06], [z + 0.16, q.y1 + 0.14], [0, q.y1 + 0.2]], t2);
    if (!k.lite) { for (const [a, d, cc] of q.panels || []) W.box('vertex', u0 + 0.22, u1 - 0.22, a, d, z, z + 0.03, col(cc)); if (q.rail) W.rail(u0 + 0.05, u1 - 0.05, q.y1 + 0.18, z, 0.85, iron); if (q.balusters) W.balustrade(u0, u1, q.y1 + 0.18, z + 0.02, 0.7, t2, { piers: 1 }); }
  }
  if (!k.lite) S.floors.forEach((f, fi) => { if (f.blind) us.forEach((u, i) => { if (bowed(i, f.y0) || rand(seed + i * 7 + fi * 3) < 0.25) return; const w = f.w * 0.56, y = f.y1 + 0.05; k.plate('cloth', [W.P(u - w, y, 0.08), W.P(u + w, y, 0.08), W.P(u + w, f.y0 + 0.75, 0.62), W.P(u - w, f.y0 + 0.75, 0.62)], col(f.blind)); W.box('vertex', u - w, u + w, y - 0.12, y + 0.1, 0.02, 0.14, sh.shutter); }); });
  if (us.length || L > 1.2) S.floors.forEach((f) => { if (f.bal === 'long' && (us.length || L < 2.5)) W.balcony(us.length ? 0.15 : 0, us.length ? L - 0.15 : L, f.y0 - 0.02, 0.85, tc, iron, { h: 0.98, brackets: us.length ? f.brackets ?? 2 : 0, iron: true }); if (f.band) W.profile('trim', 0, L, [[0, f.y0 - 0.75], [0.1, f.y0 - 0.7], [0.16, f.y0 - 0.55], [0, f.y0 - 0.5]], tc); });
  const low2 = S.baseTo || g.h; if (S.baseTo) W.holes(S.base[0], 0, L, g.h, low2, up.filter((h) => h.y1 < low2), bc); W.holes(wm, 0, L, low2, top, up.filter((h) => h.y0 > low2), wc); for (const [h, o] of win) W.window(h, o);
  if (S.quoins && L > 4 && !k.lite) for (const u of [0, L - 0.7]) for (let y = g.h + 0.1; y < top - 0.4; y += 0.62) W.box(wm, u, u + 0.7, y, y + 0.56, 0, 0.05, wc);
  for (const [cell, u, y, w, h] of E.art || []) W.art(cell, u, y, w, h, 0.05, wc.clone().multiplyScalar(0.7));
  // top
  if (S.top.type === 'eaves') { W.flat('wood', -0.9, L + 0.9, top, 0, 0.95, -1, S.top.wood ? col(S.top.wood) : tc); if (S.top.wood && !k.lite) for (let u = 0.2; u < L; u += 0.62) W.box('vertex', u, u + 0.12, top - 0.16, top, 0, 0.9, col(S.top.wood, 0.7)); const P = (u, y, z) => W.P(u, y, z), n = k.lite ? 1 : Math.max(1, Math.round(L / 3)); for (let i = 0; i < n; i++) { const a = -0.95 + ((L + 1.9) * i) / n, c = -0.95 + ((L + 1.9) * (i + 1)) / n; k.plate('lm', [P(a, top + 0.05, 1.0), P(c, top + 0.05, 1.0), P(c, top + 1.1, -2.2), P(a, top + 1.1, -2.2)], col('#ffffff', 0.95), [0.755, 0.755, 0.995, 0.755, 0.995, 0.995, 0.755, 0.995]); } W.rect('vertex', -0.95, L + 0.95, top - 0.02, top + 0.1, 1.0, col('#6b3a24')); W.rect(wm, 0, L, top, top + 0.02, 0, wc); }
  else { W.profile('trim', 0, L, [[0, top - 0.42], [0.1, top - 0.38], [0.16, top - 0.2], [0.42, top - 0.08], [0.5, top + 0.08], [0.5, top + 0.18], [0, top + 0.22]], tc); W.rect(wm, 0, L, top, top + 0.95, 0, wc); W.box('trim', 0, L, top + 0.88, top + 1.0, -0.25, 0.06, tc); }
  if (S.top.attic === 'awnings' && us.length > 2) {   // striped awnings over the roof terrace
    const n = us.length, y = top + 2.75, stripes = k.lite ? 1 : 9; for (let i = 0; i < n; i++) for (let j = 0; j < stripes; j++) { const a = (L * (i + j / stripes)) / n + (j ? 0 : 0.06), c = (L * (i + (j + 1) / stripes)) / n; k.plate('cloth', [W.P(a, y - 0.55, -0.1), W.P(c, y - 0.55, -0.1), W.P(c, y, -2.4), W.P(a, y, -2.4)], col(k.lite ? '#86a99b' : j % 2 ? '#e4e8df' : '#3f7f6b')); if (!k.lite && !j) W.box('vertex', a, a + 0.06, top + 0.9, y - 0.5, -0.2, -0.12, iron); }
  }
}
function tower(k, b, S, base, seed) {   // round corner: windows with panels over them, a ring storey on top
  // it leans into the corner; a plain wall closes the corner behind it
  const t = S.tower, p = pairs(b.p).slice(t.from, t.to + 1), A = p[0], Z = p[p.length - 1], c = [0, 1].map((i) => (p.reduce((a, q) => a + q[i], 0) / p.length) * 0.65 + ((A[i] + Z[i]) / 2) * 0.35), flip = orient(pairs(b.p)) > 0, back = new Wall(k, { a: flip ? Z : A, b: flip ? A : Z }, base); back.rect(S.wall[0], 0, back.L, -4, S.top.y, 0, col(S.wall[1], S.wall[2])); const W = new Wall(k, { c, r: t.r, a0: Math.PI * 1.5 }, base), wc = col(S.wall[1], S.wall[2]), bc = col(S.base[1], S.base[2]), tc = col(...S.trim), n = 5, s = W.L / n, hs = [], win = [];
  k.revolve(S.base[0], c[0], c[1], base, [[t.r - 0.35, -4], [t.r - 0.35, S.gf.h - 1.4]], 20, bc); k.revolve('trim', c[0], c[1], base, [[t.r - 0.35, S.gf.h - 1.5], [t.r - 0.1, S.gf.h - 0.8], [t.r + 0.25, S.gf.h - 0.2], [t.r + 0.25, S.gf.h + 0.1], [t.r, S.gf.h + 0.12]], 20, tc);
  const rows = [...S.floors.map((f) => [f.y0 + 0.5, f.y1]), [S.top.y + 0.9, S.top.y + 2.5]]; for (let i = 0; i < n; i++) rows.forEach(([y0, y1], f) => { const h = hole((i + 0.5) * s, 1.45, y0, y1); hs.push(h); win.push([h, { frame: col(S.frame), shutter: col(S.shutter), leaves: (i * 3 + f * 2 + seed) % 7 === 0 ? 'closed' : null, seed: seed + f }]); if (!k.lite && f < rows.length - 1) { W.rect('vertex', h.u0, h.u1, y1, y1 + 0.4, 0.02, col(S.panel || S.trim[0])); W.art('swag', (i + 0.5) * s, y0 - 0.5, 1.6, 0.75, 0.04, tc); } });
  W.holes(S.wall[0], 0, W.L, S.gf.h, t.top, hs, wc); for (const [h, o] of win) W.window(h, o);
  for (const y of [S.top.y, t.top]) k.revolve('trim', c[0], c[1], base, [[t.r, y - 0.42], [t.r + 0.12, y - 0.3], [t.r + 0.42, y - 0.05], [t.r + 0.48, y + 0.18], [y === t.top ? 0 : t.r, y + 0.24]], 20, tc);
}
function drawHouse(k, b, base, S) {
  const seed = hash(b.id), p = pairs(b.p), walls = wallsOf(k, b, base, S); for (const W of walls) drawWall(k, W, S, seed); if (S.tower) tower(k, b, S, base, seed);
  const y = base + S.top.y, c = [0, 1].map((i) => p.reduce((a, q) => a + q[i], 0) / p.length), roof = col('#c9b49a'); k.polygon('stone', p, y + (S.top.type === 'eaves' ? 1.05 : 0.2), S.top.type === 'eaves' ? col('#b8683f') : roof);
  if (S.top.attic) { const q = p.map((v) => [c[0] + (v[0] - c[0]) * 0.72, c[1] + (v[1] - c[1]) * 0.72]), flip = orient(q) > 0; q.forEach((a, i) => { const d = q[(i + 1) % q.length], W = new Wall(k, { a: flip ? d : a, b: flip ? a : d }, base); W.rect(S.wall[0], 0, W.L, S.top.y, S.top.y + 2.8, 0, S.top.atticCol ? col(S.top.atticCol, S.wall[2]) : col(S.wall[1], S.wall[2] * 0.92)); if (S.top.attic === 'glass' && W.L > 3) { W.rect('vertex', 0.3, W.L - 0.3, S.top.y + 1.1, S.top.y + 2.5, 0.03, col('#7f9ba3')); if (!k.lite) for (let u = 0.3; u < W.L - 0.3; u += 1.4) W.rect('vertex', u, u + 0.07, S.top.y + 1.1, S.top.y + 2.5, 0.05, col('#e8e8e2')); } }); k.polygon('stone', q, y + 2.8, roof); }
}

// real shops: under the arches or in the openings of the ground floor
export const houseBays = (b, H) => split(b).flatMap((q) => baysOf(q.b, q.S, H));
function baysOf(b, S, H) {
  if (S.gf.type === 'windows') return []; const base = baseOf(b, H, S), k = new Kit(true), out = [];
  for (const W of wallsOf(k, b, base, S)) { if (W.shared || (S.only && !S.only.includes(W.i))) continue; const E = (S.edges || {})[W.i] || {}, gf = E.gf || S.gf, us = columns(W.L, S.pitch), pw = bay(W.L, S.pitch), w = Math.min(pw * gf.w, pw - 0.9); us.forEach((u, i) => { if ((E.blank || []).includes(i) || w < 1.5 || (gf.type === 'shops' && i === Math.floor(us.length / 2) && us.length > 1)) return; const q = W.P(u, 0, gf.type === 'arcade' ? -gf.depth + 0.06 : -0.26); out.push({ x: q[0], z: q[2], y: base, nx: W.n[0], nz: W.n[1], dx: W.dir[0], dz: W.dir[1], w: w + 0.05, h: gf.type === 'arcade' ? 4.6 : gf.top + 0.3, key: `h|${b.id}|${W.i}|${i}` }); }); }
  return out;
}
// an arch over a street between two houses: the same wall seen from both sides
function streetArch(k, A, H) {
  const base = H(...A.a) * 0.5 + H(...A.b) * 0.5 + 0.05, wc = col(A.wall, 1.55), tc = col('#ffedd0', 1.2), L = Math.hypot(A.b[0] - A.a[0], A.b[1] - A.a[1]), n = [-(A.b[1] - A.a[1]) / L, (A.b[0] - A.a[0]) / L], T = 1.6, off = ([x, z], d) => [x + n[0] * d, z + n[1] * d];
  const h = () => ({ u0: 0.55, u1: L - 0.55, y0: 0, y1: A.top, rise: (L - 1.1) / 2, d: T / 2 });
  for (const W of [new Wall(k, { a: A.a, b: A.b }, base), new Wall(k, { a: off(A.b, -T), b: off(A.a, -T) }, base)]) { if (k.lite) { W.rect('stone', 0, 0.55, -1, A.h, 0, wc); W.rect('stone', L - 0.55, L, -1, A.h, 0, wc); W.rect('stone', 0.55, L - 0.55, A.top - 0.8, A.h, 0, wc); } else { W.holes('stone', 0, L, 0, A.h, [h()], wc); W.arch('trim', h(), 0.26, 0.05, tc); W.rail(0.1, L - 0.1, A.h, -0.1, 1.0, col('#15231d'), false); } W.profile('trim', 0, L, [[0, A.h - 0.34], [0.18, A.h - 0.08], [0.18, A.h], [0, A.h + 0.02]], tc); }
  const q = [A.a, A.b, off(A.b, -T), off(A.a, -T)]; k.polygon('stone', q, base + A.h, wc);
}
export function buildHouses({ city, H, mats, low }) {
  const group = new THREE.Group(), blocks = new Map(), stats = {}; group.name = 'real houses';
  for (const b of city.buildings) { const S = HOUSES[b.id]; if (!S) continue; let q = blocks.get(S.block); if (!q) blocks.set(S.block, (q = { full: new Kit(false), lite: new Kit(true), pts: [] })); for (const { S: s, b: v } of split(b)) { const base = baseOf(v, H, s); drawHouse(q.full, v, base, s); drawHouse(q.lite, v, base, s); } q.pts.push(...pairs(b.p)); }
  for (const A of ARCHES) { const q = blocks.get(A.block); streetArch(q.full, A, H); streetArch(q.lite, A, H); }
  const list = [...blocks].map(([name, q]) => { const near = pack(q.full.build(mats, `real house ${name}`)), far = pack(q.lite.build(mats, `real house far ${name}`, true)); group.add(near, far); stats[name] = [near.userData.tris, far.userData.tris]; return { near, far, pts: q.pts }; });
  const D = low ? 65 : 150; return { group, stats, batch: (renderer) => { const l = batchHouses(list, 'real houses batch', renderer, low ? 200 : 400); if (l.length) group.add(...l); return l; }, update(cam) { for (const l of list) { let d = 1e9; for (const [x, z] of l.pts) d = Math.min(d, Math.hypot(cam.x - x, cam.z - z)); const on = d < D + (l.near.visible ? 8 : 0); l.show(on); } } };
}
