// The called tuk-tuk (0.28.0) drives up to the man by itself: from where it stands when that is near, otherwise out of a side street he cannot see
// from his place. It follows the drivable street graph like a car with a front wheel: slow in the bends, a brake at the end, never closer than `gap`.
// No three.js: runs in Node too (tools/test-valet.mjs).
import { resample } from './route.js';

export const VALET = {
  near: 150,               // m of streets: from here it comes from where it stands
  from: 40, to: 190,       // m of streets: how far away a hidden start may be
  top: 18, accel: 5, brake: 6, side: 4.5,   // m/s, m/s², m/s² in a bend
  gap: 3.2, wheel: 2.6,    // m: to the man at the end; the tightest turn
  limit: 30,               // s: then it stands where it is
};
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// corners rounded, a point every metre
export function smoothPath(pts) {
  let p = resample(pts, 1); if (p.length < 4) return p;
  for (let k = 0; k < 6; k++) p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q : [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4]));
  return p;
}

// drive: RoadGraph of the drivable streets; tuk, man: [x, z]; fits(x, z, heading): room for the tuk-tuk; hidden(x, z): the man cannot see that place; H(x, z): the ground
// -> { pts, jump } (jump: it starts at pts[0], not where it stands) or null (no way: put it on the nearest road)
export function planWay({ drive, tuk, man, fits, hidden, H = () => 0 }) {
  const goal = drive.nearestEdge(man[0], man[1], 250); if (!goal) return null;
  // off the street towards him, across a square, as far as there is room
  const over = [], far = dist([goal.x, goal.z], man), ux = (man[0] - goal.x) / (far || 1), uz = (man[1] - goal.z) / (far || 1), face = Math.atan2(-ux, -uz);
  if (far > 5) for (let s = 1; s < Math.min(60, far - VALET.gap); s++) { const x = goal.x + ux * s, z = goal.z + uz * s; if (!fits(x, z, face) || Math.abs(H(x, z) - H(x - ux, z - uz)) > 0.2) break; over.push([x, z]); }
  const to = [goal.x, goal.z], whole = (pts) => smoothPath(over.length > 2 ? [...pts, ...over] : pts), here = drive.nearestEdge(tuk[0], tuk[1], 40);
  const clear = (pts) => { for (let i = 2; i < pts.length - 1; i += 2) if (!fits(pts[i][0], pts[i][1], Math.atan2(pts[i - 1][0] - pts[i + 1][0], pts[i - 1][1] - pts[i + 1][1]))) return false; return true; };
  if (here && dist(tuk, man) < VALET.near) {
    const r = drive.route(tuk, to); if (r && r.len < VALET.near) { const pts = whole(r.pts); if (clear(pts.slice(8))) return { pts, jump: false }; }
  }
  const list = [];
  for (let i = 0; i < drive.nodeCount; i++) { const p = [drive.x[i], drive.z[i]], d = dist(p, to); if (d > VALET.from * 0.6 && d < VALET.to && drive.out[i].length) list.push({ p, d, seen: !hidden(p[0], p[1]) }); }
  list.sort((a, b) => a.seen - b.seen || a.d - b.d);
  let second = null, tries = 0;
  for (const c of list) {
    if (tries++ > 90) break; const r = drive.route(c.p, to); if (!r || r.len < VALET.from || r.len > VALET.to * 1.25) continue;
    const pts = whole(r.pts); if (!clear(pts)) continue;
    if (!c.seen) return { pts, jump: true };
    if (!second || r.len > second.len) second = { pts, jump: true, len: r.len };   // everything is in sight (from high up): the farthest
  }
  return second;
}

export class Valet {
  // pose: { x, z, heading } at the start; push(x, z): the place moved out of the walls
  constructor(pts, pose, push = (x, z) => [x, z]) {
    this.pts = pts; this.push = push; this.x = pose.x; this.z = pose.z; this.heading = pose.heading; this.v = 0; this.i = 0; this.t = 0; this.wheel = 0; this.done = false;
    // the speed each metre of the way allows: its bend, then the brake before it
    const n = pts.length; this.lim = pts.map((p, i) => { const a = pts[Math.max(0, i - 3)], b = pts[Math.min(n - 1, i + 3)], turn = Math.abs(wrap(Math.atan2(p[0] - a[0], p[1] - a[1]) - Math.atan2(b[0] - p[0], b[1] - p[1]))); return i < 3 || i > n - 4 ? VALET.top : Math.min(VALET.top, Math.sqrt(VALET.side / Math.max(1e-3, turn / 3))); });
    this.lim[n - 1] = 0; for (let i = n - 2; i >= 0; i--) this.lim[i] = Math.min(this.lim[i], Math.sqrt(this.lim[i + 1] ** 2 + 2 * VALET.brake * dist(pts[i], pts[i + 1])));
  }
  update(dt, man) {
    if (this.done || dt <= 0) return; this.t += dt; const { pts } = this, n = pts.length, d = (i) => Math.hypot(pts[i][0] - this.x, pts[i][1] - this.z);
    while (this.i < n - 1 && d(this.i + 1) <= d(this.i)) this.i++;
    // it looks some metres ahead along the way and steers there
    const ahead = 3 + this.v * 0.35, k = Math.min(n - 1, this.i + Math.ceil(ahead)), aim = wrap(Math.atan2(this.x - pts[k][0], this.z - pts[k][1]) - this.heading);
    const bend = Math.max(-1 / VALET.wheel, Math.min(1 / VALET.wheel, 2 * Math.sin(Math.max(-Math.PI / 2, Math.min(Math.PI / 2, aim))) / ahead));
    const toMan = Math.hypot(man.x - this.x, man.z - this.z) - VALET.gap, want = Math.min(this.lim[Math.min(n - 1, this.i + 1)], Math.sqrt(2 * VALET.brake * Math.max(0, toMan)), Math.abs(aim) > 0.9 ? 3.5 : 99);
    this.v += Math.max(-VALET.brake * 1.6 * dt, Math.min(VALET.accel * dt, want - this.v)); if (this.v < 0) this.v = 0;
    this.heading = wrap(this.heading + bend * this.v * dt); this.wheel += (-bend - this.wheel) * Math.min(1, dt * 8);
    const p = this.push(this.x - Math.sin(this.heading) * this.v * dt, this.z - Math.cos(this.heading) * this.v * dt); this.x = p[0]; this.z = p[1];
    const end = this.i >= n - 2 || d(n - 1) < 1.2; if ((this.v < 0.15 && this.t > 0.6 && (end || toMan < 0.3)) || (end && this.v < 0.6) || this.t > VALET.limit) { this.v = 0; this.done = true; }
  }
}
