// The small things of the Barrio de Santa Cruz that its houses, lanes and stairs share: pots, awnings, window grilles, tiles, lanterns, rubble.
import { col } from './kit.js';
import { CRUZ, part } from './santaCruzArt.js';

export const WHITE = '#f8f6f0', BLUE = '#1f5fae', SKY = '#4c9fd6', RED = '#87443a', IRON = col('#1d2023'), CLAY = col('#b5583a'), RUBBLE = col('#eed3a8', 1.6), COPE = col('#e2d3b4', 1.35), TILE = col('#ffffff', 0.95), LEAF = col('#ffffff', 1.15), DARK = col('#2a211c');

// ---------- flowers ----------
// a clay pot with a plant: crossed cards of leaves, small bright cards for the flowers. y is a height of the world
const CELLS = ['red', 'bush', 'pink', 'mixed', 'agave', 'basil', 'red', 'bush'];
export const cards = (k, cell, x, z, y, w, h, turn) => { const up = [0, 0.85, 0.5], [u0, v0, u1, v1] = CRUZ[cell]; for (const a of [turn, turn + 1.57]) { const c = Math.cos(a) * w, d = Math.sin(a) * w; k.quad('cruz', [[x - c, y, z - d], [x + c, y, z + d], [x + c, y + h, z + d], [x - c, y + h, z - d]], [up, up, up, up], [u0, v0, u1, v0, u1, v1, u0, v1], LEAF); } };
export function pot(k, x, z, y, s, r, blue = false, cell = null) {
  if (k.lite) return; k.revolve('vertex', x, z, y, [[0.12 * s, 0], [0.19 * s, 0.32 * s], [0.215 * s, 0.33 * s], [0.215 * s, 0.38 * s]], 7, blue ? col('#2f6fb8') : CLAY);
  cell ||= CELLS[Math.floor(r * 97) % CELLS.length]; const h = (cell === 'agave' ? 0.85 : 0.45 + r * 0.55) * s; cards(k, cell, x, z, y + 0.3 * s, h * (cell === 'agave' ? 0.62 : 0.5), h, r * 6);
}
// a pot on the wall: painted Talavera ware or plain clay, geraniums over it
export const wallPot = (W, u, y, r, talavera = false) => { if (W.k.lite) return; if (talavera) W.image('cruz', u - 0.13, u + 0.13, y - 0.04, y + 0.2, 0.17, CRUZ.talavera, LEAF); else W.box('vertex', u - 0.09, u + 0.09, y, y + 0.17, 0.02, 0.17, CLAY); W.image('cruz', u - 0.2, u + 0.2, y + 0.12, y + 0.48, 0.13, CRUZ[CELLS[Math.floor(r * 31) % 4]], LEAF); };
export const trough = (W, u0, u1, y, z, r) => { if (W.k.lite) return; W.box('vertex', u0, u1, y, y + 0.17, z - 0.18, z, CLAY); const n = Math.max(1, Math.round((u1 - u0) / 0.42)); for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * i) / n, c = u0 + ((u1 - u0) * (i + 1)) / n; W.image('cruz', a - 0.04, c + 0.04, y + 0.1, y + 0.5, z - 0.06 + (i % 2) * 0.05, CRUZ[CELLS[(Math.floor(r * 50) + i) % 4]], LEAF); } };
// a window grille with a belly, a striped awning, a straw blind hung out over the rail
export const belly = (W, u0, u1, y0, y1) => { const h = y1 - y0, P = [[0, 0.05], [0.12, 0.3], [0.34, 0.33], [0.62, 0.14], [1, 0.06]]; for (let i = 1; i < P.length; i++) { const [a, z0] = P[i - 1], [b, z1] = P[i]; W.strip('cruz', u0, u1, y0 + h * a, z0, y0 + h * b, z1, 0.1, 1, LEAF, part('belly', 0, a, 1, b)); } };
export const awning = (W, u0, u1, y, kind) => { W.strip('cruz', u0, u1, y - 0.42, 0.95, y, 0.03, 0.8, 0.5, LEAF, part(kind, 0, 0.3, 1, 1)); W.strip('cruz', u0, u1, y - 0.62, 0.95, y - 0.42, 0.95, 0, 1, LEAF, part(kind, 0, 0, 1, 0.3)); };
export const blind = (W, u0, u1, y1, out) => { W.strip('cruz', u0, u1, y1 - 0.75, 0.16, y1, 0.04, 0.1, 1, LEAF, part('blind', 0, 0.5, 1, 1)); W.strip('cruz', u0, u1, y1 - 1.35, out, y1 - 0.75, 0.16, 0.4, 0.9, LEAF, part('blind', 0, 0, 1, 0.5)); };
// rough stones in mortar: santaCruzArt.js paints 2 m of them
const STONES = col('#ffffff', 1.12);
export const rubble = (W, u0, u1, y0, y1, z) => { if (y1 > y0) W.strip('rubble', u0, u1, y0, z, y1, z, 0, 1, STONES, [u0 / 2 + W.seed, y0 / 2, u1 / 2 + W.seed, y1 / 2]); };
export const lantern = (k, W, u, y) => { W.box('vertex', u - 0.02, u + 0.02, y + 0.36, y + 0.4, 0, 0.3, IRON); const q = W.P(u, 0, 0.28); k.revolve('vertex', q[0], q[2], W.base, [[0.05, y], [0.11, y + 0.26]], 4, col('#fff0cf', 1.2)); k.revolve('vertex', q[0], q[2], W.base, [[0.14, y + 0.26], [0.03, y + 0.38]], 4, IRON); };
// a dado of painted tiles
export const azulejo = (W, u0, u1, y0, y1, kind = 'tilesA') => { for (let y = y0; y < y1 - 0.02; y += 0.8) for (let u = u0; u < u1 - 0.02; u += 0.8) { const a = Math.min(0.8, u1 - u), b = Math.min(0.8, y1 - y); W.image('cruz', u, u + a, y, y + b, 0.03, part(kind, 0, 0, a / 0.8, b / 0.8), LEAF); } };
export const ring = (W, h, w, c) => { if (W.k.lite) return; for (const [a, b, y0, y1] of [[h.u0 - w, h.u0, h.y0, h.y1 + w], [h.u1, h.u1 + w, h.y0, h.y1 + w], [h.u0, h.u1, h.y1, h.y1 + w]]) W.rect('vertex', a, b, y0, y1, 0.02, c); };
