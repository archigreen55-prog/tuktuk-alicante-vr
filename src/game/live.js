// The player's side of a live room (server/room.js): the connection (it comes back by itself after a break), the common clock, the states of the others.
// No three.js and no page here; the page is told through on(): 'room' (the view changed), 'hit' ({ from, vx, vz, w }), 'emo' ({ from, i }), 'fare' ({ i }), 'end' (why).
import { LIVE, makeCode, packState, unpackState } from './liveCode.js';

export class LiveRoom {
  // url: wss://host; me(): { name, style, ups }
  constructor(url, me, on) { this.url = url; this.me = me; this.on = on; this.code = null; this.view = null; this.states = new Map(); this.offset = 0; this.rtt = Infinity; this.token = ''; this.ws = null; this.tries = 0; this.open = false; this.sendT = 0; }
  create() { this.make = true; this.code = makeCode(); this.connect(); }
  join(code) { this.make = false; this.code = code; this.connect(); }
  path() { return `/live/${this.code}?${this.token ? 'token=' + this.token : this.make ? 'make=1' : ''}`; }
  connect() {
    clearTimeout(this.retry); const ws = this.ws = new WebSocket(this.url + this.path()); ws.binaryType = 'arraybuffer';
    ws.onopen = () => { if (ws !== this.ws) return; this.open = true; this.heard = performance.now(); this.hello(); this.ping(); clearInterval(this.pinger); this.pinger = setInterval(() => this.wake(), 5000); };
    ws.onmessage = (e) => { if (ws === this.ws) this.got(e.data); };
    ws.onclose = (e) => { if (ws === this.ws) this.lost(e.code); };
  }
  lost(code = 0) {
    this.open = false; this.ws = null; clearInterval(this.pinger); if (this.closed) return; if (code === 4002 || code === 4004) { this.leave(code === 4004 ? 'idle' : 'none'); return; }
    if (++this.tries > (this.token ? 12 : 2)) { this.leave('net'); return; } this.on('room'); this.retry = setTimeout(() => this.connect(), Math.min(4000, 400 * this.tries));
  }
  // the page is shown again, or nothing came for long: a dead connection does not always say so
  wake() { if (this.closed) return; if (!this.ws) { this.connect(); return; } if (this.open && performance.now() - this.heard > 11000) { const ws = this.ws; this.lost(); ws.close(); } else this.ping(); }
  got(m) {
    this.heard = performance.now();
    if (typeof m !== 'string') { const s = unpackState(m); if (s) { s.at = performance.now(); this.states.set(s.id, s); } return; }
    const d = JSON.parse(m);
    if (d.t === 'pong') { const rtt = Date.now() - d.c; if (rtt <= this.rtt + 5) { this.rtt = rtt; this.offset = d.s + rtt / 2 - Date.now(); } }
    else if (d.t === 'no') this.refused(d.why);
    else if (d.t === 'hit' || d.t === 'emo' || d.t === 'fare') this.on(d.t, d);
    else if (d.t === 'room') { this.tries = 0; this.you = d.you; this.token = d.token; if (!Number.isFinite(this.rtt)) this.offset = d.now - Date.now(); this.view = d; for (const id of this.states.keys()) if (!d.players.some((p) => p.id === id)) this.states.delete(id); this.on('room'); }
  }
  refused(why) { if (why === 'taken' && this.make) this.create(); else this.leave(why); }
  say(o) { if (this.open) this.ws.send(JSON.stringify(o)); }
  hello() { this.say({ t: 'me', ...this.me() }); }
  ping() { this.say({ t: 'ping', c: Date.now() }); }
  get now() { return Date.now() + this.offset; }      // the room's clock, ms
  get isHost() { return !!this.view && this.view.host === this.you; }
  get left() { return this.view ? (this.view.at - this.now) / 1000 : 0; }   // s to the green light (negative: since it)
  // every frame while racing
  send(dt, st) { this.sendT -= dt; if (this.sendT > 0 || !this.open) return; this.sendT = Math.max(0, this.sendT + 1 / LIVE.hz); this.ws.send(packState(st)); }
  // where the other one is now: the last state carried on along its speed and turn; null before the first one
  remote(id) {
    const s = this.states.get(id); if (!s) return null;
    const age = (performance.now() - s.at) / 1000 + Math.min(0.12, Number.isFinite(this.rtt) ? this.rtt / 1000 : 0), k = Math.min(age, 0.35), fade = age > 0.8 ? Math.max(0, 1 - (age - 0.8)) : 1;
    return { ...s, x: s.x + s.vx * k, z: s.z + s.vz * k, h: s.h + s.w * Math.min(k, 0.2), vx: s.vx * fade, vz: s.vz * fade, s: s.s + Math.hypot(s.vx, s.vz) * k, lost: age > 3 };
  }
  leave(why = null) { if (this.closed) return; this.closed = true; clearInterval(this.pinger); clearTimeout(this.retry); this.say({ t: 'bye' }); if (this.ws) this.ws.close(); this.open = false; this.on('end', why); }
}
