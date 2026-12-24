// The things on the road (0.25.0): coins, horchata (nitro), chilli (super turbo), magnet, parasol (shield) in a race or a clock in Crazy Tuk.
// They stand along the way, a little off the best line, always at the same places of a track. Every phone has its own set: in a live race nobody
// takes a friend's coin. No three.js here (the pictures: pickupsView.js).
export const PICK = {
  every: 75, from: 60, tail: 40,       // m between the groups, m free after the start and before the finish
  order: ['coin', 'nitro', 'coin', 'magnet', 'coin', 'nitro', 'coin', 'guard', 'coin', 'nitro', 'coin', 'super'],   // guard: 'shield' or 'time'
  coins: 5, gap: 8, side: 2.6, far: 3.2, // coins of a group, m between them, m the row / the others stand off the line
  reach: { coin: 1.5, other: 1.9 },    // m from the middle of the tuk-tuk
  coin: { eur: 1, nitro: 0.03 }, nitro: 0.5, superTime: 4, time: 5,   // €, share of the tank; s of burning for nothing; s on the clock
  magnetTime: 10, magnetReach: 13, fly: 0.22, shieldTime: 10,
  back: 45,                            // s until a taken thing stands there again (free ride only)
};

const at = (pts, cum, s) => { let lo = 1, hi = pts.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < s) lo = m + 1; else hi = m; } const a = pts[lo - 1], b = pts[lo], L = cum[lo] - cum[lo - 1] || 1, k = (s - cum[lo - 1]) / L; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / L, (b[1] - a[1]) / L]; };

export class Pickups {
  // lines: polylines [[x, z], ...]; free(x, z): no wall there; guard: 'shield' | 'time' | null; again: the things come back (free ride)
  constructor(lines, { free = () => true, guard = 'shield', again = false } = {}) {
    this.items = []; this.again = again; this.reset(); let turn = 0; const cells = new Map(), key = (x, z) => `${Math.round(x / 5)},${Math.round(z / 5)}`;
    const add = (k, x, z, s, row = -1) => {   // row: the coins of a group belong together (src/audio/coinTune.js)
      if (!free(x, z)) return false; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of cells.get(key(x + i * 5, z + j * 5)) || []) if (Math.hypot(o.x - x, o.z - z) < 4) return false;   // a street driven twice
      const it = { k, x, z, s, row, taken: false, fly: 0, wait: 0 }; this.items.push(it); const c = key(x, z); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(it); return true;
    };
    for (const pts of lines) {
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const total = cum[cum.length - 1], from = again ? 25 : PICK.from;
      for (let s = from; s < total - (again ? 15 : PICK.tail); s += PICK.every) {
        let k = PICK.order[turn % PICK.order.length]; const sign = turn * 7 % 3 ? 1 : -1; turn++; if (k === 'guard') { if (!guard) continue; k = guard; }
        if (k === 'coin') for (let i = 0; i < PICK.coins; i++) { const q = s + i * PICK.gap; if (q > total - 8) break; const [x, z, dx, dz] = at(pts, cum, q), o = PICK.side * sign * Math.cos(i / (PICK.coins - 1) * Math.PI); add('coin', x - dz * o, z + dx * o, q, turn) || add('coin', x - dz * o / 2, z + dx * o / 2, q, turn); }   // the row crosses the road
        else { const [x, z, dx, dz] = at(pts, cum, s), o = PICK.far * sign; [1, -1, 0.6, -0.6, 0].some((f) => add(k, x - dz * o * f, z + dx * o * f, s)); }
      }
    }
  }
  reset() { for (const it of this.items) { it.taken = false; it.fly = 0; it.wait = 0; } this.magnet = 0; this.shield = 0; this.count = 0; this.near = []; this.px = null; }
  // me: { x, z }; s: the way driven along the line (a race) or null. Returns the things taken in this frame: [{ k, x, z }]
  update(dt, me, s = null) {
    const out = [], ax = this.px ?? me.x, az = this.pz ?? me.z; let ex = me.x - ax, ez = me.z - az, l2 = ex * ex + ez * ez; if (l2 > 400) { ex = ez = l2 = 0; }   // put back on the road: no sweep
    this.px = me.x; this.pz = me.z; this.magnet = Math.max(0, this.magnet - dt); this.shield = Math.max(0, this.shield - dt); this.near.length = 0;
    for (const it of this.items) {
      if (it.taken) { if (this.again && (it.wait -= dt) <= 0) { it.taken = false; it.fly = 0; } continue; }
      if (s != null && (it.s < s - 40 || it.s > s + 320)) continue;
      const dx = it.x - me.x, dz = it.z - me.z; if (dx * dx + dz * dz > 90000) continue; this.near.push(it);
      // the whole way since the last frame counts: at 250 km/h a frame is 2 m and more
      const k = l2 > 0 ? Math.max(0, Math.min(1, ((it.x - me.x + ex) * ex + (it.z - me.z + ez) * ez) / l2)) : 1, d = Math.hypot(it.x - me.x + ex * (1 - k), it.z - me.z + ez * (1 - k));
      if (it.fly > 0) it.fly += dt; else if (this.magnet > 0 && d < PICK.magnetReach) it.fly = 1e-6;
      if (it.fly > PICK.fly || d < (it.k === 'coin' ? PICK.reach.coin : PICK.reach.other)) { it.taken = true; it.wait = PICK.back; this.count++; out.push(it); }
    }
    for (const it of out) { if (it.k === 'magnet') this.magnet = PICK.magnetTime; else if (it.k === 'shield') this.shield = PICK.shieldTime; }
    return out;
  }
}
// what a taken thing does to the nitro
export function feed(nitro, k) {
  if (k === 'coin') nitro.charge = Math.min(1, nitro.charge + PICK.coin.nitro);
  else if (k === 'nitro') { nitro.charge = Math.min(1, nitro.charge + PICK.nitro); nitro.dry = false; }
  else if (k === 'super') nitro.free = PICK.superTime;
}

// The help in the corners (0.25.0): the fastest speed (m/s) now that still lets the tuk-tuk take the corners ahead of it. pts: a recording [[x, z, heading]]
// with its cum; lat: the sideways acceleration it can take, dec: its brakes, m/s²
export function cornerSpeed(pts, cum, s, v, lat, dec) {
  let best = Infinity; const far = s + v * v / (2 * dec) + 25;
  let i = 1; while (i < pts.length - 1 && cum[i] < s - 4) i++;
  for (; i < pts.length - 1 && cum[i - 1] < far; i++) {
    const L = cum[i] - cum[i - 1]; if (L < 0.5) continue;
    const a = Math.abs(Math.atan2(Math.sin(pts[i][2] - pts[i - 1][2]), Math.cos(pts[i][2] - pts[i - 1][2]))); if (a < 0.03) continue;
    const c = lat * L / a; best = Math.min(best, c + 2 * dec * Math.max(0, cum[i - 1] - s - 2));
  }
  return Math.sqrt(best);
}
