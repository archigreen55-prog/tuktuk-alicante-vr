// The look of the full map (0.60.0), the same as the drawn map of the TukTuk OS site (client/public/map/tourist-style.json there): its colours, its pictures of
// the places standing on the ground, and our own pins of the stories. fullMap.js owns the view and the finger; this file only knows how things are drawn.
import { iconFailed, iconOf } from './placeIcons.js';

export const COL = { land: '#f6f1e7', sea: '#a9d4e2', shore: '#e9dcc0', park: '#dfe7cc', plaza: '#efe6d4', building: '#ebe1cf', buildingEdge: '#d8cab1', shade: '#d9cdb6', road: '#ffffff', roadEdge: '#e0d4bf', ped: '#ece3d3', palm: '#b4c890', street: '#8b7b67', water: '#4f8499' };

// the pictures stand on the ground: this part of their height is above the point (the ellipse of the shadow in the drawings lies there)
const FOOT = 0.92;
// the size of a picture and of a pin in px for a scale in px per metre; 0: a dot
export const pictureSize = (s, low) => Math.round((s < 0.15 ? 0 : s < 0.34 ? 32 : s < 0.8 ? 46 : s < 1.6 ? 62 : 80) * (low ? 0.88 : 1));
export const pinSize = (s) => (s < 0.5 ? 0 : s < 0.8 ? 21 : s < 1.3 ? 25 : 30);

const sprites = new Map();
// a drawing (SVG) turned into pixels once; null until it has loaded. If it does not come at all, the round sign of the story stands there
export function picture(place, sign = '') {
  const img = iconOf(place), failed = !img && sign && iconFailed(place); if (!img && !failed) return null; let c = sprites.get(place.icon);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = 220; const g = c.getContext('2d'); if (img) g.drawImage(img, 0, 0, 220, 220); else g.drawImage(pin(sign), 30, 24, 160, 193); sprites.set(place.icon, c); } return c;
}
// the pin of a story: the same round sign as over the thing in the city; found ones have a gold ring
export function pin(sign, found) {
  const k = `${sign}|${found ? 1 : 0}`; let c = sprites.get(k); if (c) return c; c = document.createElement('canvas'); c.width = 96; c.height = 116; const g = c.getContext('2d');
  g.fillStyle = 'rgba(43, 45, 66, .18)'; g.beginPath(); g.ellipse(48, 108, 16, 5, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(34, 84); g.lineTo(48, 107); g.lineTo(62, 84); g.closePath(); g.fillStyle = found ? '#e2a92b' : '#2b2d42'; g.fill();
  g.beginPath(); g.arc(48, 48, 42, 0, 7); g.fill(); g.beginPath(); g.arc(48, 48, found ? 36 : 38, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.font = '44px system-ui, "Noto Color Emoji", "Apple Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b2d42'; g.fillText(sign || '📍', 48, 51); sprites.set(k, c); return c;
}

// buildings by squares of 300 m, so that only what is on the screen is drawn
export function tiles(buildings) {
  const m = new Map(); for (const b of buildings) {
    const p = b.p, k = `${Math.floor(p[0] / 300)},${Math.floor(p[1] / 300)}`; let q = m.get(k); if (!q) m.set(k, (q = { path: new Path2D(), x0: 1e9, z0: 1e9, x1: -1e9, z1: -1e9 }));
    q.path.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) q.path.lineTo(p[i], p[i + 1]); q.path.closePath(); for (let i = 0; i < p.length; i += 2) { q.x0 = Math.min(q.x0, p[i]); q.x1 = Math.max(q.x1, p[i]); q.z0 = Math.min(q.z0, p[i + 1]); q.z1 = Math.max(q.z1, p[i + 1]); }
  }
  return [...m.values()];
}

// where the names of the streets can be written: the pieces of a street between the crossings are joined first, then its straight stretches are taken, the longest first
export function streets(roads) {
  const m = new Map(), big = new Set(['primary', 'secondary', 'tertiary']), key = (x, z) => `${Math.round(x)},${Math.round(z)}`;
  for (const r of roads) { if (!r.n) continue; const n = r.n.replace(/^Carrer (de la |de les |dels |del |de l'|de |d')?/i, 'C/ '), q = m.get(n) || m.set(n, { n, big: false, runs: [], parts: [] }).get(n); if (big.has(r.k)) q.big = true; q.parts.push(r.p); }
  for (const q of m.values()) for (const p of join(q.parts, key)) straight(p, q.runs);
  const out = [...m.values()].filter((q) => q.runs.length); for (const q of out) { delete q.parts; q.runs.sort((a, b) => b.l - a.l); q.runs.length = Math.min(5, q.runs.length); } return out.sort((a, b) => b.big - a.big || b.runs[0].l - a.runs[0].l);
}
// pieces that touch with their ends become one line
function join(parts, key) {
  const left = new Set(parts), ends = new Map(), out = [], put = (k, p) => { if (!ends.has(k)) ends.set(k, []); ends.get(k).push(p); }, first = (p) => key(p[0], p[1]), last = (p) => key(p[p.length - 2], p[p.length - 1]);
  const flip = (p) => { const r = []; for (let i = p.length - 2; i >= 0; i -= 2) r.push(p[i], p[i + 1]); return r; }; for (const p of parts) { put(first(p), p); put(last(p), p); }
  for (const p of parts) {
    if (!left.delete(p)) continue; let line = p.slice(); for (let side = 0; side < 2; side++) { for (;;) { const k = last(line), next = (ends.get(k) || []).find((q) => left.has(q)); if (!next) break; left.delete(next); line = line.concat((first(next) === k ? next : flip(next)).slice(2)); } line = flip(line); } out.push(line);
  }
  return out;
}
// stretches that leave their chord by less than 2.5 m
function straight(p, runs) {
  let i = 0; while (i + 3 < p.length) {
    let j = i + 2; const off = (k) => { const dx = p[k] - p[i], dz = p[k + 1] - p[i + 1], l = Math.hypot(dx, dz) || 1; let w = 0; for (let a = i + 2; a < k; a += 2) w = Math.max(w, Math.abs((p[a] - p[i]) * dz - (p[a + 1] - p[i + 1]) * dx) / l); return w; }; while (j + 3 < p.length && off(j + 2) < 2.5) j += 2;
    const dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], l = Math.hypot(dx, dz); if (l > 24) { let a = Math.atan2(dz, dx); if (a > Math.PI / 2) a -= Math.PI; if (a <= -Math.PI / 2) a += Math.PI; runs.push({ x: (p[i] + p[j]) / 2, z: (p[i + 1] + p[j + 1]) / 2, a, l }); } i = j;
  }
}
// hit(box) tells whether something is there already; boxes gets what is written
export function drawStreets(g, list, view, toScreen, boxes) {
  const { s, W, H } = view; if (s < 0.5) return; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = COL.land; g.fillStyle = COL.street;
  for (const q of list) {
    if (!q.big && s < 0.85) break; g.font = `600 ${q.big ? 12 : 11}px system-ui, sans-serif`; const w = q.w || (q.w = g.measureText(q.n).width);
    for (const r of q.runs) {
      const room = r.l * s - w - 10; if (room < 0) break; const c = Math.cos(r.a), k = Math.sin(r.a); let [x, y] = toScreen(r.x, r.z);
      { const go = Math.max(-room / 2, Math.min(room / 2, (W / 2 - x) * c + (H / 2 - y) * k)); x += go * c; y += go * k; }   // the name slides along its street towards the middle of the screen
      if (x < 20 || y < 10 || x > W - 20 || y > H - 10) continue; const n = Math.ceil(w / 14), own = Array.from({ length: n }, (_, i) => { const d = (i + 0.5) * w / n - w / 2; return [x + c * d - 8, y + k * d - 8, x + c * d + 8, y + k * d + 8]; });
      if (own.some((a) => boxes.some((b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]))) continue; boxes.push(...own); g.save(); g.translate(x, y); g.rotate(r.a); g.strokeText(q.n, 0, 0); g.fillText(q.n, 0, 0); g.restore(); break;
    }
  }
}

const free = (a, boxes) => !boxes.some((b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
function name(g, text, x, y, boxes, { must = false, color = '#2b2d42', px = 13 } = {}) {
  g.font = `700 ${px}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width, b = [x - w / 2 - 2, y - px * 0.62, x + w / 2 + 2, y + px * 0.62]; if (!must && !free(b, boxes)) return; boxes.push(b); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(255, 252, 244, .95)'; g.strokeText(text, x, y); g.fillStyle = color; g.fillText(text, x, y);
}
// the pictures of the places. rows: [{ id, title, x, y (px), place, sign, target, start, stop: number, state, passed, pri }], the most important first
export function drawPictures(g, rows, s, low, boxes, hits, names) {
  const size = pictureSize(s, low);
  for (const r of rows) {
    const strong = r.target || r.start || r.stop, img = size || strong ? picture(r.place, r.sign) : null; let k = strong ? Math.max(40, size) : size, box = null;
    if (img) for (const z of strong ? [k] : [k, Math.round(k * 0.66)]) { const b = [r.x - z * 0.4, r.y - z * FOOT, r.x + z * 0.4, r.y + z * 0.06]; if (strong || free(b, boxes)) { k = z; box = b; break; } }
    if (r.target) { g.beginPath(); g.ellipse(r.x, r.y, k * 0.55 + 5 * Math.sin(performance.now() / 300), k * 0.24 + 2.4 * Math.sin(performance.now() / 300), 0, 0, 7); g.fillStyle = 'rgba(255, 64, 32, .34)'; g.fill(); }
    if (!box) { g.beginPath(); g.arc(r.x, r.y, strong ? 9 : 4.5, 0, 7); g.fillStyle = r.target ? '#ff4020' : r.start ? '#2e9e57' : r.stop ? '#ff8a00' : '#c9803c'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fffaf0'; g.stroke(); hits.push({ id: r.id, x: r.x, y: r.y, box: [r.x - 6, r.y - 6, r.x + 6, r.y + 6] }); boxes.push([r.x - 6, r.y - 6, r.x + 6, r.y + 6]); if (strong && !r.stop) names.push({ text: r.title, x: r.x, y: r.y + 20, must: !!r.target, color: r.target ? '#c4210a' : '#2b2d42', px: low ? 12 : 13 }); continue; }
    g.globalAlpha = r.state === 'done' ? 0.55 : 1; g.imageSmoothingQuality = 'high'; g.drawImage(img, r.x - k / 2, r.y - k * FOOT, k, k); g.globalAlpha = 1; boxes.push(box); hits.push({ id: r.id, x: r.x, y: r.y - k * 0.45, box });
    const tag = r.start ? '▶' : r.stop ? String(r.stop) : ''; if (tag) { const x = r.x - k * 0.36, y = r.y - k * 0.8; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fillStyle = r.start ? '#2e9e57' : r.state === 'done' ? '#7a8590' : '#ff8a00'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fffaf0'; g.stroke(); g.fillStyle = '#fff'; g.font = '700 13px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tag, x, y + 0.5); } else if (r.passed) { g.beginPath(); g.arc(r.x + k * 0.34, r.y - k * 0.78, 4.5, 0, 7); g.fillStyle = '#ff8a00'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fffaf0'; g.stroke(); }
    if (s >= 0.34 || strong) names.push({ text: r.title, x: r.x, y: r.y + 11, must: !!r.target, color: r.target ? '#c4210a' : '#2b2d42', px: low ? 12 : 13 });
  }
}
// the pins of the stories: [{ id, x, y, sign, found, title, now, small }], the big ones first; a small one is a dot until the houses are large
export function drawPins(g, rows, s, boxes, hits, names) {
  const k = pinSize(s);
  for (const r of rows) {
    const z = r.now ? Math.max(34, k + 6) : r.small ? (s >= 1.25 ? Math.round(k * 0.8) : 0) : k, b = [r.x - z * 0.42, r.y - z * 1.15, r.x + z * 0.42, r.y];
    if (r.now || (z && free(b, boxes))) { g.drawImage(pin(r.sign, r.found), r.x - z / 2, r.y - z * 1.13, z, z * 1.208); boxes.push(b); hits.push({ id: r.id, x: r.x, y: r.y - z * 0.6, box: b }); if (r.now || s >= (r.small ? 2 : 1.25)) names.push({ text: r.title, x: r.x, y: r.y + 9, must: r.now, px: 12 }); }
    else if (s >= (r.small ? 0.5 : 0.2)) { g.beginPath(); g.arc(r.x, r.y, s < 0.4 || r.small ? 2.6 : 3.6, 0, 7); g.fillStyle = r.found ? '#e2a92b' : '#2b2d42'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#fffaf0'; g.stroke(); if (s >= 0.4) hits.push({ id: r.id, x: r.x, y: r.y, box: [r.x - 4, r.y - 4, r.x + 4, r.y + 4] }); }
  }
}
export function drawNames(g, names, boxes) { for (const n of names) name(g, n.text, n.x, n.y, boxes, n); }
// what is under the finger: the nearest thing within 14 px of its edge
export function hitAt(hits, x, y) {
  let best = null, score = 1e9; for (const h of hits) { const [a, b, c, d] = h.box, dx = Math.max(a - x, 0, x - c), dy = Math.max(b - y, 0, y - d), out = Math.hypot(dx, dy); if (out > 14) continue; const q = out * 3 + Math.hypot(h.x - x, h.y - y); if (q < score) { score = q; best = h; } } return best;
}
