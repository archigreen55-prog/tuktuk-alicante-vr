// The lanes of the Barrio de Santa Cruz lie level from wall to wall. The height map is far coarser than a lane, so on it they leaned with the hill, up to two
// metres from one house to the one opposite. Here a lane climbs only along its length and the hill goes on behind the houses. No three.js here: the tests use it in Node.
const STEP = 1, SOFT = 3, REACH = 5.6, OPEN = 0.6, CELL = 4;   // m: sampling along a lane; how fast the hill comes back; a wall that near ends the lane; without one it ends so far beyond its edge; the grid
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const pairs = (f) => Array.from({ length: f.length / 2 }, (_, i) => [f[i * 2], f[i * 2 + 1]]);
const toLine = (p, x, z) => { let d = 1e9; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], ex = p[i][0] - ax, ez = p[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); } return d; };

// The yard beside the first blue house, where Carrer de Sant Antoni leaves the street: a level place cut into the hill (cruzGate.js draws its walls)
export const YARD = { y: 45.55, ring: [[242.3, -203.4], [238.7, -207.4], [235.9, -204.9], [237.6, -203.1], [240.4, -201.2]] };
// the small square between Carrer de Sant Lluís and the lane below slopes from one to the other: the walk of data/walks.json goes down there
const SLOPE = [[288.3, -212.3], [290.6, -204.2], [292.4, -204.7], [304, -207.9], [301.6, -216.1], [288.3, -212.3]];
const inRing = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

class Lane {
  constructor(r, old, segs, cast) {
    const p = this.p = pairs(r.p); this.s = [0]; for (let i = 1; i < p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.L = this.s.at(-1); this.n = Math.max(1, Math.ceil(this.L / STEP));
    const q = Array.from({ length: this.n + 1 }, (_, i) => this.at(this.L * i / this.n)), raw = q.map((v) => old(v.x, v.z)), K = 3;
    // the hill along the middle, without its small waves; the ends stay where they are, for other lanes and streets begin there
    this.y = raw.map((v, i) => { const k = Math.min(K, i, this.n - i); let a = 0; for (let j = i - k; j <= i + k; j++) a += raw[j]; return a / (2 * k + 1); });
    this.side = [-1, 1].map((g) => q.map((v) => { const d = cast(segs, v.x, v.z, v.nx * g, v.nz * g, REACH); return d < REACH ? d + 0.4 : r.w / 2 + OPEN; }));
  }
  at(s) { let i = 1; while (i < this.p.length - 1 && this.s[i] < s) i++; const a = this.p[i - 1], b = this.p[i], l = this.s[i] - this.s[i - 1] || 1, t = (s - this.s[i - 1]) / l, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, nx: -dz, nz: dx }; }
  // [how much the lane counts at a point, its height there]
  on(x, z) {
    let d = 1e9, s = 0, o = 1; for (let i = 1; i < this.p.length; i++) { const [ax, az] = this.p[i - 1], ex = this.p[i][0] - ax, ez = this.p[i][1] - az, l2 = ex * ex + ez * ez, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l2)), e = Math.hypot(x - ax - ex * t, z - az - ez * t); if (e < d) { d = e; s = this.s[i - 1] + Math.sqrt(l2) * t; o = ex * (z - az) - ez * (x - ax) > 0 ? 1 : 0; } }
    const f = s / this.L * this.n, i = Math.min(this.n - 1, Math.floor(f)), t = f - i, w = this.side[o][i] * (1 - t) + this.side[o][i + 1] * t; return [1 - smooth((d - w) / SOFT), this.y[i] * (1 - t) + this.y[i + 1] * t];
  }
}

// old: the height map; returns the height with the lanes cut into the hill
export function levelLanes(old, city, lanes, cast) {
  const own = new Set(lanes), box = [1e9, 1e9, -1e9, -1e9], M = REACH + SOFT + 1; for (const r of lanes) for (const [x, z] of pairs(r.p)) { box[0] = Math.min(box[0], x - M); box[1] = Math.min(box[1], z - M); box[2] = Math.max(box[2], x + M); box[3] = Math.max(box[3], z + M); }
  const near = (p) => p.some(([x, z]) => x > box[0] - 20 && x < box[2] + 20 && z > box[1] - 20 && z < box[3] + 20), segs = city.buildings.map((b) => pairs(b.p)).filter(near).flatMap((p) => p.map((a, i) => [...a, ...p[(i + 1) % p.length]]));
  const list = lanes.map((r) => new Lane(r, old, segs, cast)), streets = city.roads.filter((r) => !own.has(r) && r.k !== 'pedestrian' && near(pairs(r.p))).map((r) => ({ p: pairs(r.p), w: r.w / 2 }));
  const nx = Math.ceil((box[2] - box[0]) / CELL), nz = Math.ceil((box[3] - box[1]) / CELL), cells = Array.from({ length: nx * nz }, (_, k) => { const x = box[0] + (k % nx + 0.5) * CELL, z = box[1] + (Math.floor(k / nx) + 0.5) * CELL, far = M + CELL; return { l: list.filter((l) => toLine(l.p, x, z) < far), s: streets.filter((r) => toLine(r.p, x, z) < r.w + 4 + CELL) }; });
  return (x, z) => {
    const y = old(x, z), i = Math.floor((x - box[0]) / CELL), j = Math.floor((z - box[1]) / CELL); if (i < 0 || j < 0 || i >= nx || j >= nz) return y; if (inRing(YARD.ring, x, z)) return YARD.y; const c = cells[j * nx + i]; if (!c.l.length) return y;
    let m = 0, a = 0, b = 0; for (const l of c.l) { const [t, h] = l.on(x, z); if (t <= 0) continue; m = Math.max(m, t); a += t * t * h; b += t * t; } if (!m) return y;
    for (const r of c.s) m *= smooth((toLine(r.p, x, z) - r.w) / 2.5);   // what drives keeps the ground it had
    if (x > 285 && x < 307 && z > -220 && z < -201) m *= inRing(SLOPE, x, z) ? 0 : smooth(toLine(SLOPE, x, z) / 2);
    return y + (a / b - y) * m;
  };
}
