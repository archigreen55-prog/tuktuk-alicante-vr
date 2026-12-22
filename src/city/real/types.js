// Typical houses of Alicante for the houses nobody has redrawn from a photo yet: a type, not a portrait of the real house.
// The type follows from the district, the height and a hash (the map knows no year of building). A look from data/house-looks.json always wins.
// Same fields as there, plus glass: glass balconies, toldo: roll-out awnings over the balconies (one colour for the house, as its owners agree on).
import { ihash } from './hash.js';

const PLASTER = ['#e9dfc8', '#dccba6', '#d2cfc6', '#eeeae0', '#d3ab8b', '#e3c79a'], BRICK = ['#b98d76', '#ad8470', '#c4a486', '#cdb08e', '#a07c6c', '#c09a80'], PAINTED = ['#ecdcae', '#e3bf6a', '#e5b79a', '#d9a48e', '#cfd8c8', '#c9d3da', '#f0e9da', '#d7b98c'], WHITE = ['#efeeea', '#e4e2dc', '#d9d9d6', '#c9c4ba'];
const pick = (list, r) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
const near = (x, z, cx, cz, r) => Math.hypot(x - cx, z - cz) < r;
// the quarter at the foot of the castle, and the centre between the Rambla, Luceros and the Explanada
const inOldTown = (x, z) => x > 300 && x < 700 && z > -210 && z < 40;
const inCentre = (x, z) => near(x, z, 190, 0, 260) || near(x, z, 233, 250, 280) || near(x, z, -40, -20, 260);

export function typeOf(b, i, styles) {
  const style = styles[b.s || 0]; if (style === 'office' || style === 'civic') return null;
  const [x, z] = b.p, lv = b.lv || Math.max(1, Math.round((b.h - 1.9) / 3)), r = (n) => ihash(i, 90 + n, 17);
  if (style === 'old' || (inOldTown(x, z) && b.h < 17 && r(0) < 0.72)) return 'old';
  if (lv <= 2) return r(0) < 0.5 ? 'old' : 'plain';
  if (lv <= 6 && (style === 'classic' || (inCentre(x, z) && r(0) < 0.5) || r(0) < 0.08)) return 'twenties';
  return r(1) < (lv >= 5 ? 0.17 : 0.1) ? 'modern' : 'sixties';
}
export function typicalLook(type, i) {
  const r = (n) => ihash(i, 110 + n, 17);
  if (type === 'twenties') return { style: 'classic', wall: pick(PAINTED, r(0)), bal: r(1) < 0.45 ? 'all' : 'even', mirador: r(2) < 0.35 };
  if (type === 'sixties') { const brick = r(0) < 0.42; return { style: 'ensanche', wall: pick(brick ? BRICK : PLASTER, r(1)), brick, bal: r(2) < 0.62 ? 'all' : 'even', solid: r(3) < 0.45, toldo: r(4) < 0.68 }; }
  if (type === 'modern') return { style: 'ensanche', wall: pick(WHITE, r(1)), bal: r(2) < 0.7 ? 'all' : 'even', solid: true, glass: true };
  if (type === 'old') return { style: 'old' };   // colours and balconies stay with the rules of the old houses
  return null;
}
