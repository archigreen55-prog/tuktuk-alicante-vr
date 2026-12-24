// The walk drawn on the picture of the city: from the streets of city-view.json (projected with the camera of the picture) and the walk of a call, a list of points like 'terminal pdm expl market … pdm terminal'.
// A stop may have `at`, another point for its number, where two numbers would crowd each other: the promenade is half a kilometre long.
// Gives for each of the two pictures the line, the places of the numbers, the side of each label (wide picture only, a phone shows the numbers without names) and the moment when the line reaches a number.
const POINT = { stamps: 'hall', crafts: 'faz' };
const DRAW = 4.2, WAIT = 0.5;   // seconds; the same in page.css (.draw)
const leg = (V, a, b) => { if (a === 'lift' && b === 'castle') return V.legs.lift; if (a === 'castle' && b === 'lift') return [...V.legs.lift].reverse(); const f = V.legs[`${a}>${b}`]; if (f) return f; const r = V.legs[`${b}>${a}`]; if (!r) throw new Error(`no way from ${a} to ${b} in city-view.json`); return [...r].reverse(); };
// the moment (0…1) when cubic-bezier(.4,.1,.4,1) has gone the part p of the way
const bez = (a, b, u) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
const moment = (p) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (bez(0.1, 1, m) < p) lo = m; else hi = m; } return bez(0.4, 0.4, lo); };
// numbers that stand closer than a finger can tell are moved apart, in pixels of a picture that is `wide` pixels wide
function apart(P, W, H, gap) {
  const Q = P.map(([x, y]) => [Math.min(W - gap * 0.6, Math.max(gap * 0.6, x * W)), y * H]);
  for (let k = 0; k < 60; k++) for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) { let dx = Q[j][0] - Q[i][0], dy = Q[j][1] - Q[i][1], d = Math.hypot(dx, dy); if (d >= gap - 0.01) continue; if (d < 0.5) { dx = 1; dy = 0; d = 1; } const s = (gap - d) / 2 / d; Q[i][0] -= dx * s; Q[i][1] -= dy * s; Q[j][0] += dx * s; Q[j][1] += dy * s; }
  return Q.map(([x, y]) => [x / W, y / H]);
}
// where a name stands by its number: right, left, above, below, and above or below with its end over the number (classes of page.css)
export const SIDES = ['', 'l', 'u', 'd', 'u e', 'u b', 'd e', 'd b'];
const box = ([x, y], side, w) => (side < 2 ? [side ? x - 20 - w : x + 20, y - 14, w, 28] : [side < 4 ? x - w / 2 : side % 2 ? x - 15 : x + 15 - w, side === 2 || side === 4 || side === 5 ? y - 47 : y + 19, w, 28]);
const cross = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
function sides(dots, names, route, ship) {
  const scenes = [1280, 1000].map((W, i) => ({ W, k: 3 - i * 2, D: dots.map(([x, y]) => [x * W, y * W / 2]), R: route.map(([x, y]) => [x * W, y * W / 2]), S: [ship[0] * W - 60, ship[1] * W / 2, 120, 26] })), wide = names.map((s) => s.length * 8.7 + 17), cost = (pick) => {
    let sum = 0; for (const { W, k: often, D, R, S } of scenes) { let c = 0; const B = D.map((d, i) => box(d, pick[i], wide[i]));
      for (let i = 0; i < B.length; i++) { const b = B[i]; if (b[0] < 6) c += 9000; if (b[0] + b[2] > W * 0.57) c += 2500; c += cross(b, S) * 4; for (let j = 0; j < B.length; j++) { if (j > i) c += cross(b, B[j]) * 12; if (j !== i) c += cross(b, [D[j][0] - 16, D[j][1] - 16, 32, 32]) * 12; } for (const [x, y] of R) if (x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]) c += 14; c += [0, 6, 16, 20, 30, 30, 34, 34][pick[i]]; } sum += c * often; } return sum; };
  let best = null, low = Infinity;
  for (let s = 0; s < 40; s++) { const pick = dots.map((_, i) => (s * 7 + i * (s % 5) + (s >> 2)) % 8); let c = cost(pick); for (let go = true; go;) { go = false; for (let i = 0; i < pick.length; i++) for (let k = 0; k < 8; k++) { const was = pick[i]; if (k === was) continue; pick[i] = k; const d = cost(pick); if (d < c - 1e-6) { c = d; go = true; } else pick[i] = was; } } if (c < low) { low = c; best = [...pick]; } }
  return { pick: best, low };
}
export function cityView(V, page, names) {
  const pts = page.walk.split(' '), stops = page.stops.filter((s) => s.n), out = {};
  for (const v of ['wide', 'tall']) {
    const C = V[v], route = []; let long = 0; const reach = {};
    pts.forEach((p, i) => { if (i) for (const q of leg(C, pts[i - 1], p)) { const last = route[route.length - 1]; if (last) { const d = Math.hypot((q[0] - last[0]) * C.w, (q[1] - last[1]) * C.h); if (d < 1e-6) continue; long += d; } route.push(q); } (reach[p] = reach[p] || []).push(long); });
    let from = 0; const at = stops.map((s) => { const p = POINT[s.key] || s.key, r = (reach[p] || []).find((d) => d >= from - 1e-6) ?? (reach[p] || [])[0]; if (r === undefined) throw new Error(`${page.id}: the walk does not come to ${p}`); from = r; return r / long; });
    const places = apart(stops.map((s) => C.at[s.at || POINT[s.key] || s.key]), v === 'wide' ? 1160 : 400, v === 'wide' ? 580 : 400 * C.h / C.w, v === 'wide' ? 31 : 28);
    out[v] = { w: C.w, h: C.h, ship: C.ship, route, dots: places, wait: at.map((p) => +(WAIT + DRAW * moment(p)).toFixed(2)) };
  }
  const S = sides(out.wide.dots, names, out.wide.route, V.wide.ship); out.wide.side = S.pick; out.low = S.low;
  return out;
}
