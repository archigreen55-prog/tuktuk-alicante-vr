// Races (0.21.0): the player against ghosts, on a closed set of gates (data/races/*.json, the level format). The run itself (gates, combo, drift, the
// stuck reset) is the Arcade class without a clock; this class adds the rivals, the places and the result. The rivals are recordings: the bots are
// the autopilots of tools/sim-arcade.mjs (tools/make-race-bots.mjs), a friend is the race inside a challenge link. No three.js here.
import { ghostAt, STEP } from './ghost.js';

export const RACE = {
  missPenalty: 10,              // s added to the result for a missed gate (no cutting)
  prize: [250, 120, 60, 30],    // € by place, on top of the tips of the run
  challengePrize: 150,          // € for beating a friend
  // the pace of the bots' recordings by difficulty; they wait a little for a player far behind and hurry when far ahead of them
  levels: { easy: 0.76, normal: 0.88, hard: 1 },
  rubber: { gap: 260, slow: 0.12, fast: 0.14 },
  body: { long: 3.3, side: 1.55 },   // m between two tuk-tuks' centres that still touch
  push: 3.2,                    // m/s sideways given to the player by a touch
  gridTime: 2.6,                // s in which the rivals leave their places of the grid for their own line
};
// places on the grid relative to the player, [m to the right, m ahead]
const GRID = [[1.5, 4.2], [-1.5, 7.6], [1.5, 11]];

// The road of the race as a polyline with its length: how far along it somebody is
export class RaceLine {
  constructor(pts, gates) {
    this.pts = pts; this.cum = [0];
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    this.total = this.cum[this.cum.length - 1];
    let from = 0; this.gateS = gates.map((g) => { const r = this.project(g.p[0], g.p[1], from, from + 1500, true); from = r.s; return r.s; });
    if (this.gateS.length) this.gateS[this.gateS.length - 1] = this.total;
  }
  // nearest place of the line with s in [lo, hi]; first: the first pass closer than 12 m, not the closest of all (a street driven twice)
  project(x, z, lo, hi, first = false) {
    let d = Infinity, s = lo;
    for (let i = 1; i < this.pts.length; i++) {
      if (this.cum[i] < lo) continue; if (this.cum[i - 1] > hi) break;
      const a = this.pts[i - 1], b = this.pts[i], ex = b[0] - a[0], ez = b[1] - a[1], l2 = ex * ex + ez * ez || 1;
      const k = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / l2)), q = Math.hypot(x - a[0] - ex * k, z - a[1] - ez * k);
      if (q < d) { d = q; s = this.cum[i - 1] + (this.cum[i] - this.cum[i - 1]) * k; } else if (first && d < 12 && q > d + 15) break;
    }
    return { d, s: Math.max(lo, Math.min(hi, s)) };
  }
  // the next progress of somebody who was at `prev`: near there, or anywhere up to `hi` when the way round was another one
  follow(x, z, prev, hi = this.total) {
    const near = this.project(x, z, Math.max(0, prev - 60), Math.min(hi, prev + 120));
    if (near.d < 45) return near.s;
    const far = this.project(x, z, Math.max(0, prev - 60), hi);
    return far.d < 20 ? far.s : prev;
  }
}

export class Race {
  // rivals: [{ name, style, ups, pts, time, kind: 'bot' | 'friend' }]; free(x, z): no wall there (for the side steps)
  constructor(run, line, rivals, { difficulty = 'normal', free = () => true, name = '' } = {}) {
    this.run = run; this.line = line; this.free = free; this.name = name; this.s = 0; this.hits = [];
    const pace = RACE.levels[difficulty] || 1; let place = 0;
    this.rivals = rivals.map((r) => {
      let prev = 0; const prog = r.pts.map((p) => (prev = Math.max(prev, line.follow(p[0], p[1], prev))));   // the progress of every sample, once
      const bot = r.kind === 'bot', grid = GRID[place++ % GRID.length];
      return { ...r, bot, prog, base: bot ? pace : 1, t: 0, side: 0, grid, s: 0, x: 0, z: 0, h: 0, v: 0, finished: null, touch: 0 };
    });
    for (const r of this.rivals) this.place(r, 0, null);
  }
  get total() { return this.rivals.length + 1; }
  // the player's place now
  get position() {
    if (this.result) return this.result.place;
    return 1 + this.rivals.filter((r) => r.finished != null || r.s > this.s).length;
  }
  // metres to the rival ahead (or, for the leader, to the one behind): { name, m, ahead }
  get gap() {
    let a = null, b = null;
    for (const r of this.rivals) { if (r.finished != null) continue; if (r.s > this.s) { if (!a || r.s < a.s) a = r; } else if (!b || r.s > b.s) b = r; }
    const r = a || b; return r ? { name: r.name, m: Math.abs(r.s - this.s), ahead: !!a } : null;
  }
  place(r, dt, me) {
    const g = ghostAt(r.pts, r.t), c = Math.cos(g.h), n = Math.sin(g.h);   // right = (cos h, -sin h), forward = (-sin h, -cos h)
    const k = Math.max(0, 1 - r.t / RACE.gridTime), e = k * k * (3 - 2 * k), ga = r.grid[0] * e, gf = r.grid[1] * e;
    let want = 0;
    if (me) {
      const dx = me.x - g.x, dz = me.z - g.z, lon = -dx * n - dz * c, lat = dx * c - dz * n;
      if (Math.abs(lon) < RACE.body.long + 1.5 && Math.abs(lat) < 2.4) { const d = lat >= 0 ? -1 : 1, o = lat + d * 1.8; if (Math.abs(o) < 3 && this.free(g.x + c * o, g.z - n * o)) want = o; }
    }
    r.side += (want - r.side) * (1 - Math.exp(-dt * (want ? 6 : 1.2)));
    if (Math.abs(r.side) > 0.05 && !this.free(g.x + c * r.side, g.z - n * r.side)) r.side *= 0.5;
    const a = ga + r.side;
    r.x = g.x + c * a - n * gf; r.z = g.z - n * a - c * gf; r.h = g.h; r.v = g.v;
    const f = Math.min(r.prog.length - 1, r.t / STEP), i = Math.floor(f); r.s = r.prog[i] + ((r.prog[i + 1] ?? r.prog[i]) - r.prog[i]) * (f - i) + gf;
    if (g.done) { r.s = this.line.total; if (r.finished == null) r.finished = this.run.clock; }
  }
  // after run.update(); me: { x, z, vx, vz, heading }. Fills `hits`: [{ name, nx, nz }] = the player is pushed along (nx, nz)
  update(dt, me) {
    this.hits = [];
    const run = this.run; if (run.state === 'ready') return;
    if (!run.done) this.s = this.line.follow(me.x, me.z, this.s, run.next < this.line.gateS.length ? this.line.gateS[run.next] : this.line.total);
    for (const r of this.rivals) {
      const gap = r.s - this.s, R = RACE.rubber;
      const rate = r.bot && !run.done ? r.base * (1 - Math.max(-R.fast, Math.min(R.slow, gap / R.gap * R.slow))) : r.base;
      r.t += dt * rate; r.v *= rate;
      this.place(r, dt, me); r.touch = Math.max(0, r.touch - dt);
      if (r.finished != null || run.done) continue;
      const dx = me.x - r.x, dz = me.z - r.z, c = Math.cos(r.h), n = Math.sin(r.h), lon = -dx * n - dz * c, lat = dx * c - dz * n;
      if (r.touch <= 0 && Math.abs(lon) < RACE.body.long && Math.abs(lat) < RACE.body.side) { const d = lat >= 0 ? 1 : -1; r.touch = 0.5; this.hits.push({ name: r.name, nx: c * d, nz: -n * d }); }
    }
  }
  // the player crossed the finish: the table, the rivals still on the road with the time their recording needs
  finish() {
    const missed = this.run.result.missed, time = this.run.clock + missed * RACE.missPenalty;
    const rows = [{ me: true, name: this.name, time, missed }, ...this.rivals.map((r) => ({ name: r.name, kind: r.kind,
      time: r.bot ? (r.finished ?? this.run.clock + Math.max(0, (r.pts.length - 1) * STEP - r.t) / r.base) : r.time }))].sort((a, b) => a.time - b.time);
    const place = rows.findIndex((r) => r.me) + 1, friend = this.rivals.find((r) => r.kind === 'friend');
    const prize = friend ? (time < friend.time ? RACE.challengePrize : 0) : RACE.prize[place - 1] || 0;
    return (this.result = { rows, place, time, missed, prize, friend: friend ? { name: friend.name, time: friend.time, won: time < friend.time } : null });
  }
}
