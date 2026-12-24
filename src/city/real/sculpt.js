// Figures in stone: a body is a list of tapered limbs melted together (a signed distance field), the skin is found with surface nets.
// limb: [x0, y0, z0, r0, x1, y1, z1, r1, melt]; the melt radius says how softly the limb joins what is already there;
// a negative one cuts the limb out of what is there: eye sockets, mouths, the gap of an open coat.
export function field(limbs) {
  const L = limbs.map((q) => { const [x0, y0, z0, r0, x1, y1, z1, r1, k = 0.1] = q, dx = x1 - x0, dy = y1 - y0, dz = z1 - z0; return { x0, y0, z0, r0, dr: r1 - r0, dx, dy, dz, ll: dx * dx + dy * dy + dz * dz || 1, k }; });
  const run = (L) => (x, y, z) => {
    let d = 9;
    for (const s of L) {
      const px = x - s.x0, py = y - s.y0, pz = z - s.z0; let t = (px * s.dx + py * s.dy + pz * s.dz) / s.ll; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = px - s.dx * t, qy = py - s.dy * t, qz = pz - s.dz * t, e = Math.sqrt(qx * qx + qy * qy + qz * qz) - s.r0 - s.dr * t, cut = s.k < 0, K = cut ? -s.k : s.k, v = cut ? -e : e, h = K - Math.abs(d - v), m = h > 0 ? h * h / (4 * K) : 0; d = cut ? (d > v ? d : v) + m : (d < v ? d : v) - m;   // Math.hypot is ten times slower, and this runs millions of times at the start
    }
    return d;
  };
  // the same field for a small ball round a point: only the limbs that can matter there
  const all = run(L), one = L.map((s) => run([{ ...s, k: 1e-6 }])); all.near = (x, y, z, r, d) => { const M = L.filter((s, i) => { const e = one[i](x, y, z), K = Math.abs(s.k) * 1.5 + 2.4 * r; return s.k < 0 ? -e > d - K : e < d + K; }); return M.length === L.length ? all : run(M); };
  return all;
}
// returns { p: [x, y, z, ...], n: [...], shade: [...], i: [...] }; shade darkens the hollows
export function sculpt(limbs, cell) {
  const f = field(limbs), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const q of limbs) for (const o of [0, 4]) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], q[o + a] - q[o + 3]); hi[a] = Math.max(hi[a], q[o + a] + q[o + 3]); }
  const n = [0, 1, 2].map((a) => Math.ceil((hi[a] - lo[a]) / cell) + 4), [nx, ny, nz] = n, at = (i, j, k) => i + nx * (j + ny * k), V = new Float32Array(nx * ny * nz), o = lo.map((v) => v - 1.5 * cell);
  // blocks of 4 x 4 x 4 samples: far from the skin one value stands for all of them (the field grows no faster than the distance)
  const near = new Map(), B = 4, reach = cell * 1.5 * 1.7321 * 1.15; for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(o[0] + (i + 1.5) * cell, o[1] + (j + 1.5) * cell, o[2] + (k + 1.5) * cell), skip = Math.abs(c) > reach, g = skip ? f : f.near(o[0] + (i + 1.5) * cell, o[1] + (j + 1.5) * cell, o[2] + (k + 1.5) * cell, reach, c), K = Math.min(k + B, nz), J = Math.min(j + B, ny), I = Math.min(i + B, nx); near.set(at(i, j, k), g);
    for (let w = k; w < K; w++) for (let v = j; v < J; v++) for (let u = i; u < I; u++) V[at(u, v, w)] = skip ? c : g(o[0] + u * cell, o[1] + v * cell, o[2] + w * cell);
  }
  const id = new Int32Array(V.length).fill(-1), p = [], nn = [], shade = [], idx = [], C = [];
  for (let c = 0; c < 8; c++) C.push([c & 1, (c >> 1) & 1, c >> 2]);
  const STEP = C.map(([a, b, c]) => at(a, b, c)), v = new Float64Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, sx = 0, sy = 0, sz = 0, out = 0; const q = at(i, j, k); for (let a = 0; a < 8; a++) if ((v[a] = V[q + STEP[a]]) > 0) out++; if (out === 0 || out === 8) continue;
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) { const b = a | bit; if (b === a || (v[a] > 0) === (v[b] > 0)) continue; const t = v[a] / (v[a] - v[b]); sx += C[a][0] + (C[b][0] - C[a][0]) * t; sy += C[a][1] + (C[b][1] - C[a][1]) * t; sz += C[a][2] + (C[b][2] - C[a][2]) * t; m++; }
    const x = o[0] + (i + sx / m) * cell, y = o[1] + (j + sy / m) * cell, z = o[2] + (k + sz / m) * cell, e = cell * 0.5, h = near.get(at(i - i % B, j - j % B, k - k % B)); let gx = h(x + e, y, z) - h(x - e, y, z), gy = h(x, y + e, z) - h(x, y - e, z), gz = h(x, y, z + e) - h(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    const w = 0.16, open = Math.max(0, Math.min(1, f(x + gx * w, y + gy * w, z + gz * w) / w)); id[at(i, j, k)] = p.length / 3; p.push(x, y, z); nn.push(gx, gy, gz); shade.push(0.5 + 0.5 * open);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = V[at(i, j, k)] <= 0;
    if (s !== V[at(i + 1, j, k)] <= 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== V[at(i, j + 1, k)] <= 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== V[at(i, j, k + 1)] <= 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  return { p, n: nn, shade, i: idx };
}
// puts a figure into a building kit: turned round Y, scaled and moved
export function place(kit, mat, m, [x, y, z], turn, s, c) {
  let q = kit.bufs.get(mat); if (!q) kit.bufs.set(mat, (q = { p: [], n: [], uv: [], c: [], i: [] })); const k = q.p.length / 3, cs = Math.cos(turn), sn = Math.sin(turn);
  for (let i = 0; i < m.p.length; i += 3) {
    const a = m.p[i] * s, b = m.p[i + 1] * s, d = m.p[i + 2] * s, h = m.shade[i / 3]; q.p.push(x + a * cs - d * sn, y + b, z + a * sn + d * cs); q.n.push(m.n[i] * cs - m.n[i + 2] * sn, m.n[i + 1], m.n[i] * sn + m.n[i + 2] * cs); q.uv.push((a + d) / 3, b / 3); q.c.push(c.r * h, c.g * h * (0.94 + 0.06 * h), c.b * h * (0.86 + 0.14 * h));
  }
  for (const i of m.i) q.i.push(i + k);
}
