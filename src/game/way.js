// A line of points on the ground, by metres along it: the ways of the walks (walks.js). No three.js here, the tests use it too.
export class Way {
  constructor(p) { this.p = p; this.s = [0]; for (let i = 1; i < p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.L = this.s[p.length - 1]; }
  // the point s metres along and the direction there, soft in the bends
  at(s) {
    s = Math.max(0, Math.min(this.L, s)); let i = 1; while (i < this.p.length - 1 && this.s[i] < s) i++; const a = this.p[i - 1], b = this.p[i], l = this.s[i] - this.s[i - 1] || 1, t = (s - this.s[i - 1]) / l; let dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
    const c = t > 0.5 ? this.p[i + 1] : this.p[i - 2]; if (c) { const [e, f] = t > 0.5 ? [b, c] : [c, a], m = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, k = Math.max(0, 0.5 - Math.min(t, 1 - t) * l / 1.6); dx += ((f[0] - e[0]) / m - dx) * k; dz += ((f[1] - e[1]) / m - dz) * k; } const m = Math.hypot(dx, dz) || 1;
    return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, dx: dx / m, dz: dz / m };
  }
  // the nearest point: { s, d }. near: he was there a moment ago, so that a way which passes twice does not jump ahead
  find(x, z, near = null, back = 25, ahead = 40) {
    let best = { s: near ?? 0, d: Infinity }; for (let i = 1; i < this.p.length; i++) { if (near != null && (this.s[i] < near - back || this.s[i - 1] > near + ahead)) continue; const [ax, az] = this.p[i - 1], ex = this.p[i][0] - ax, ez = this.p[i][1] - az, l2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l2)), d = Math.hypot(x - ax - ex * t, z - az - ez * t); if (d < best.d) best = { s: this.s[i - 1] + Math.sqrt(l2) * t, d }; } return best;
  }
}
