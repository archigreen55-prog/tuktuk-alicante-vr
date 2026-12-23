// The player in the common town (rules: townRules.js): the others come and go, the common missions follow one another, whoever likes helps. Built on
// MissionRun: the groups at the kerb, the arrow and the beacon are the same. On foot and with the jetpack gifts can be picked up, groups need the tuk-tuk.
import { MISSION, pickJob } from './mission.js';
import { MissionRun } from './missionRun.js';
import { TOWN, roundState, roundResult } from './townRules.js';
import { easeTo } from './race.js';

export class TownRun extends MissionRun {
  // g, besides what MissionRun needs: { view: TownView, foot, color(style), busy(): the passengers' seats belong to a tour (fares.js) }
  // more events: { type: 'round' | 'roundEnd' | 'gift' | 'mateGift' | 'came' | 'left' | 'said', ... }
  begin(v) {
    const { room, g } = this; this.free = true; this.mates = []; this.earned = 0; this.calm = 4; g.rivals.setup([]); g.view.clear(); g.tourists.dispose(); g.tourists.live = false;
    this.spots = g.places[MISSION.port].back.map(([x, z, heading]) => ({ x, z, heading })); const s = this.spots[room.you % this.spots.length]; g.phys.teleport(s.x, s.z, s.heading);
    this.people(v, true); this.start(v.round);
  }
  // a round begins, or the player comes into one
  start(r) {
    this.offer = null; this.yes = null; this.no = new Set(); this.round = r; this.state = roundState(r); this.secs = r.secs; this.job = -1; this.hold = 0; this.boarding = false; this.shown = null; this.closed = !!r.end; if (!this.g.busy()) { this.g.tourists.dispose(); this.g.tourists.live = false; } this.giftsLeft();
  }
  giftsLeft() { const S = this.state; this.g.view.setGifts(this.round.kind === 'gifts' && !this.round.end ? S.jobs.filter((_, i) => !S.done[i]).map((j) => this.where(j.from)) : []); }
  people(v, quiet = false) {
    const { room, g } = this; this.crew = v.players;
    for (const p of v.players) {
      if (p.id === room.you) continue; const look = JSON.stringify(p.style); let m = this.mates.find((q) => q.id === p.id);
      if (m && (m.look !== look || m.nick !== p.nick)) { this.away(m); m = null; }
      if (!m) { m = { id: p.id, nick: p.nick, look, name: g.name(p), style: p.style, kind: 'live', live: true, tip: { phi: 0 }, x: 0, z: 0, h: 0, v: 0, vx: 0, vz: 0, w: 0, seen: false, gone: false, hitWait: 0 }; this.mates.push(m); g.rivals.add(m); if (!quiet) g.on({ type: 'came', name: m.name }); }
      m.gone = !!p.off;
    }
    for (const m of [...this.mates]) if (!v.players.some((p) => p.id === m.id)) { this.away(m); g.on({ type: 'left', name: m.name }); }
  }
  away(m) { this.mates = this.mates.filter((q) => q !== m); this.g.rivals.remove(m.id); this.g.view.gone(m.id); }
  get phase() { const r = this.round; return r.end ? 'rest' : this.room.now < r.at ? 'wait' : 'run'; }
  get left() { const r = this.round, now = this.room.now; return Math.max(0, r.end ? r.end + TOWN.rest + TOWN.lead - now : now < r.at ? r.at - now : r.at + r.secs * 1000 - now) / 1000; }
  get running() { return !this.over && this.phase === 'run'; }
  get aim() { return this.running ? super.aim : null; }
  get waiting() { return this.running ? super.waiting : []; }

  heard(v) {
    if (this.over || !v.round) return; this.people(v); const r = v.round, you = this.room.you;
    if (r.no !== this.round.no || r.at !== this.round.at) { this.start(r); this.g.on({ type: 'round', kind: r.kind }); return; }
    const was = this.state, now = this.state = roundState(r); this.round = r;
    if (r.kind === 'gifts') now.jobs.forEach((j, i) => { if (now.done[i] && !was.done[i]) { const p = this.crew.find((q) => q.id === now.done[i]), at = this.where(j.from); if (now.done[i] === you) { this.earned += TOWN.euro.gifts; this.job = -1; this.g.on({ type: 'gift', x: at[0], z: at[1], euro: TOWN.euro.gifts }); } else this.g.on({ type: 'mateGift', name: p ? this.g.name(p) : '' }); } });
    else { const mine = (S) => S.done.filter((d) => d === you).length, n = mine(now) - mine(was); this.earned += n * TOWN.euro.ship; this.changes(was, now); }
    if (r.end && !this.closed) { this.closed = true; const q = roundResult(r, you); this.earned += q.bonus; if (!this.g.busy()) this.g.tourists.live = false; if (this.shown != null || this.riding >= 0) { this.g.tourists.dispose(); this.shown = null; } this.g.on({ type: 'roundEnd', kind: r.kind, ...q }); }
    this.giftsLeft();
  }
  // somebody says one of the ready phrases
  said(id, text) { const m = this.mates.find((q) => q.id === id); if (m) { this.g.rivals.say(id, text); this.g.view.say(id, text); } this.g.on({ type: 'said', name: m ? m.name : null, text }); }

  frame(dt, cam) {
    const { phys, tourists: T, rivals, view, foot } = this.g, room = this.room, walk = foot.on, me = walk ? foot.walker : phys;
    if (room.tick) { room.tick(dt, me, this.spots); if (this.over) return; }
    this.after = Math.max(0, this.after - dt); this.asked = Math.max(0, this.asked - dt); this.calm = walk ? 2 : Math.max(0, this.calm - dt);
    this.near2 = false; this.offer = null;
    for (const m of this.mates) {
      const q = room.remote(m.id); m.hitWait = Math.max(0, m.hitWait - dt); if (!q || m.gone) { if (m.gone) view.gone(m.id); continue; }
      if (Math.hypot(q.x - me.x, q.z - me.z) < TOWN.near) this.near2 = true;
      if (q.foot) {   // his tuk-tuk stands where he left it
        m.v = m.vx = m.vz = m.w = 0; m.onFoot = true; const f = view.man(m, this.g.color(m.style)).w; easeTo(f, q, dt); f.heading = f.h; f.speed = f.v; const y = this.g.groundY(f.x, f.z) + q.up; f.y = f.lift === undefined ? y : f.y + (y - f.y) * (1 - Math.exp(-dt * 8)); f.lift = q.up; f.mode = q.fly ? 'fly' : q.up > 0.6 && Math.abs(f.y - y) > 0.4 ? 'fall' : 'walk'; f.thrust = q.fly ? 0.6 : 0;
      } else { if (m.onFoot) { m.onFoot = false; view.gone(m.id); } easeTo(m, q, dt); if (this.calm <= 0) this.meet(m); }
    }
    rivals.update(dt, cam); view.update(dt, cam);
    if (!this.running) { this.near = false; this.hold = 0; return; }
    const gifts = this.round.kind === 'gifts';
    if (!gifts && this.g.busy()) { this.near = false; this.hold = 0; this.job = -1; return; }
    if (this.riding < 0) {
      const mates = this.mates.filter((m) => m.seen && !m.gone).map((m) => ({ x: m.x, z: m.z, busy: this.state.carries(m.id) >= 0 }));
      this.job = pickJob(this.state, (id) => this.where(id), me, mates, this.job);
      if (!gifts) { if (this.job < 0) { if (this.shown != null && this.after <= 0) { T.dispose(); this.shown = null; } } else if (this.shown !== this.job && this.after <= 0) this.group(this.job); }
    } else if (this.boarding && T.figs.length && T.figs.every((f) => f.state === 'seated')) { this.boarding = false; T.live = true; }
    if (gifts) {   // any gift he touches, not only the one the arrow points to
      if (this.asked > 0 || (walk && foot.inside) || (walk && me.y - this.g.groundY(me.x, me.z) > TOWN.gifts.up)) return;
      const i = this.state.jobs.findIndex((j, k) => { const p = this.where(j.from); return !this.state.done[k] && Math.hypot(p[0] - me.x, p[1] - me.z) < TOWN.gifts.reach; }); if (i >= 0) { this.asked = 0.6; room.say({ t: 'take', i }); } this.near = false; return;
    }
    const a = this.aim, d = a ? Math.hypot(a.x - me.x, a.z - me.z) : Infinity; this.near = !walk && d < 45;
    // nobody gets in unasked (0.54.0): the group at the kerb asks, he takes it or not
    if (a && !a.carry) { if (this.yes !== null && (this.yes !== a.i || d > 60)) this.yes = null; if (!walk && d < 40 && this.yes === null && !this.no.has(a.i)) this.offer = a; if (d > 60) this.no.delete(a.i); } else this.yes = null;
    this.hold = !walk && a && (a.carry || this.yes === a.i) && d < MISSION.reach && Math.abs(phys.forwardSpeed) < MISSION.stop && !(a.carry && this.boarding) ? this.hold + dt : 0;
    if (this.hold >= MISSION.board && this.asked <= 0) { this.asked = 0.8; room.say({ t: a.carry ? 'drop' : 'take', i: a.i }); }
  }
  answer(ok) { const a = this.offer; if (!a) return false; if (ok) this.yes = a.i; else this.no.add(a.i); this.offer = null; return true; }
  // free seats and nothing under way: a tour may begin
  get idle() { return this.riding < 0 && this.asked <= 0 && this.after <= 0 && !this.boarding; }
  lend() { this.shown = null; this.job = -1; this.hold = 0; }   // the group shown at the kerb makes room for the people of a tour
  // what the others are told about this player
  get report() {
    const { phys, foot, groundY } = this.g; if (!foot.on) return { x: phys.x, z: phys.z, h: phys.heading, vx: phys.vx, vz: phys.vz, w: phys.yawRate, phi: 0, s: 0, nitro: phys.nitro.active, down: false, done: false };
    const w = foot.walker; if (foot.inside && this.last) return this.last; return this.last = { x: w.x, z: w.z, h: w.heading, vx: w.vx, vz: w.vz, w: 0, phi: 0, s: Math.max(0, w.y - groundY(w.x, w.z)), foot: true, fly: w.mode === 'fly', nitro: false, down: false, done: false };
  }
  end() { super.end(); this.g.view.clear(); }
}
