// People on the street who want a tour (0.39.0): the free ride and the common town begin with empty seats; groups wait at the sights and wave, and ask
// whoever comes near; the player says yes or no (0.48.0), stops, and they come to the tuk-tuk. "Half an hour" and "an hour" are game time, some minutes on the clock. No DOM here; the list of a town is kept by
// its server (townRules.js), the one of the free ride by this device. The rules: fareRules.js.
import { sideNormal } from './tour.js';
import { FARE, random, fareOf, fareStops, newFare, farePay } from './fareRules.js';

export class Fares {
  // g: { places, phys, tourists (the passengers of the tuk-tuk), group() -> Tourists (people of their own), sign(fare) -> Object3D | null, fits(x, z), on(event) }
  // town: { list() -> seeds, hail(seed) } or null in the free ride
  // events: { type: 'near' | 'yes' | 'gone' | 'take' | 'go' | 'see' | 'late' | 'done', ... }
  constructor(g, town = null) { Object.assign(this, { g, town, pool: town ? FARE.town : FARE.places, groups: new Map(), own: [], wait: 0, hold: 0, asked: 0, out: 0, tour: null, told: 0, offer: null, yes: null, no: new Set(), still: false }); if (!town) while (this.own.length < FARE.n && this.more()); }
  more() { const s = newFare(this.own, this.pool, Math.floor(Math.random() * 2 ** 32)); if (s != null) this.own.push(s); return s != null; }
  get list() { return this.town ? this.town.list() : this.own; }
  // the passengers' seats are taken by a tour, or are about to be
  get busy() { return !!this.tour || this.out > 0 || this.asked > 0; }
  where(id) { return this.g.places[id].p; }
  kerb(id) { const p = this.g.places[id], n = sideNormal(p), at = (o) => [p.p[0] + n[0] * o, p.p[1] + n[1] * o]; let o = p.w / 2 + 1.6; while (o > p.w / 2 - 0.4 && !this.g.fits(...at(o))) o -= 0.4; return { pos: at(o), face: [-n[0], -n[1]] }; }
  get waiting() { return this.tour ? [] : this.list.map((s) => { const p = this.where(fareOf(s, this.pool).from); return { x: p[0], z: p[1] }; }); }
  get aim() { const T = this.tour; if (!T || T.boarding || T.late) return null; const id = T.stops[T.at], p = this.where(id); return { x: p[0], z: p[1], id, carry: T.at === T.stops.length - 1, i: T.at }; }

  // free: the seats are empty and the player is at the wheel (no ship's group aboard, not on foot)
  frame(dt, me, free, driving) {
    const { phys } = this.g; this.asked = Math.max(0, this.asked - dt);
    if (this.out > 0 && (this.out -= dt) <= 0) { this.out = 0; this.g.tourists.dispose(); }
    if (!this.town && this.own.length < FARE.n && (this.wait += dt * 1000) > FARE.refill) { this.wait = 0; this.more(); }
    const list = this.tour ? [] : this.list; let near = null, best = FARE.wave;
    for (const [s, q] of this.groups) if (!list.includes(s) || Math.hypot(q.pos[0] - me.x, q.pos[1] - me.z) > FARE.hide) { this.drop(q); this.groups.delete(s); }
    for (const s of list) {
      let q = this.groups.get(s);
      if (!q) {
        const f = fareOf(s, this.pool), p = this.where(f.from); if (Math.hypot(p[0] - me.x, p[1] - me.z) > FARE.show) continue; const k = this.kerb(f.from); q = { ...f, ...k, T: this.g.group(), sign: this.g.sign(f) };
        q.T.setup(2, q.pos, q.face, 2, random(s)); if (q.sign) { q.sign.position.set(q.pos[0], q.T.groundY(...q.pos) + 2.6, q.pos[1]); q.T.world.add(q.sign); } this.groups.set(s, q);
      }
      const d = Math.hypot(q.pos[0] - me.x, q.pos[1] - me.z); const no = this.no.has(s); if (q.sign) q.sign.visible = !no; q.T.wave(dt, d < FARE.wave && free && !no ? 1 : 0, me); if (d < best && !no) { best = d; near = q; }
    }
    this.still = false; if (this.tour) { this.offer = this.yes = null; this.ride(dt, driving); return; }
    for (const x of this.no) if (!list.includes(x)) this.no.delete(x);
    const can = free && driving && !this.busy; this.offer = can && this.yes == null && near && best < (this.offer && this.offer.seed === near.seed ? FARE.offer + 10 : FARE.offer) ? near : null;
    if (this.offer && this.told !== near.seed) { this.told = near.seed; this.g.on({ type: 'near', kind: near.kind }); }
    // he said yes: the tuk-tuk stops, they come to it
    const q = this.yes != null && this.groups.get(this.yes), d = q ? Math.hypot(q.pos[0] - me.x, q.pos[1] - me.z) : Infinity;
    if (this.yes != null && this.asked <= 0 && (!list.includes(this.yes) || d > FARE.wave + 20 || !free)) { this.g.on({ type: 'gone', taken: !list.includes(this.yes) }); this.yes = null; }
    this.still = this.yes != null && driving && d < FARE.walk; this.hold = this.still && !this.busy && Math.abs(phys.forwardSpeed) < FARE.stop ? this.hold + dt : 0;
    if (this.hold >= FARE.board) { const s = this.yes; this.hold = 0; if (this.town) { this.asked = 1.5; this.town.hail(s); } else { this.own = this.own.filter((x) => x !== s); this.wait = 0; this.take(s); } }
  }
  // the answer to the people who ask (the card), or a tap on a group (seed): also to one that was turned down before
  answer(ok, seed = this.offer && this.offer.seed) {
    if (seed == null || this.tour || this.busy || !this.groups.has(seed)) return false;
    if (!ok) { this.no.add(seed); this.offer = null; if (this.yes === seed) this.yes = null; return true; }
    this.no.delete(seed); this.yes = seed; this.offer = null; this.g.on({ type: 'yes', kind: this.groups.get(seed).kind }); return true;
  }
  // they are mine: from the kerb into the seats
  take(seed) {
    if (this.tour) return; this.asked = 0; this.yes = this.offer = null; const f = fareOf(seed, this.pool), k = this.kerb(f.from), T = this.g.tourists, q = this.groups.get(seed); if (q) { this.drop(q); this.groups.delete(seed); }
    T.setup(2, k.pos, k.face, 2, random(seed)); T.live = false; T.visible = true; T.board(Math.max(2.4, Math.hypot(k.pos[0] - this.g.phys.x, k.pos[1] - this.g.phys.z) / 5.5));   // from afar they run
    this.tour = { ...f, stops: fareStops(f, (id) => this.where(id)), at: 0, seen: 0, secs: FARE.kinds[f.kind].secs, left: FARE.kinds[f.kind].secs, boarding: true, late: false }; this.g.on({ type: 'take', kind: f.kind, to: this.tour.stops[0] });
  }
  ride(dt, driving) {
    const { phys, tourists: T } = this.g, R = this.tour, v = Math.abs(phys.forwardSpeed); this.near = false;
    if (R.boarding) { this.still = true; if (T.figs.length && T.figs.every((f) => f.state === 'seated')) { R.boarding = false; T.live = true; this.g.on({ type: 'go', to: R.stops[0] }); } return; }
    if (!driving) return;   // he walks about: they wait, and so does the clock
    if (!R.late && (R.left -= dt) <= 0) { R.left = 0; R.late = true; this.hold = 0; this.g.on({ type: 'late' }); }
    if (R.late) { this.near = true; this.still = v < 1.5; this.hold = v < 1.5 ? this.hold + dt : 0; if (this.hold > 0.4) this.finish(null); return; }
    const a = this.aim, d = Math.hypot(a.x - phys.x, a.z - phys.z);
    if (!a.carry) { if (d < FARE.see && v < FARE.slow) { R.seen++; R.at++; this.g.on({ type: 'see', id: a.id, to: R.stops[R.at], last: R.at === R.stops.length - 1 }); } return; }
    this.near = d < 40; this.hold = d < FARE.reach + 3 && v < FARE.stop ? this.hold + dt : 0; this.still = this.hold > 0; if (this.hold > FARE.board) { R.seen++; this.finish(a.id); }
  }
  finish(id) {
    const R = this.tour, T = this.g.tourists, { phys } = this.g, side = [phys.x + Math.cos(phys.heading) * 7, phys.z - Math.sin(phys.heading) * 7];
    this.tour = null; this.hold = 0; T.live = false; T.dropOff(id ? this.kerb(id).pos : side); this.out = 6; this.g.on({ type: 'done', id, kind: R.kind, seen: R.seen, total: R.stops.length, ...farePay(R.kind, R.seen, R.left) });
  }
  drop(q) { q.T.dispose(); if (q.sign) { q.sign.removeFromParent(); q.sign.material.map.dispose(); q.sign.material.dispose(); } }
  end() { for (const q of this.groups.values()) this.drop(q); this.groups.clear(); if (this.busy) { this.g.tourists.live = false; this.g.tourists.dispose(); } this.tour = null; this.out = this.asked = 0; }
}
