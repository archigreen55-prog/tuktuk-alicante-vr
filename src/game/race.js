// Races (0.21.0): the player against ghosts, on a closed set of gates (data/races/*.json, the level format). The run itself (gates, combo, drift, the
// stuck reset) is the Arcade class without a clock; this class adds the rivals, the places and the result. The rivals are recordings: the bots are
// the autopilots of tools/sim-arcade.mjs (tools/make-race-bots.mjs), a friend is the race inside a challenge link. No three.js here.
// A bot keeps the time and the line of its recording but is a body of its own (0.22.0): a knock shoves it off the line, turns it, slows it or lays it
// on its side, then it finds its way back. A friend's recording cannot be touched (its time is fixed): it is drawn see-through.
import { ghostAt, STEP } from './ghost.js';
import { CONTACT, Tip, touching, knock } from './contact.js';

export const RACE = {
  missPenalty: 10,              // s added to the result for a missed gate (no cutting)
  prize: [250, 120, 60, 30],    // € by place, on top of the tips of the run
  challengePrize: 150,          // € for beating a friend
  // the pace of the bots' recordings by difficulty; they wait a little for a player far behind and hurry when far ahead of them
  levels: { easy: 0.76, normal: 0.88, hard: 1 },
  rubber: { gap: 260, slow: 0.12, fast: 0.14 },
  // how the bots behave next to others: s between their own side attacks (0 = never) by difficulty
  attack: { easy: 0, normal: 7, hard: 3.5 },
  car: { accel: 9, brake: 18, side: 2.8, attackSide: 4.8, shoulder: 4, tyres: 9 },   // m/s², m/s², m/s, m/s, m off the line at most, m/s² of a shoved one
  hitNitro: 0.08, cutNitro: 0.12, knockNitro: 0.4, knockPrize: 40,   // the tank for a good hit / a cut-off / a tuk-tuk laid on its side, € for the last one
  gridTime: 2.6,                // s in which the rivals leave their places of the grid for their own line
};
// places on the grid relative to the player, [m to the right, m ahead]
export const GRID = [[1.5, 4.2], [-1.5, 7.6], [1.5, 11]];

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

// a player of a room drawn where its phone says it is, eased over the jumps between two messages (q: LiveRoom.remote())
export function easeTo(r, q, dt) {
  if (!r.seen || Math.hypot(q.x - r.x, q.z - r.z) > 8 + r.v * 0.25) { r.seen = true; r.x = q.x; r.z = q.z; r.h = q.h; r.tip.phi = q.phi; }
  const k = 1 - Math.exp(-dt * 14), dh = q.h - r.h;
  r.x += q.vx * dt; r.z += q.vz * dt; r.x += (q.x - r.x) * k; r.z += (q.z - r.z) * k; r.h += Math.atan2(Math.sin(dh), Math.cos(dh)) * k; r.tip.phi += (q.phi - r.tip.phi) * k; if (Math.abs(r.tip.phi) < 0.01) r.tip.phi = 0;
  r.vx = q.vx; r.vz = q.vz; r.w = q.w; r.v = Math.hypot(q.vx, q.vz); r.nitro = q.nitro; r.lost = q.lost;
}

const clamp = (v, m) => Math.max(-m, Math.min(m, v));

export class Race {
  // rivals: [{ name, style, ups, pts, time, kind: 'bot' | 'friend' }] or, in a live room, [{ name, style, id, kind: 'live', remote() -> state | null }]; free(x, z): no wall there (for the side steps)
  // fast: how much faster than the first class the tuk-tuks are (the pushes along the road and the gaps grow with it); shield: s left of the player's parasol
  constructor(run, line, rivals, { difficulty = 'normal', free = () => true, name = '', fast = 1 } = {}) {
    this.run = run; this.line = line; this.free = free; this.name = name; this.s = 0; this.events = []; this.push = null; this.tip = new Tip(CONTACT.playerGain); this.knocks = 0; this.fast = fast; this.shield = 0;
    const pace = RACE.levels[difficulty] || 1; let place = 0; this.attackEvery = RACE.attack[difficulty] || 0;
    this.rivals = rivals.map((r) => {
      if (r.kind === 'live') return { ...r, bot: false, live: true, tip: { phi: 0 }, s: 0, x: 0, z: 0, h: 0, v: 0, vx: 0, vz: 0, w: 0, seen: false, finished: null, gone: false, byMe: 0, hitWait: 0, own: 0 };
      let prev = 0; const prog = r.pts.map((p) => (prev = Math.max(prev, line.follow(p[0], p[1], prev))));   // the progress of every sample, once
      const bot = r.kind === 'bot', grid = GRID[place++ % GRID.length];
      // a, va: m and m/s to the right of the line; yo, w: the turn away from it; mul: share of the recording's speed; loose: s of sliding after a knock
      return { ...r, bot, prog, base: bot ? pace : 1, t: 0, a: 0, va: 0, yo: 0, w: 0, rate: 0, mul: 1, loose: 0, tip: new Tip(), grid, s: 0, x: 0, z: 0, h: 0, v: 0, vx: 0, vz: 0, finished: null, roll: 0,
        wait: 3 + this.attackEvery * (0.5 + place * 0.4), attack: 0, byMe: 0, cut: 0, cutWait: 0, hitWait: 0 };
    });
    for (const r of this.rivals) if (!r.live) this.place(r, 0, null);
  }
  get total() { return this.rivals.filter((r) => !r.gone).length + 1; }
  // the player's place now
  get position() {
    if (this.result) return this.result.place;
    return 1 + this.rivals.filter((r) => !r.gone && (r.finished != null || r.s > this.s)).length;
  }
  // metres to the rival ahead (or, for the leader, to the one behind): { name, m, ahead }
  get gap() {
    let a = null, b = null;
    for (const r of this.rivals) { if (r.finished != null || r.gone) continue; if (r.s > this.s) { if (!a || r.s < a.s) a = r; } else if (!b || r.s > b.s) b = r; }
    const r = a || b; return r ? { name: r.name, m: Math.abs(r.s - this.s), ahead: !!a } : null;
  }
  // the bot's own driving for this frame: round the ones in front, back to the line, now and then a push at the player
  drive(r, dt, me, g, v) {
    const C = RACE.car, c = Math.cos(g.h), n = Math.sin(g.h); let want = 0, top = Infinity, blockedByMe = false;
    const spot = (o) => Math.abs(o) <= C.shoulder && this.free(g.x + c * o, g.z - n * o);
    for (const o of [me, ...this.rivals]) {
      if (!o || o === r || (o !== me && (!o.bot || o.finished != null))) continue;
      const dx = o.x - r.x, dz = o.z - r.z, lon = -dx * n - dz * c, lat = dx * c - dz * n, ov = -o.vx * n - o.vz * c;
      if (lon > 0.5 && lon < 6 + v * 0.5 && Math.abs(lat) < 1.7 && ov < v + 1) {
        const side = lat >= 0 ? -1 : 1, one = r.a + lat + side * 1.9, two = r.a + lat - side * 1.9;
        if (spot(one)) want = one; else if (spot(two)) want = two;
        if (Math.abs(lat) < 1.45 && lon < 4.4 + Math.max(0, v - ov) * 0.4) { top = Math.min(top, Math.max(0, ov - 0.5)); if (o === me && v > ov + 1.5) blockedByMe = true; }
      } else if (o === me && r.attack > 0 && Math.abs(lon) < 3 && Math.abs(lat) < 3.6) want = r.a + lat;
      else if (o === me && this.attackEvery && r.wait <= 0 && Math.abs(lon) < 2 && Math.abs(lat) > 1.45 && Math.abs(lat) < 3.2) { r.attack = 0.6; r.wait = this.attackEvery * (0.7 + Math.random() * 0.6); }
    }
    // the player cut in and made it brake
    r.cutWait = Math.max(0, r.cutWait - dt); r.cut = blockedByMe ? r.cut + dt : 0;
    if (r.cut > 0.3 && r.cutWait <= 0) { r.cutWait = 5; r.cut = 0; this.events.push({ type: 'cut', name: r.name, nitro: RACE.cutNitro }); }
    r.wait -= dt; r.attack = Math.max(0, r.attack - dt);
    return { want: clamp(want, C.shoulder), top, side: r.attack > 0 ? C.attackSide : C.side };
  }
  place(r, dt, me) {
    const g = ghostAt(r.pts, r.t), C = RACE.car, c = Math.cos(g.h), n = Math.sin(g.h);   // right = (cos h, -sin h), forward = (-sin h, -cos h)
    const k = Math.max(0, 1 - r.t / RACE.gridTime), e = k * k * (3 - 2 * k), ga = r.grid[0] * e, gf = r.grid[1] * e, full = Math.max(6, g.v * r.base);
    if (dt > 0 && r.bot && r.finished == null) {
      const v = r.v, D = r.tip.down ? null : this.drive(r, dt, me, g, v), was = r.a;
      r.loose = Math.max(0, r.loose - dt);
      // along the line
      const goal = D ? Math.min(1, D.top / full) : 0;
      r.mul += r.mul < goal ? Math.min(goal - r.mul, C.accel / full * dt) : Math.max(goal - r.mul, -(D ? D.top < v ? C.brake : 2 : CONTACT.slide) / full * dt);
      r.mul = Math.max(0, r.mul - Math.abs(Math.sin(r.yo)) * 9 / full * dt);
      // across it
      if (!D || r.loose > 0) r.va -= Math.sign(r.va) * Math.min(Math.abs(r.va), C.tyres * dt);
      else r.va += clamp(clamp((D.want - r.a) * 3, D.side * Math.min(1, v / 5)) - r.va, 16 * dt);
      r.a += r.va * dt;
      const o = ga + r.a;
      if (Math.abs(o) > 0.05 && !this.free(g.x + c * o - n * gf, g.z - n * o - c * gf)) {
        if (this.free(g.x + c * (ga + was) - n * gf, g.z - n * (ga + was) - c * gf)) {   // shoved into a wall
          if (Math.abs(r.va) > 3) { r.mul *= 0.65; r.tip.kick(r.va * 0.5); r.w += clamp(r.va, 3) * 0.5; this.events.push({ type: 'wall', name: r.name, x: r.x, z: r.z }); }
          r.a = was; r.va *= -0.3;
        } else { r.a -= Math.sign(r.a) * Math.min(Math.abs(r.a), 6 * dt); r.va = 0; }   // the street got narrower
      }
      // the nose
      r.w += ((r.loose > 0 || !D ? 0 : -11 * r.yo) - (r.loose > 0 ? 1.5 : 5) * r.w) * dt; r.yo += r.w * dt; r.yo = Math.atan2(Math.sin(r.yo), Math.cos(r.yo));
    }
    const a = ga + r.a, f = Math.min(r.prog.length - 1, r.t / STEP), i = Math.floor(f);
    r.x = g.x + c * a - n * gf; r.z = g.z - n * a - c * gf; r.v = g.v * r.rate; r.h = g.h + r.yo - Math.atan2(r.va, Math.max(6, r.v)) * 0.7 * Math.cos(r.yo); r.gh = g.h;
    r.vx = -n * r.v + c * r.va; r.vz = -c * r.v - n * r.va;
    r.s = r.prog[i] + ((r.prog[i + 1] ?? r.prog[i]) - r.prog[i]) * (f - i) + gf;
    if (g.done) {
      r.s = this.line.total; if (r.finished == null) { r.finished = this.run.clock; r.roll = 0; r.out = 12; r.tip.reset(); }
      r.out = Math.max(0, r.out - 5 * dt); const q = r.roll + r.out * dt; if (this.free(g.x - n * q, g.z - c * q)) r.roll = q; else r.out = 0;   // over the line it rolls out of the way
      r.x -= n * r.roll; r.z -= c * r.roll; r.v = r.out;
    }
  }
  // a player of the live room: where its phone says it is, eased over the jumps between two messages
  follow(r, dt) {
    const q = r.remote(); if (!q) return;
    easeTo(r, q, dt); r.s = q.done ? this.line.total : q.s;
    const fell = q.down && !r.down; r.down = q.down; r.byMe = Math.max(0, r.byMe - dt); r.hitWait = Math.max(0, r.hitWait - dt); r.own = Math.max(0, r.own - dt);
    if (q.done && r.finished == null) r.finished = this.run.clock;
    if (fell) { const mine = r.byMe > 0 && !this.run.done; if (mine) { this.knocks++; r.byMe = 0; } this.events.push({ type: 'fell', name: r.name, mine, nitro: mine ? RACE.knockNitro : 0, x: r.x, z: r.z }); }
  }
  // the other phone felt a knock with this player: take its half, unless this phone has just worked out the same knock itself
  struck(id, d, me) {
    const r = this.rivals.find((x) => x.live && x.id === id); if (!r || r.own > 0 || this.run.done || this.run.state === 'ready') return null;
    r.own = 0.35; if (this.shield > 0) return null; this.tip.kick(d.vx * Math.cos(me.heading) - d.vz * Math.sin(me.heading));
    return { hit: { type: 'hit', name: r.name, closing: Math.hypot(d.vx, d.vz) * 1.4, nitro: 0, x: (r.x + me.x) / 2, z: (r.z + me.z) / 2 }, push: { vx: d.vx, vz: d.vz, w: d.w, x: 0, z: 0 } };
  }
  // after run.update(), me: { x, z, vx, vz, heading, spin?, nitro? } (the physics). Fills `events` (for the texts and sounds: hit, cut, wall, fell, rose)
  // and `push`: what the contacts do to the player, { vx, vz, w, x, z }, or null
  update(dt, me) {
    this.events = []; this.push = null;
    const run = this.run; for (const r of this.rivals) if (r.live && !r.gone) this.follow(r, dt);
    if (run.state === 'ready') return;
    if (!run.done) this.s = this.line.follow(me.x, me.z, this.s, run.next < this.line.gateS.length ? this.line.gateS[run.next] : this.line.total);
    const P = { x: me.x, z: me.z, h: me.heading, vx: me.vx, vz: me.vz, w: me.spin || 0 };
    for (const r of this.rivals) {
      if (r.live) continue;
      const gap = r.s - this.s, R = RACE.rubber;
      r.rate = (r.bot && !run.done ? r.base * (1 - Math.max(-R.fast, Math.min(R.slow, gap / (R.gap * this.fast) * R.slow))) : r.base) * r.mul;
      r.t += dt * r.rate; this.place(r, dt, P);
      const st = r.bot && r.tip.update(dt, 0, r.v); r.byMe = Math.max(0, r.byMe - dt); r.hitWait = Math.max(0, r.hitWait - dt);
      if (st === 'fell') {
        const mine = r.byMe > 0 && !run.done; if (mine) { this.knocks++; r.byMe = 0; }
        this.events.push({ type: 'fell', name: r.name, mine, nitro: mine ? RACE.knockNitro : 0, x: r.x, z: r.z });
      }
    }
    if (run.done) return;
    const st = this.tip.update(dt, (me.yawRate || 0) * (me.forwardSpeed || 0), Math.hypot(me.vx, me.vz)); if (st) this.events.push({ type: st, me: true, x: me.x, z: me.z });
    const solid = this.rivals.filter((r) => (r.bot || (r.live && r.seen && !r.gone && !r.lost)) && r.finished == null);
    for (let i = 0; i < solid.length; i++) { this.meet(P, solid[i], me); if (solid[i].bot) for (let j = i + 1; j < solid.length; j++) this.meet(solid[i], solid[j], me); }
  }
  // a: the player (P) or a bot, b: a bot
  meet(a, b, me) {
    const c = touching(a, b); if (!c) return;
    const mine = !('bot' in a), half = c.depth * 0.5;
    if (!b.live) this.shift(b, -c.nx * half, -c.nz * half);
    if (mine) { a.x += c.nx * half; a.z += c.nz * half; this.push = this.push || { vx: 0, vz: 0, w: 0, x: 0, z: 0 }; this.push.x += c.nx * half; this.push.z += c.nz * half; } else this.shift(a, c.nx * half, c.nz * half);
    const K = knock(a, b, c, { aNitro: mine && (this.shield > 0 || !!(me.nitro && me.nitro.active)), bNitro: !!b.live && b.nitro }); if (!K) return;
    if (b.live) { if (b.own > 0) return; b.own = 0.35; if (this.onKnock) this.onKnock(b.id, K.b); } else this.give(b, K.b);
    if (!mine) { this.give(a, K.a); return; }
    if (this.shield > 0) for (const k of ['vx', 'vz', 'w']) K.a[k] *= 0.3;   // the parasol: hardly moved, never laid down
    for (const k of ['vx', 'vz', 'w']) { a[k] += K.a[k]; this.push[k] += K.a[k]; }
    if (this.shield <= 0) this.tip.kick(K.a.vx * Math.cos(a.h) - K.a.vz * Math.sin(a.h)); b.byMe = 2.5;
    if (K.closing > 1.2 && b.hitWait <= 0) { b.hitWait = 0.6; this.events.push({ type: 'hit', name: b.name, closing: K.closing, nitro: K.closing > 3 ? RACE.hitNitro : 0, x: c.px, z: c.pz }); }
  }
  // a bot gets a push: metres, then speeds
  shift(r, dx, dz) { const c = Math.cos(r.gh), n = Math.sin(r.gh); r.a += dx * c - dz * n; r.x += dx; r.z += dz; const f = -dx * n - dz * c; if (f < 0) r.t = Math.max(0, r.t + f / Math.max(6, r.v)); }
  give(r, d) {
    const c = Math.cos(r.gh), n = Math.sin(r.gh), lat = d.vx * c - d.vz * n, lon = -d.vx * n - d.vz * c, size = Math.hypot(lat, lon);
    r.va += lat; r.mul = Math.max(0, Math.min(1.5, r.mul + lon / Math.max(6, r.v / Math.max(0.2, r.mul)))); r.w += d.w; r.vx += d.vx; r.vz += d.vz;
    if (size > 0.8) r.loose = Math.max(r.loose, Math.min(0.7, size * 0.12));
    r.tip.kick(d.vx * Math.cos(r.h) - d.vz * Math.sin(r.h));
  }
  // the player crossed the finish: the table, the rivals still on the road with the time their recording needs
  finish() {
    const missed = this.run.result.missed, time = this.run.clock + missed * RACE.missPenalty;
    const rows = [{ me: true, name: this.name, time, missed }, ...this.rivals.filter((r) => !r.live).map((r) => ({ name: r.name, kind: r.kind,
      time: r.bot ? (r.finished ?? this.run.clock + Math.max(0, (r.pts.length - 1) * STEP - r.t) / r.base) : r.time }))].sort((a, b) => a.time - b.time);
    const place = rows.findIndex((r) => r.me) + 1, friend = this.rivals.find((r) => r.kind === 'friend');
    const live = this.rivals.some((r) => r.live), prize = (friend ? (time < friend.time ? RACE.challengePrize : 0) : RACE.prize[place - 1] || 0) * (live ? 0 : 1) + this.knocks * RACE.knockPrize;   // live: the room pays the place when everybody is in
    return (this.result = { rows, place, time, missed, prize, knocks: this.knocks, friend: friend ? { name: friend.name, time: friend.time, won: time < friend.time } : null });
  }
}
