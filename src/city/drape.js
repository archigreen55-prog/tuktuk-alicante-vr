// Flat layers (roads, pavements, zebras, plazas, parks) have to lie where the tuk-tuk drives: the physics takes the height of the ground at
// every point, a triangle is a flat plane between its three corners. Where the ground bends under a triangle (the foot of a wall beside an
// avenue, a street cut into a hill) the drawn asphalt stood metres above the road, and the tuk-tuk drove under it. follow() cuts such a
// triangle until it stays within OVER / UNDER of the ground. An edge is split by a rule that looks only at its two ends, so two triangles that share
// an edge are cut alike and no crack opens between them.
export const OVER = 0.22, UNDER = 0.45;   // m the drawn layer may stand above the ground (it hides the wheels) and below it (the tuk-tuk floats)
const off = (d) => d > OVER || d < -UNDER;   // d: layer minus ground
const MIN_EDGE = 2;            // m: shorter edges are left alone (a step of the height data)
const EVERY = 1.25;              // m between the points where an edge is compared with the ground
const SLIVER = 0.1;              // m2: nothing this small is cut further

const length = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);
// does the straight edge a-b ([x, y, z, ...]) leave the ground?
function bends(H, lift, a, b) {
  const L = length(a, b);
  if (L < MIN_EDGE) return false;
  const n = Math.max(2, Math.ceil(L / EVERY));
  for (let k = 1; k < n; k++) {
    const t = k / n;
    if (off(a[1] + (b[1] - a[1]) * t - H(a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t) - lift)) return true;
  }
  return false;
}
// the middle of an edge, put on the ground; further numbers of a vertex (the road shader's) are interpolated
function middle(H, lift, a, b) {
  const m = a.map((v, i) => (v + b[i]) / 2);
  m[1] = H(m[0], m[2]) + lift;
  return m;
}

// a, b, c: [x, y, z, ...more], y already on the ground; emit(a, b, c) gets the pieces
export function follow(H, lift, a, b, c, emit, inner = 2) {
  // a sliver is left whole (every cut at least halves the area, so this also ends the cutting)
  if (Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) < 2 * SLIVER) { emit(a, b, c); return; }
  const ab = bends(H, lift, a, b), bc = bends(H, lift, b, c), ca = bends(H, lift, c, a);
  const cut = (p, q, r, n = inner) => follow(H, lift, p, q, r, emit, n);
  if (ab && bc && ca) { const m = middle(H, lift, a, b), n = middle(H, lift, b, c), o = middle(H, lift, c, a); cut(a, m, o); cut(m, b, n); cut(o, n, c); cut(m, n, o); return; }
  // turn the corners so that the split edges come first
  if (!ab && bc) return cut(b, c, a);
  if (ca && !bc) return cut(c, a, b);
  if (ab && bc) { const m = middle(H, lift, a, b), n = middle(H, lift, b, c); cut(m, b, n); cut(a, m, n); cut(a, n, c); return; }
  if (ab) { const m = middle(H, lift, a, b); cut(a, m, c); cut(m, b, c); return; }
  // the edges lie well: a hump or a hollow may still sit inside (at most `inner` times, the rim stays as it is)
  if (inner > 0 && Math.max(length(a, b), length(b, c), length(c, a)) > 2 * MIN_EDGE) {
    const m = a.map((v, i) => (v + b[i] + c[i]) / 3), y = H(m[0], m[2]) + lift;
    if (off(m[1] - y)) { m[1] = y; cut(a, b, m, inner - 1); cut(b, c, m, inner - 1); cut(c, a, m, inner - 1); return; }
  }
  emit(a, b, c);
}

// the points of an edge as follow() cuts it, both ends included (for what hangs on the rim of a layer)
export function chain(H, lift, a, b, out = [a]) {
  if (bends(H, lift, a, b)) { const m = middle(H, lift, a, b); chain(H, lift, a, m, out); chain(H, lift, m, b, out); } else out.push(b);
  return out;
}
