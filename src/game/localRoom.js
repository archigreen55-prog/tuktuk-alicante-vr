// A room without a server (0.33.0): the player and a partner driven by the computer, for the common mission when no friend is at hand. The same face as
// LiveRoom (live.js), so the game does not notice. The partner follows the roads; it is a little slower than a good player.
import { MissionState, MISSION, pickJob } from './mission.js';
import { cornerSpeed } from './pickups.js';

export class LocalRoom {
  // me(): { name, style, ups }; route(from, to) -> [[x, z], ...] | null; where(place) -> [x, z]; bot: { name, style }
  constructor(me, on, { route, where, bot }) {
    this.me = me; this.on = on; this.route = route; this.where = where; this.local = true; this.code = null; this.open = true; this.states = new Map(); this.you = 1; this.rtt = 0; this.botStyle = bot;
    this.view = { state: 'lobby', mode: 'mission', track: null, cls: 0, host: 1, at: 0, race: 0, last: null, mission: null, players: [this.player(1, me()), this.player(2, bot, true)] };
    this.b = null; setTimeout(() => this.on('room'), 0);
  }
  player(id, q, bot = false) { return { id, name: q.name, style: q.style, ups: q.ups || {}, off: false, in: false, time: null, missed: 0, ready: true, bot }; }
  get now() { return Date.now(); }
  get isHost() { return true; }
  get left() { return (this.view.at - this.now) / 1000; }
  hello() { Object.assign(this.view.players[0], this.me()); this.on('room'); }
  wake() {} ping() {} send() {}
  tell() { const m = this.m; this.view = { ...this.view, mission: m ? { seed: m.seed, n: m.players, secs: m.secs, ride: [...m.ride], done: [...m.done] } : null }; this.on('room'); }
  say(d) {
    const v = this.view;
    if (d.t === 'go' && v.state === 'lobby') {
      this.m = new MissionState(crypto.getRandomValues(new Uint32Array(1))[0], 2); for (const p of v.players) p.in = true;
      Object.assign(v, { state: 'race', race: v.race + 1, at: this.now + 4000, last: null }); this.b = null; this.tell();
    } else if (d.t === 'take' && v.state === 'race' && this.m.take(d.i, 1, this.now)) this.tell();
    else if (d.t === 'drop' && v.state === 'race' && this.m.drop(d.i, 1, this.now)) { this.check(); this.tell(); }
  }
  check() { const v = this.view, left = this.m.secs + this.left; if (v.state === 'race' && (!this.m.left || left <= 0)) { v.state = 'lobby'; v.last = { left: Math.max(0, left), secs: this.m.secs, done: [...this.m.done] }; return true; } return false; }
  // start: where the partner stands, me: the player
  tick(dt, me, start) {
    if (this.view.state !== 'race') return; if (this.check()) { this.tell(); return; }
    if (!this.b) this.b = new Bot(2, start, this.route, this.where); if (this.left > 0) return;
    this.b.drive(dt, this.m, [{ x: me.x, z: me.z, busy: this.m.carries(1) >= 0 }], (what, i) => { if (this.m[what](i, 2, this.now)) { this.check(); this.tell(); } });
  }
  remote(id) { return id === 2 && this.b ? this.b.state : null; }
  leave(why = null) { if (this.closed) return; this.closed = true; this.on('end', why); }
}

// The computer's driver: goes for a free group (or gift), takes it where it wants to go, along the roads. m: MissionState, mates: [{ x, z, busy }],
// act('take' | 'drop', i): asks the room.
export class Bot {
  constructor(id, start, route, where) { Object.assign(this, { id, route, where, x: start.x, z: start.z, h: start.heading, v: 0, vx: 0, vz: 0, s: 0, pts: null, job: -1, wait: 0, w: 0 }); }
  get state() { const go = this.wait <= 0; return { id: this.id, x: this.x, z: this.z, h: this.h, vx: go ? this.vx : 0, vz: go ? this.vz : 0, w: this.w, phi: 0, s: 0, up: 0, nitro: false, down: false, done: false, lost: false }; }
  halt() { this.v = this.vx = this.vz = this.w = 0; this.pts = null; }
  drive(dt, m, mates, act) {
    const b = this, ride = m.carries(b.id);
    if (b.wait > 0) { b.wait -= dt; b.v = 0; if (b.wait <= 0) { if (ride >= 0) act('drop', ride); else if (b.job >= 0) act('take', b.job); b.pts = null; b.job = -1; } return; }
    if (!b.pts) {
      b.job = ride >= 0 ? ride : pickJob(m, b.where, b, mates); if (b.job < 0) { b.halt(); return; }
      const j = m.jobs[b.job], to = b.where(ride >= 0 ? j.to : j.from), way = Math.hypot(to[0] - b.x, to[1] - b.z) < 6 ? null : b.route([b.x, b.z], to);
      if (!way || way.length < 2) { b.wait = MISSION.board; return; }
      const pts = [[b.x, b.z], ...way]; b.pts = pts.map((p, i) => { const q = pts[i + 1] || p, o = pts[i + 1] ? p : pts[i - 1]; return [p[0], p[1], Math.atan2(-(q[0] - o[0]), -(q[1] - o[1]))]; });
      b.cum = [0]; for (let i = 1; i < pts.length; i++) b.cum.push(b.cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); b.s = 0;
    } else if (!m.jobs[b.job] || (ride < 0 && (m.ride[b.job] || m.done[b.job]))) { b.pts = null; return; }   // somebody was there first
    const total = b.cum.at(-1), top = Math.min(17, Math.max(3.5, cornerSpeed(b.pts, b.cum, b.s, b.v, 4.5, 5)), Math.sqrt(2 * 5 * Math.max(0.1, total - b.s)) + 0.5);
    b.v += Math.max(-9 * dt, Math.min(5 * dt, top - b.v)); b.s = Math.min(total, b.s + b.v * dt);
    let i = 1; while (i < b.cum.length - 1 && b.cum[i] < b.s) i++; const p = b.pts[i - 1], q = b.pts[i], k = (b.s - b.cum[i - 1]) / (b.cum[i] - b.cum[i - 1] || 1), ox = b.x, oz = b.z;
    b.x = p[0] + (q[0] - p[0]) * k; b.z = p[1] + (q[1] - p[1]) * k; const dh = Math.atan2(Math.sin(p[2] - b.h), Math.cos(p[2] - b.h)), turn = dh * (1 - Math.exp(-dt * 6)); b.h += turn; b.w = dt > 0 ? turn / dt : 0;
    b.vx = dt > 0 ? (b.x - ox) / dt : 0; b.vz = dt > 0 ? (b.z - oz) / dt : 0; if (b.s >= total - 1) b.wait = MISSION.board;
  }
}
