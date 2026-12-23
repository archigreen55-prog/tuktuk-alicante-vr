// The common town without a server: the same rules with a few drivers of the computer, so that it can be tried where no server can be reached. They are
// named as bots everywhere. The same face as TownRoom.
import { TownCore, TOWN, makeNick, roundState } from './townRules.js';
import { Bot } from './localRoom.js';

export class LocalTown {
  // me(): { nick, style, ups }; route, where: as in LocalRoom; bots: [{ style }]
  constructor(me, on, { route, where, bots }) {
    Object.assign(this, { me, on, route, where, local: true, open: true, no: 0, rtt: 0, drivers: new Map(), sayAt: 12 }); const C = this.core = new TownCore();
    this.you = C.add({ ...me(), known: true }, this.now).id; for (const b of bots) { const p = C.add({ nick: makeNick(), style: b.style, ups: {}, known: true, bot: true }, this.now); this.drivers.set(p.id, null); }
    C.step(this.now); this.view = C.view(this.now); setTimeout(() => { if (!this.closed) this.on('room'); }, 0);
  }
  get now() { return Date.now(); }
  hello() { Object.assign(this.core.players[0], this.me()); this.tell(); }
  wake() {} ping() {} send() {}
  tell() { this.view = this.core.view(this.now); this.on('room'); }
  say(d) { if (d.t === 'hail') { if (this.core.hail(d.i, this.now)) { this.on('fare', { i: d.i }); this.tell(); } return; } if (d.t === 'say') { if (TOWN.say[d.i]) { this.on('emo', { from: this.you, i: d.i }); this.answer = { t: 1.4, i: d.i === 0 ? 0 : 3 }; } } else if ((d.t === 'take' || d.t === 'drop') && this.core.act(d.t, d.i, this.you, this.now)) this.tell(); }
  // spots: where they stand at first
  tick(dt, me, spots) {
    const C = this.core, r = C.round; if (C.step(this.now)) this.tell(); if (this.closed) return;
    if (this.answer && (this.answer.t -= dt) <= 0) { const id = [...this.drivers.keys()][0], i = this.answer.i; this.answer = null; if (id) this.on('emo', { from: id, i }); }
    const run = r && !r.end && this.now >= r.at, S = run ? roundState(r) : null; let k = 0;
    for (const [id, b] of this.drivers) { if (!b) this.drivers.set(id, new Bot(id, spots[(this.you + ++k) % spots.length], this.route, this.where)); }
    if (this.round !== r) { this.round = r; for (const b of this.drivers.values()) { b.job = -1; b.halt(); b.wait = 0; } }
    if (!S) return;
    for (const [id, b] of this.drivers) {
      const mates = [...this.drivers.values()].filter((o) => o !== b).map((o) => ({ x: o.x, z: o.z, busy: S.carries(o.id) >= 0 })); mates.push({ x: me.x, z: me.z, busy: S.carries(this.you) >= 0 });
      // one follows another to the same gift: they share the list out by looking at who is going where
      const taken = new Set([...this.drivers.values()].filter((o) => o !== b && o.job >= 0 && !(S.carries(o.id) >= 0)).map((o) => o.job)), seen = { jobs: S.jobs, ride: S.ride.map((v, i) => v || (taken.has(i) ? -1 : 0)), done: S.done, carries: (q) => S.carries(q) };
      b.drive(dt * (id % 2 ? 1 : 0.85), seen, mates, (what, i) => { if (C.act(what, i, id, this.now)) this.tell(); });
    }
  }
  remote(id) { const b = this.drivers.get(id); return b ? b.state : null; }
  leave(why = null) { if (this.closed) return; this.closed = true; this.on('end', why); }
}
