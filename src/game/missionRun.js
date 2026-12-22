// The player's side of the common mission (0.33.0): the groups at the kerb, getting them in and out, the arrow and the beacon, the team mates on the street.
// The rules and who carries whom: mission.js (the room decides, this file only asks). main.js calls frame() while the mission is on.
import { MISSION, MissionState, missionResult, pickJob } from './mission.js';
import { sideNormal } from './tour.js';
import { easeTo } from './race.js';
import { touching, knock } from './contact.js';

export class MissionRun {
  // room: LiveRoom | LocalRoom; g: what the game lends: { places, title(id), name(player), phys, tourists, rivals, groundY, on(event) }
  // events: { type: 'take' | 'done' | 'mateTake' | 'mateDone' | 'hit' | 'end', ... }
  constructor(room, g) {
    const v = room.view; this.room = room; this.g = g; this.race = v.race; this.job = -1; this.hold = 0; this.asked = 0; this.over = false; this.shown = null; this.after = 0; this.hud = null; this.begin(v);
  }
  begin(v) {
    const { room, g } = this; this.state = this.read(v); this.secs = v.mission.secs; this.crew = v.players.filter((p) => p.in);
    this.mates = this.crew.filter((p) => p.id !== room.you).map((p) => ({ id: p.id, name: g.name(p), style: p.style, kind: 'live', live: true, tip: { phi: 0 }, x: 0, z: 0, h: 0, v: 0, vx: 0, vz: 0, w: 0, seen: false, gone: false, hitWait: 0 }));
    // everybody at the port, one behind the other
    const back = g.places[MISSION.port].back, slot = this.crew.findIndex((p) => p.id === room.you); this.spots = back.map(([x, z, heading]) => ({ x, z, heading })); const s = this.spots[(this.spots.length - 1 - slot + this.spots.length) % this.spots.length];
    g.phys.teleport(s.x, s.z, s.heading); g.rivals.setup(this.mates); g.tourists.dispose(); g.tourists.live = false;
  }
  read(v) { const m = v.mission; return new MissionState(m.seed, m.n, { ride: m.ride, done: m.done, since: m.ride.map(() => 0) }); }
  where(id) { return this.g.places[id].p; }
  // the kerb where the group of a place stands, and where it looks
  kerb(id) { const p = this.g.places[id], n = sideNormal(p), o = p.w / 2 + 1.6; return { pos: [p.p[0] + n[0] * o, p.p[1] + n[1] * o], face: [-n[0], -n[1]] }; }
  get riding() { return this.state.carries(this.room.you); }
  get left() { return Math.max(0, Math.min(this.secs, this.secs + this.room.left)); }
  get running() { return !this.over && this.room.left <= 0; }
  // the present aim: { x, z, id, carry }
  get aim() { const r = this.riding, i = r >= 0 ? r : this.job; if (this.over || i < 0) return null; const id = r >= 0 ? this.state.jobs[i].to : this.state.jobs[i].from, p = this.where(id); return { x: p[0], z: p[1], id, carry: r >= 0, i }; }
  // the groups still waiting (for the map), without the one this player goes for
  get waiting() { const seen = new Set(), aim = this.aim; return this.state.jobs.filter((j, i) => !this.state.ride[i] && !this.state.done[i] && !(aim && aim.id === j.from) && !seen.has(j.from) && seen.add(j.from)).map((j) => ({ x: this.where(j.from)[0], z: this.where(j.from)[1] })); }

  // the room told something new
  heard(v) {
    if (this.over || !v.mission || v.race !== this.race) return; const was = this.state, now = this.state = this.read(v), you = this.room.you;
    this.changes(was, now);
    for (const m of this.mates) { const p = v.players.find((x) => x.id === m.id); m.gone = !p || p.off; }
    if (v.state === 'lobby') { this.over = true; const l = v.last || { done: now.done, secs: this.secs, left: this.left }; this.result = { ...missionResult(l.done, l.secs, l.left), rows: this.crew.map((p) => ({ me: p.id === you, name: this.g.name(p), groups: l.done.filter((d) => d === p.id).length })).sort((a, b) => b.groups - a.groups) }; this.g.on({ type: 'end' }); }
  }
  // what the others and the player did since the last word of the room
  changes(was, now) {
    const you = this.room.you, T = this.g.tourists;
    now.jobs.forEach((j, i) => {
      const who = this.crew.find((p) => p.id === (now.ride[i] || now.done[i])), name = who ? this.g.name(who) : '';
      if (now.ride[i] && now.ride[i] !== was.ride[i]) {
        if (now.ride[i] === you) { if (this.shown !== i) this.group(i); T.board(); this.boarding = true; this.g.on({ type: 'take', to: j.to }); } else this.g.on({ type: 'mateTake', name, to: j.to });
        if (this.job === i) this.job = -1;
      }
      if (now.done[i] && !was.done[i]) {
        const left = now.left; if (now.done[i] === you) { T.live = false; T.dropOff(this.kerb(j.to).pos); this.shown = null; this.after = 2.6; this.g.on({ type: 'done', to: j.to, left }); } else this.g.on({ type: 'mateDone', name, to: j.to, left });
      }
    });
  }
  // two people of group i at the kerb
  group(i) { const k = this.kerb(this.state.jobs[i].from), T = this.g.tourists; T.setup(2, k.pos, k.face, 2); T.live = false; T.visible = true; this.shown = i; }

  frame(dt, cam) {
    const { phys, tourists: T, rivals } = this.g, room = this.room, me = phys;
    if (room.tick) room.tick(dt, me, this.spots[0]);
    this.after = Math.max(0, this.after - dt); this.asked = Math.max(0, this.asked - dt);
    for (const m of this.mates) { const q = room.remote(m.id); m.hitWait = Math.max(0, m.hitWait - dt); if (q && !m.gone) { easeTo(m, q, dt); this.meet(m); } }
    rivals.update(dt, cam); if (this.over) return;
    if (this.riding < 0) {
      this.job = pickJob(this.state, (id) => this.where(id), me, this.mates.filter((m) => m.seen && !m.gone).map((m) => ({ x: m.x, z: m.z, busy: this.state.carries(m.id) >= 0 })), this.job);
      if (this.job < 0) { if (this.shown != null) { T.dispose(); this.shown = null; } } else if (this.shown !== this.job && this.after <= 0) this.group(this.job);
    } else if (this.boarding && T.figs.length && T.figs.every((f) => f.state === 'seated')) { this.boarding = false; T.live = true; }
    // standing by the group (or where it wants to go) for a moment
    const a = this.aim, near = a && this.running && Math.hypot(a.x - me.x, a.z - me.z) < MISSION.reach && Math.abs(me.forwardSpeed) < MISSION.stop && !(a.carry && this.boarding);
    this.near = !!a && Math.hypot(a.x - me.x, a.z - me.z) < 45; this.hold = near ? this.hold + dt : 0;
    if (this.hold >= MISSION.board && this.asked <= 0) { this.asked = 0.8; room.say({ t: a.carry ? 'drop' : 'take', i: a.i }); }
  }
  // two tuk-tuks of the team touch: every phone moves its own one, by half
  meet(m) {
    const { phys } = this.g, P = { x: phys.x, z: phys.z, h: phys.heading, vx: phys.vx, vz: phys.vz, w: phys.spin || 0 }; if (m.lost) return; const c = touching(P, m); if (!c) return;
    const k = knock(P, m, c), h = c.depth * 0.5; phys.shove({ x: c.nx * h, z: c.nz * h, vx: k ? k.a.vx : 0, vz: k ? k.a.vz : 0, w: k ? k.a.w : 0 });
    if (k && k.closing > 1.2 && m.hitWait <= 0) { m.hitWait = 0.6; this.g.on({ type: 'hit', name: m.name, closing: k.closing, x: c.px, z: c.pz }); }
  }
  end() { this.over = true; this.g.rivals.clear(); this.g.tourists.live = false; this.g.tourists.dispose(); }
}
