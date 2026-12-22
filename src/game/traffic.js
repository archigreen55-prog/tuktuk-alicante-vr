// Cars that drive around the player in the free ride: they keep to the right, follow the one-way streets, stop at a red light, at a stop sign,
// behind each other and before the player. No three.js here: src/city/real/trafficView.js draws them, tools/test-traffic.mjs drives them.
import { RoadGraph, CLASS_SPEED, ROAD_HALF } from './route.js';
import { touching, knock } from './contact.js';

export const TRAFFIC = {
  near: 70, spawn: 150, gone: 185,   // m: a new car appears between near and spawn (out of sight if closer than `hidden`), and leaves beyond gone
  hidden: 110, accel: 2.4, brake: 4.2, hard: 9, gap: 5.6, look: 26, smooth: 3.2,
  wait: 9, pass: 3, hold: 1.6,       // s: a jam that lasts longer lets the car through; the stop after a knock
};
export const CYCLE = 24, GREEN = 10, AMBER = 12.5;   // s, the lights: the streets across are half a cycle later (src/city/real/signs.js)
export const lightPhase = (dx, dz) => (Math.abs(dx) > Math.abs(dz) ? 0 : 1);
export const lightState = (phase, t) => { const q = (((t + phase * CYCLE / 2) % CYCLE) + CYCLE) % CYCLE; return q < GREEN ? 'green' : q < AMBER ? 'amber' : 'red'; };
const DRIVE = [true, false, true, true, false];   // by speed class: no traffic on service roads and living streets
const fwd = (h) => [-Math.sin(h), -Math.cos(h)], mix = (a, b, t) => a + (b - a) * t;

export class Traffic {
  // graph: city.tour.graph; signs: data/signs.json "signs"; half(x, z) -> m or null: another width of the road here
  constructor({ graph, signs = [], count = 14, half = () => null, random = Math.random }) {
    this.g = new RoadGraph(graph); this.count = count; this.rnd = random; this.cars = []; this.on = false; this.hits = []; this.id = 0; const g = this.g;
    this.off = Array.from({ length: g.edgeCount }, (_, k) => { const a = g.ea[k], b = g.eb[k], w = half((g.x[a] + g.x[b]) / 2, (g.z[a] + g.z[b]) / 2) || ROAD_HALF[g.ecls[k]]; return g.eow[k] ? (w > 4.5 ? 1.9 : 0) : Math.min(w - 2.25, w / 2); });
    // what stands along each edge, by the way of driving: [m from its start, 'light' | 'stop' | 'give', phase]
    this.stops = new Map(); this.usable = []; for (let k = 0; k < g.edgeCount; k++) if (DRIVE[g.ecls[k]]) this.usable.push(k);
    for (const [type, x, z, dx, dz, hw] of signs) {
      if (!['light', 'stop', 'give'].includes(type)) continue; let best = null;
      for (const k of this.usable) for (const way of g.eow[k] ? [1] : [1, -1]) {
        const a = way > 0 ? g.ea[k] : g.eb[k], b = way > 0 ? g.eb[k] : g.ea[k], L = g.elen[k]; if (L < 0.5) continue; const ux = (g.x[b] - g.x[a]) / L, uz = (g.z[b] - g.z[a]) / L; if (ux * dx + uz * dz < 0.85) continue;
        const px = x - g.x[a], pz = z - g.z[a], s = px * ux + pz * uz, d = Math.abs(px * -uz + pz * ux); if (s < -0.5 || s > L + 0.5 || d > hw + 2.2) continue; if (!best || d < best.d) best = { d, key: k * 2 + (way > 0 ? 0 : 1), s: Math.max(0, Math.min(L, s)) };
      }
      if (best) { if (!this.stops.has(best.key)) this.stops.set(best.key, []); this.stops.get(best.key).push([best.s, type, lightPhase(dx, dz)]); }
    }
  }
  // --- the way ahead of a car: nodes, their places in the lane, the stops on it ---
  start(k, way, s) {
    const g = this.g, a = way > 0 ? g.ea[k] : g.eb[k], b = way > 0 ? g.eb[k] : g.ea[k];
    const c = { id: this.id++, n: [a, b], e: [k], lane: [], cum: [0], stops: [], s, v: 0, top: 1, x: 0, z: 0, h: 0, tint: this.rnd(), stuck: 0, free: 0, held: 0, braking: false, vx: 0, vz: 0, w: 0, side: this.rnd() < 0.5 ? 1 : -1, end: false };
    c.top = 0.95 + this.rnd() * 0.35; this.relane(c); this.addStops(c, 0); this.extend(c); this.place(c); c.v = c.stops.reduce((v, q) => (q.s > c.s ? Math.min(v, Math.sqrt(4 * Math.max(0, q.s - c.s - 3))) : v), CLASS_SPEED[g.ecls[k]] * 0.8); return c;
  }
  offset(c, k) { return this.g.eow[k] ? this.off[k] * c.side : this.off[k]; }
  relane(c, from = 0) {
    const g = this.g, N = c.n; for (let i = from; i < N.length; i++) {
      const x = g.x[N[i]], z = g.z[N[i]], dir = (j) => { const L = Math.hypot(g.x[N[j + 1]] - g.x[N[j]], g.z[N[j + 1]] - g.z[N[j]]) || 1; return [(g.x[N[j + 1]] - g.x[N[j]]) / L, (g.z[N[j + 1]] - g.z[N[j]]) / L]; };
      const p = i > 0 ? dir(i - 1) : dir(i), q = i < N.length - 1 ? dir(i) : p, op = this.offset(c, c.e[Math.max(0, i - 1)]), oq = this.offset(c, c.e[Math.min(c.e.length - 1, i)]), o = (op + oq) / 2;
      let nx = -p[1] - q[1], nz = p[0] + q[0]; const l = Math.hypot(nx, nz); if (l < 0.3) { nx = -p[1]; nz = p[0]; } else { nx /= l; nz /= l; } const cos = Math.max(0.6, Math.abs(nx * -p[1] + nz * p[0]));
      c.lane[i] = [x + nx * o / cos, z + nz * o / cos]; if (i) c.cum[i] = c.cum[i - 1] + Math.max(0.01, Math.hypot(c.lane[i][0] - c.lane[i - 1][0], c.lane[i][1] - c.lane[i - 1][1]));
    }
  }
  addStops(c, j) { const k = c.e[j], L = this.g.elen[k] || 1; for (const [s, type, phase] of this.stops.get(k * 2 + (this.g.ea[k] === c.n[j] ? 0 : 1)) || []) c.stops.push({ s: mix(c.cum[j], c.cum[j + 1], s / L), type, phase, done: false }); c.stops.sort((a, b) => a.s - b.s); }
  extend(c) {
    const g = this.g; while (!c.end && c.cum[c.cum.length - 1] < c.s + 70) {
      const N = c.n, at = N[N.length - 1], was = N[N.length - 2], ox = g.x[at] - g.x[was], oz = g.z[at] - g.z[was], ol = Math.hypot(ox, oz) || 1, out = g.out[at]; let pick = -1, sum = 0;
      for (let i = 0; i < out.length; i += 2) {
        const k = out[i], b = out[i + 1]; if (b === was || !DRIVE[g.ecls[k]] || g.elen[k] < 0.05) continue; const cos = ((g.x[b] - g.x[at]) * ox + (g.z[b] - g.z[at]) * oz) / (ol * g.elen[k]); if (cos < -0.6) continue;
        const w = (cos > 0.8 ? 5 : 1) * (g.ecls[k] === 0 ? 2 : 1); sum += w; if (this.rnd() * sum < w) pick = i;
      }
      if (pick < 0) { c.end = true; break; }
      c.n.push(out[pick + 1]); c.e.push(out[pick]); this.relane(c, c.n.length - 2); this.addStops(c, c.e.length - 1);
    }
    while (c.cum.length > 3 && c.cum[1] < c.s - 12) { const d = c.cum[1]; c.n.shift(); c.e.shift(); c.lane.shift(); c.cum.shift(); for (let i = 0; i < c.cum.length; i++) c.cum[i] -= d; c.s -= d; c.stops = c.stops.filter((q) => (q.s -= d) > -5); }
  }
  lanePoint(c, s) { const C = c.cum, n = C.length - 1; let i = 1; while (i < n && C[i] < s) i++; const t = (s - C[i - 1]) / (C[i] - C[i - 1]), a = c.lane[i - 1], b = c.lane[i]; return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; }
  point(c, s) { let x = 0, z = 0; for (const o of [-1, 0, 1]) { const p = this.lanePoint(c, s + o * TRAFFIC.smooth); x += p[0]; z += p[1]; } return [x / 3, z / 3]; }   // the corners are rounded
  place(c) { const a = this.point(c, c.s + 1.25), b = this.point(c, c.s - 1.25); c.x = (a[0] + b[0]) / 2; c.z = (a[1] + b[1]) / 2; c.h = Math.atan2(-(a[0] - b[0]), -(a[1] - b[1])); }

  // --- one frame. me: { x, z, h, vx, vz, solid } (solid: the tuk-tuk itself, not a person or a pilot in the air); sees(x, z) -> is it in the picture? ---
  update(dt, t, me, sees = () => false) {
    this.hits.length = 0; const T = TRAFFIC; if (!this.on) return;
    this.cars = this.cars.filter((c) => { const d = Math.hypot(c.x - me.x, c.z - me.z); return d < T.gone && !((c.end && c.s > c.cum[c.cum.length - 1] - 7 || c.stuck > 30) && (d > T.hidden || !sees(c.x, c.z))); });
    if (this.cars.length < this.count) for (let i = 0; i < 6; i++) this.spawn(me, sees);
    for (const c of this.cars) this.drive(c, dt, t, me);
    if (me.solid) for (const c of this.cars) this.meet(c, me);
  }
  spawn(me, sees) {
    if (this.cars.length >= this.count || !this.usable.length) return; const g = this.g, T = TRAFFIC, k = this.usable[Math.floor(this.rnd() * this.usable.length)], f = this.rnd(), x = mix(g.x[g.ea[k]], g.x[g.eb[k]], f), z = mix(g.z[g.ea[k]], g.z[g.eb[k]], f), d = Math.hypot(x - me.x, z - me.z);
    if (d > T.spawn) { this.pool = this.pool && Math.hypot(this.pool.x - me.x, this.pool.z - me.z) < 30 ? this.pool : { x: me.x, z: me.z, k: this.usable.filter((q) => Math.hypot((g.x[g.ea[q]] + g.x[g.eb[q]]) / 2 - me.x, (g.z[g.ea[q]] + g.z[g.eb[q]]) / 2 - me.z) < T.spawn) }; if (!this.pool.k.length) return; return this.spawnOn(this.pool.k[Math.floor(this.rnd() * this.pool.k.length)], me, sees); }
    this.spawnOn(k, me, sees);
  }
  spawnOn(k, me, sees) {
    const g = this.g, T = TRAFFIC, way = g.eow[k] || this.rnd() < 0.5 ? 1 : -1, c = this.start(k, way, this.rnd() * g.elen[k]), d = Math.hypot(c.x - me.x, c.z - me.z);
    if (d < T.near || d > T.spawn || (d < T.hidden && sees(c.x, c.z)) || c.end || this.cars.some((o) => Math.hypot(o.x - c.x, o.z - c.z) < 12)) return; this.cars.push(c);
  }
  drive(c, dt, t, me) {
    const T = TRAFFIC, g = this.g; let i = 0; while (i < c.e.length - 1 && c.cum[i + 1] < c.s) i++;
    let want = CLASS_SPEED[g.ecls[c.e[i]]] * 1.25 * c.top, why = null; const slow = (dist, v = 0, w = null) => { const m = Math.sqrt(v * v + 2 * T.brake * 0.7 * Math.max(0, dist)); if (m < want) { want = m; why = w; } };
    // the corners ahead
    for (let j = i + 1; j < c.lane.length - 1 && c.cum[j] < c.s + 30; j++) { const a = c.lane[j - 1], b = c.lane[j], d = c.lane[j + 1], u = Math.atan2(b[0] - a[0], b[1] - a[1]), v = Math.atan2(d[0] - b[0], d[1] - b[1]), q = Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))); if (q > 0.35) slow(c.cum[j] - c.s - 3, q > 1 ? 3.2 : 5.5); }
    if (c.end) slow(c.cum[c.cum.length - 1] - c.s - 6);
    for (const q of c.stops) {
      const d = q.s - c.s - 2.6; if (d < -0.6 || q.done || d > 45) continue;   // the bumper is 2 m before the middle
      if (q.type === 'light') { const st = lightState(q.phase, t); if (st === 'green') q.go = false; else if (st === 'amber' && !q.met && d <= c.v * c.v / (2 * T.brake)) q.go = true; q.met = st !== 'green'; if (st !== 'green' && !q.go) slow(d, 0, 'light'); }
      else if (q.type === 'stop') { slow(d, 0, 'stop'); if (d < 0.7 && c.v < 0.3) q.done = true; } else slow(d, 2.5);
    }
    // whoever is on the way: other cars, the player
    c.free = Math.max(0, c.free - dt); const [fx, fz] = fwd(c.h), others = [];
    for (const o of this.cars) if (o !== c && Math.abs(o.x - c.x) < 34 && Math.abs(o.z - c.z) < 34) { const [ox, oz] = fwd(o.h), cos = fx * ox + fz * oz; if (cos < -0.5 || (c.free > 0 && cos < 0.7)) continue; if (cos < 0.7 && o.id > c.id && o.v > 0.5) continue; others.push([o.x, o.z, 1.75, Math.max(0, o.v * cos)]); }
    others.push([me.x, me.z, me.solid === false ? 1.5 : 1.8, Math.max(0, (me.vx || 0) * fx + (me.vz || 0) * fz)]);
    for (const [ox, oz] of me.also || []) others.push([ox, oz, 1.8, 0]);   // his empty tuk-tuk
    for (const [ox, oz, r, v] of others) {
      if ((ox - c.x) * fx + (oz - c.z) * fz < -1 && Math.hypot(ox - c.x, oz - c.z) < 12) continue; const reach = Math.min(T.look, 9 + c.v * c.v / T.brake); if (Math.hypot(ox - c.x, oz - c.z) > reach + 4) continue;
      for (let s = 1.5; s <= reach; s += 1.5) { const p = this.point(c, c.s + s); if (Math.hypot(p[0] - ox, p[1] - oz) < r) { slow(s - (r > 1.7 ? T.gap - 1.2 : 3.6), v, 'other'); break; } }
    }
    c.held = Math.max(0, c.held - dt); if (c.held > 0) { want = 0; why = 'knock'; }
    if (c.v < 0.2 && why === 'other') { c.stuck += dt; if (c.stuck > T.wait && c.free <= 0) { c.free = T.pass; } } else if (why !== 'other') c.stuck = 0; else c.stuck = Math.max(0, c.stuck - dt * 2);
    const v0 = c.v, need = want < c.v - 3 ? T.hard : T.brake; c.v = want > c.v ? Math.min(want, c.v + T.accel * dt) : Math.max(want, c.v - need * dt); if (c.v < 0.05 && want < 0.3) c.v = 0;
    c.braking = c.v < v0 - 0.4 * dt || c.v < 0.1; c.why = why; c.s += c.v * dt; this.extend(c); this.place(c); const [hx, hz] = fwd(c.h); c.vx = hx * c.v; c.vz = hz * c.v;
  }
  // the player and a car touch: the car is the heavier one, it stops for a moment. me.shove(p) as in physics.js
  meet(c, me) {
    const [fx, fz] = fwd(c.h), b = { x: c.x + fx * 0.5, z: c.z + fz * 0.5, h: c.h, vx: c.vx, vz: c.vz, w: 0 }, a = { x: me.x, z: me.z, h: me.h, vx: me.vx, vz: me.vz, w: me.w || 0 }, q = touching(a, b); if (!q) return;
    const k = knock(a, b, q); me.shove({ x: q.nx * q.depth, z: q.nz * q.depth, vx: k ? k.a.vx * 1.5 : 0, vz: k ? k.a.vz * 1.5 : 0, w: k ? k.a.w : 0 }); c.v *= 0.2; const fresh = c.held <= 0; c.held = TRAFFIC.hold;
    if (k && fresh && k.closing > 1.5) this.hits.push({ closing: k.closing, x: q.px, z: q.pz });
  }
}
