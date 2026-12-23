// The Christmas market on the middle walk of Avinguda de Federico Soto and the pink light on the Mercado Central, drawn by eye after press
// photos (docs/report-christmas.md). The row stands on the right hand towards Luceros, as the press writes; the number of stalls is a guess.
import { pairs, rand } from '../geo.js';
import { Place } from './displays.js';

const TAN = '#a27a48', TAN2 = '#94703f', GREEN = '#3a8a18', PALE = '#b9b7ae', CREAM = '#bfa983', DARK = '#2a2119', TILE = ['#9c8a6e', '#968367', '#806655'];
const GOODS = ['#8c2430', '#c9a24a', '#2c5a6a', '#d8cbb0', '#5a3470', '#2f6a44', '#b8602a'];
export const WALK = { x: -357, z: 62, u: [0.4922, 0.8705], from: 67, to: 160, side: -3.7 };   // from Luceros down to the sea

// a stall: open to the walk, a counter, lit goods inside, a green board on top, a cream awning
function stall(p, i) {
  const { led } = p.t, W = 1.62, B0 = -1.25, B1 = 1.0, q = (a, y, b) => p.P(a, y, b), up = (a0, b0, a1, b1, y0, y1, c) => p.solid([q(a0, y0, b0), q(a1, y0, b1), q(a1, y1, b1), q(a0, y1, b0)], c), warm = i % 3 !== 1;
  for (const s of [-1, 1]) { if (s > 0) up(W, B1, W, B0, -0.4, 2.5, TAN); else up(-W, B0, -W, B1, -0.4, 2.5, TAN); up(s * W - 0.05, B1 + 0.02, s * W + 0.05, B1 + 0.02, 0, 2.5, PALE); }
  up(W, B0, -W, B0, -0.4, 2.5, TAN2); up(-W, B1, W, B1, -0.4, 0.92, i % 2 ? TAN : '#6f6a62'); p.solid([q(-W, 0.92, B1 + 0.12), q(W, 0.92, B1 + 0.12), q(W, 0.92, 0.2), q(-W, 0.92, 0.2)], PALE);
  up(-W, -0.1, W, -0.1, 0.92, 2.5, DARK); led.art(warm ? 'goods' : 'wares', [q(-W + 0.06, 0.94, -0.06), q(W - 0.06, 0.94, -0.06), q(W - 0.06, 2.46, -0.06), q(-W + 0.06, 2.46, -0.06)], warm ? [0.85, 0.72, 0.52] : [0.8, 0.84, 0.88], i % 2 ? [0, 1] : [1, 0]);
  for (let j = 0; j < 7; j++) { const a = -1.35 + j * 0.44, h = 0.1 + rand(i * 7 + j) * 0.2, w = 0.13 + rand(i + j * 5) * 0.06, c = GOODS[(i * 3 + j) % GOODS.length], y = 0.92; up(a - w, 1.0, a + w, 1.0, y, y + h, c); p.solid([q(a - w, y + h, 1.0), q(a + w, y + h, 1.0), q(a + w, y + h, 0.7), q(a - w, y + h, 0.7)], c); up(a + w, 1.0, a + w, 0.7, y, y + h, c); up(a - w, 0.7, a - w, 1.0, y, y + h, c); }
  if (!warm) for (let j = 0; j < 5; j++) up(-1.4 + j * 0.3, 0.55, -1.16 + j * 0.3, 0.55, 1.5, 2.3, GOODS[(i + j * 2) % GOODS.length]);   // scarves on a rail
  // the board runs round the top, a white frame above and below it
  const E = W + 0.1, F = B1 + 0.16, G = B0 - 0.08, ringOf = [[-E, F, E, F], [E, F, E, G], [E, G, -E, G], [-E, G, -E, F]]; for (const [a0, b0, a1, b1] of ringOf) for (const [y0, y1, c] of [[2.42, 2.5, PALE], [2.5, 3.06, GREEN], [3.06, 3.14, PALE]]) up(a0, b0, a1, b1, y0, y1, c);
  p.solid([q(-E, 3.1, F), q(E, 3.1, F), q(E, 3.1, G), q(-E, 3.1, G)], '#8b8a84'); p.solid([q(-W, 2.12, B1 + 0.95), q(W, 2.12, B1 + 0.95), q(W, 2.45, B1), q(-W, 2.45, B1)], CREAM); up(-W, B1 + 0.95, W, B1 + 0.95, 1.98, 2.12, CREAM);
  p.solid([q(-W, 2.44, B1), q(W, 2.44, B1), q(W, 2.11, B1 + 0.95), q(-W, 2.11, B1 + 0.95)], CREAM);
  led.glow(q(0, 1.7, 0.7), 1.9, warm ? [0.34, 0.22, 0.08] : [0.2, 0.22, 0.24]); const m = q(0, 0, 2.6); p.t.pool(m[0], m[2], 5.5, warm ? [135, 92, 44] : [112, 112, 108]);
  return [[-E, F], [E, F], [E, G], [-E, G]].flatMap(([a, b]) => { const v = q(a, 0, b); return [v[0], v[2]]; });
}

export function fair(t, lamps) {
  const { x, z, u: [ux, uz], from, to, side } = WALK, at = (s, o) => [x + ux * s - uz * o, z + uz * s + ux * o], prints = [];
  // the paved walk instead of the lawn
  const face = new Place(t, x, z, ux, uz), S = 2.7, C = 2.7, P = (s, o) => { const [a, b] = at(s, o); return [a, t.H(a, b) + 0.14, b]; };
  for (let s = from - 1, i = 0; s < to; s += S, i++) for (let j = -2; j < 2; j++) face.solid([P(s, j * C), P(s, (j + 1) * C), P(s + S, (j + 1) * C), P(s + S, j * C)], (i % 3 === 0 && (j === 0 || j === -1)) ? TILE[2] : TILE[(i + j + 2) % 2]);
  for (let s = from + 1.8, i = 0; s < to - 1.8; s += 3.85) { const [a, b] = at(s, side); if (lamps.some(([p, q]) => Math.hypot(p - a, q - b) < 2.3)) continue; prints.push(stall(new Place(t, a, b, ux, uz), i++)); }
  return prints;
}

// the front of the market under pink floodlights, "Feliz Navidad" over its stairs. MID: metres from the west end to the gate (market.js)
export function marketLight(t, b) {
  const p = pairs(b.p), [ax, az] = p[16], [cx, cz] = p[6], L = Math.hypot(cx - ax, cz - az), MID = 20.95; let ux = (cx - ax) / L, uz = (cz - az) / L; const mx = p.reduce((s, q) => s + q[0], 0) / p.length, mz = p.reduce((s, q) => s + q[1], 0) / p.length, ox = ax + ux * MID, oz = az + uz * MID;
  if ((mx - ox) * -uz + (mz - oz) * ux > 0) { ux = -ux; uz = -uz; }
  const f = new Place(t, ox, oz, ux, uz), g = f.P(0, 0, 5.5), wash = (a0, a1, y0, y1, z, c) => t.led.art('solid', [f.P(a0, y0, z), f.P(a1, y0, z), f.P(a1, y1, z), f.P(a0, y1, z)], c); f.y = t.H(g[0], g[2]);
  const PINK = [190, 58, 92], ROSE = [0.075, 0.008, 0.026];
  for (let a = -18; a <= 18; a += 6) { const q = f.P(a, 0, 2.2); t.pool(q[0], q[2], 5.5, PINK); } for (let i = 0; i < 7; i++) { const a = 2.2 + i * 0.75; t.pool(-28.2 + Math.cos(a) * 9.6, -232.6 + Math.sin(a) * 9.6, 5, PINK); }
  for (const s of [-1, 1]) { wash(Math.min(s * 3.75, s * 7.45), Math.max(s * 3.75, s * 7.45), 7.2, 16, 1.62, ROSE); wash(Math.min(s * 7.5, s * 10.6), Math.max(s * 7.5, s * 10.6), 4, 16.5, 0.62, ROSE); }
  wash(-3.7, 3.7, 8.9, 19.8, 0.5, ROSE); t.led.glow(f.P(0, 13, 3), 11, [0.16, 0.02, 0.05]); t.led.glow([-28.2, f.y + 10, -232.6], 11, [0.14, 0.02, 0.05]);
  t.led.art('feliz', [f.P(-5.4, 5.7, 4.95), f.P(5.4, 5.7, 4.95), f.P(5.4, 8.7, 4.95), f.P(-5.4, 8.7, 4.95)], [1, 1, 1]);
}
