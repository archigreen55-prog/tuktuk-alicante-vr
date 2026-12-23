// People on the street who want a tour (0.39.0): the free ride and the common town begin with empty seats; groups wait at the sights and wave, whoever stops
// beside them takes them round the town. "Half an hour" and "an hour" are game time, some minutes on the clock. No DOM here; the list of a town is kept by
// its server (townRules.js), the one of the free ride by this device. The rules: fareRules.js.
import { sideNormal } from './tour.js';
import { FARE, random, fareOf, fareStops, newFare, farePay } from './fareRules.js';

export class Fares {
  // g: { places, phys, tourists (the passengers of the tuk-tuk), group() -> Tourists (people of their own), sign(fare) -> Object3D | null, fits(x, z), on(event) }
  // town: { list() -> seeds, hail(seed) } or null in the free ride
  // events: { type: 'near' | 'take' | 'go' | 'see' | 'late' | 'done', ... }
  constructor(g, town = null) { Object.assign(this, { g, town, pool: town ? FARE.town : FARE.places, groups: new Map(), own: [], wait: 0, hold: 0, asked: 0, out: 0, tour: null, told: 0, drove: false }); if (!town) while (this.own.length < FARE.n && this.more()); }
  more() { const s = newFare(this.own, this.pool, Math.floor(Math.random() * 2 ** 32)); if (s != null) this.own.push(s); return s != null; }
  get list() { return this.town ? this.town.list() : this.own; }
  // the passengers' seats are taken by a tour, or are about to be
  get busy() { return !!this.tour || this.out > 0 || this.asked > 0; }
  where(id) { return this.g.places[id].p; }
  // beside the road at the sight; where a building stands on the kerb (the stage of La Concha), some steps along the road
  kerb(id) {
    const p = this.g.places[id], n = sideNormal(p), [dx, dz] = p.d || [0, 0], at = (o, s) => [p.p[0] + dx * s + n[0] * o, p.p[1] + dz * s + n[1] * o], from = p.w / 2 + 1.6;
    for (const s of [0, -5, 5, -10, 10, -15, 15, -20, 20]) for (let o = from; o > p.w / 2 - 0.8; o -= 0.4) if (this.g.fits(...at(o, s))) return { pos: at(o, s), face: [-n[0], -n[1]] };
    return { pos: at(p.w / 2 - 0.4, 0), face: [-n[0], -n[1]] };
  }
  get waiting() { return this.tour ? [] : this.list.map((s) => { const p = this.where(fareOf(s, this.pool).from); return { x: p[0], z: p[1] }; }); }
  get aim() { const T = this.tour; if (!T || T.boarding || T.late) return null; const id = T.stops[T.at], p = this.where(id); return { x: p[0], z: p[1], id, carry: T.at === T.stops.length - 1, i: T.at }; }

  // free: the seats are empty and the player is at the wheel (no ship's group aboard, not on foot)
  frame(dt, me, free, driving) {
    const { phys } = this.g; this.asked = Math.max(0, this.asked - dt);
    if (this.out > 0 && (this.out -= dt) <= 0) { this.out = 0; this.g.tourists.dispose(); }
    if (!this.town && this.own.length < FARE.n && (this.wait += dt * 1000) > FARE.refill) { this.wait = 0; this.more(); }
    if (Math.abs(phys.forwardSpeed) > 4) this.drove = true;   // nobody gets in by himself where the ride begins: the player drives up to them
    const list = this.tour ? [] : this.list; let near = null, best = FARE.wave;
    for (const [s, q] of this.groups) if (!list.includes(s) || Math.hypot(q.pos[0] - me.x, q.pos[1] - me.z) > FARE.hide) { this.drop(q); this.groups.delete(s); }
    for (const s of list) {
      let q = this.groups.get(s);
      if (!q) {
        const f = fareOf(s, this.pool), p = this.where(f.from); if (Math.hypot(p[0] - me.x, p[1] - me.z) > FARE.show) continue; const k = this.kerb(f.from); q = { ...f, ...k, T: this.g.group(), sign: this.g.sign(f) };
        q.T.setup(2, q.pos, q.face, 2, random(s)); if (q.sign) { q.sign.position.set(q.pos[0], q.T.groundY(...q.pos) + 2.6, q.pos[1]); q.T.world.add(q.sign); } this.groups.set(s, q);
      }
      const d = Math.hypot(q.pos[0] - me.x, q.pos[1] - me.z); q.T.wave(dt, d < FARE.wave && free ? 1 : 0, me); if (d < best) { best = d; near = q; }
    }
    if (this.tour) { this.ride(dt, driving); return; }
    if (near && free && driving && !this.busy && this.told !== near.seed && best < 45) { this.told = near.seed; this.g.on({ type: 'near', kind: near.kind }); }
    this.hold = near && this.drove && free && driving && !this.busy && best < FARE.reach && Math.abs(phys.forwardSpeed) < FARE.stop ? this.hold + dt : 0;
    this.near = !!near && free && driving && best < 30;
    if (this.hold >= FARE.board) { this.hold = 0; if (this.town) { this.asked = 1.5; this.town.hail(near.seed); } else { this.own = this.own.filter((s) => s !== near.seed); this.wait = 0; this.take(near.seed); } }
  }
  // they are mine: from the kerb into the seats
  take(seed) {
    if (this.tour) return; this.asked = 0; const f = fareOf(seed, this.pool), k = this.kerb(f.from), T = this.g.tourists, q = this.groups.get(seed); if (q) { this.drop(q); this.groups.delete(seed); }
    T.setup(2, k.pos, k.face, 2, random(seed)); T.live = false; T.visible = true; T.board(2.4);
    this.tour = { ...f, stops: fareStops(f, (id) => this.where(id)), at: 0, seen: 0, secs: FARE.kinds[f.kind].secs, left: FARE.kinds[f.kind].secs, boarding: true, late: false }; this.g.on({ type: 'take', kind: f.kind, to: this.tour.stops[0] });
  }
  ride(dt, driving) {
    const { phys, tourists: T } = this.g, R = this.tour, v = Math.abs(phys.forwardSpeed); this.near = false;
    if (R.boarding) { this.near = true; if (T.figs.length && T.figs.every((f) => f.state === 'seated')) { R.boarding = false; T.live = true; this.g.on({ type: 'go', to: R.stops[0] }); } return; }
    if (!driving) return;   // he walks about: they wait, and so does the clock
    if (!R.late && (R.left -= dt) <= 0) { R.left = 0; R.late = true; this.hold = 0; this.g.on({ type: 'late' }); }
    if (R.late) { this.near = true; this.hold = v < 1.5 ? this.hold + dt : 0; if (this.hold > 0.4) this.finish(null); return; }
    const a = this.aim, d = Math.hypot(a.x - phys.x, a.z - phys.z);
    if (!a.carry) { if (d < FARE.see && v < FARE.slow) { R.seen++; R.at++; this.g.on({ type: 'see', id: a.id, to: R.stops[R.at], last: R.at === R.stops.length - 1 }); } return; }
    this.near = d < 40; this.hold = d < FARE.reach + 3 && v < FARE.stop ? this.hold + dt : 0; if (this.hold > FARE.board) { R.seen++; this.finish(a.id); }
  }
  finish(id) {
    const R = this.tour, T = this.g.tourists, { phys } = this.g, side = [phys.x + Math.cos(phys.heading) * 7, phys.z - Math.sin(phys.heading) * 7];
    this.tour = null; this.hold = 0; T.live = false; T.dropOff(id ? this.kerb(id).pos : side); this.out = 6; this.g.on({ type: 'done', id, kind: R.kind, seen: R.seen, total: R.stops.length, ...farePay(R.kind, R.seen, R.left) });
  }
  drop(q) { q.T.dispose(); if (q.sign) { q.sign.removeFromParent(); q.sign.material.map.dispose(); q.sign.material.dispose(); } }
  end() { for (const q of this.groups.values()) this.drop(q); this.groups.clear(); if (this.busy) { this.g.tourists.live = false; this.g.tourists.dispose(); } this.tour = null; this.out = this.asked = 0; }
}
