// One room of a live race: up to LIVE.players players, a lobby, a start at one moment for everybody, the states passed on, the results.
// The room does not simulate anything: every phone drives its own tuk-tuk and reports it. Nothing outlives the room: when the last player is gone, so is it.
// Client -> room (JSON): { t: 'me', name, style, ups } | { t: 'track', id, cls } | { t: 'go' } | { t: 'fin', time, missed } | { t: 'hit', to, vx, vz, w } | { t: 'ping', c } | { t: 'bye' }
//   | { t: 'mode', mode: 'race' | 'mission' } | { t: 'ready', on } | { t: 'emo', i } | { t: 'take', i } | { t: 'drop', i } (the mission: src/game/mission.js)
//   and the bytes of packState().  Room -> client: { t: 'room', you, token, ...view } | { t: 'pong', c, s } | { t: 'hit', from, vx, vz, w } | { t: 'emo', from, i } | the states with the sender's number.
import { DurableObject } from 'cloudflare:workers';
import { LIVE, STATE_BYTES } from '../src/game/liveCode.js';
import { TRACKS } from '../src/game/ghost.js';
import { MissionState } from '../src/game/mission.js';
import { cleanName, cleanStyle, cleanUps, cleanClass } from '../src/vehicle/style.js';

const num = (v, m) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0);

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.rate = new Map();
    // the room survives the hibernation of the object: it lives in the storage and is written on every change (not on states)
    ctx.blockConcurrencyWhile(async () => { this.room = (await ctx.storage.get('room')) || null; });
  }
  async fetch(req) {
    const q = new URL(req.url).searchParams, pair = new WebSocketPair(), ws = pair[1], now = Date.now();
    const refuse = (why) => { ws.accept(); ws.send(JSON.stringify({ t: 'no', why })); ws.close(4000, why); return new Response(null, { status: 101, webSocket: pair[0] }); };
    const make = q.get('make') === '1', token = q.get('token') || '';
    let R = this.room, p = R && token ? R.players.find((x) => x.token === token) : null;
    if (!p) {
      if (make && R) return refuse('taken');
      if (!make && !R) return refuse('none');
      if (!R) R = this.room = { state: 'lobby', mode: 'race', track: TRACKS[0], cls: 0, host: 1, at: 0, race: 0, nextId: 1, players: [] };
      if (R.players.length >= LIVE.players) return refuse('full');
      p = { id: R.nextId++, token: crypto.randomUUID(), name: '', style: cleanStyle(null), ups: cleanUps(null), in: false, ready: false, time: null, missed: 0 }; R.players.push(p);
    }
    for (const old of this.ctx.getWebSockets(String(p.id))) { try { old.close(4001, 'replaced'); } catch { /* gone */ } }
    p.off = 0; p.seen = now;
    this.ctx.acceptWebSocket(ws, [String(p.id)]); ws.serializeAttachment(p.id);
    await this.changed(); return new Response(null, { status: 101, webSocket: pair[0] });
  }
  view() {
    const R = this.room, m = R.mission;
    return { state: R.state, mode: R.mode || 'race', last: R.last || null, mission: m ? { seed: m.seed, n: m.players, secs: R.secs, ride: m.ride, done: m.done } : null, track: R.track, cls: R.cls || 0, host: R.host, at: R.at, race: R.race, now: Date.now(), players: R.players.map(({ id, name, style, ups, off, in: inn, ready, time, missed }) => ({ id, name, style, ups, off: !!off, in: inn, ready: !!ready, time, missed })) };
  }
  // save, wake up at the next deadline, tell everybody
  async changed() {
    const R = this.room, now = Date.now(); if (!R) return;
    const grace = R.state === 'race' ? LIVE.graceRace : LIVE.graceLobby;
    R.players = R.players.filter((p) => !p.off || now - p.off < (p.in && R.state === 'race' ? LIVE.graceRace : LIVE.graceLobby));
    if (!R.players.length) { this.room = null; await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); return; }
    if (!R.players.some((p) => p.id === R.host && !p.off)) R.host = (R.players.find((p) => !p.off) || R.players[0]).id;
    if (R.state === 'race' && R.mode === 'mission') {   // over when everybody is delivered or the ship leaves; the groups of a player who is gone wait again
      const m = this.mission(), end = R.at + R.secs * 1000; for (const i of new Set(m.ride)) if (i && !R.players.some((p) => p.id === i)) m.free(i);
      R.mission = m.save(); if (!m.left || now >= end || !R.players.some((p) => p.in)) { R.state = 'lobby'; R.last = { left: Math.max(0, end - now) / 1000, secs: R.secs, done: m.done }; for (const p of R.players) p.ready = false; }
    } else if (R.state === 'race') {
      const racing = R.players.filter((p) => p.in), done = racing.filter((p) => p.time != null);
      if (done.length && !R.end) R.end = now + LIVE.endWait;
      if (done.length === racing.length || now >= (R.end || Infinity) || now >= R.at + LIVE.raceMax) { R.state = 'lobby'; R.end = 0; for (const p of R.players) p.ready = false; }
    }
    const due = [...R.players.filter((p) => p.off).map((p) => p.off + grace), ...(R.state === 'race' ? [R.mode === 'mission' ? R.at + R.secs * 1000 : R.end || R.at + LIVE.raceMax] : [])];
    if (due.length) await this.ctx.storage.setAlarm(Math.max(now + 200, Math.min(...due) + 50)); else await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.put('room', R);
    const v = this.view(); for (const ws of this.ctx.getWebSockets()) { const p = R.players.find((x) => x.id === ws.deserializeAttachment()); if (p) this.send(ws, JSON.stringify({ t: 'room', you: p.id, token: p.token, ...v })); }
  }
  mission() { const m = this.room.mission; return new MissionState(m.seed, m.players, m); }
  send(ws, m) { try { ws.send(m); } catch { /* closing */ } }
  alarm() { return this.changed(); }
  async webSocketMessage(ws, m) {
    const id = ws.deserializeAttachment(), R = this.room, p = R && R.players.find((x) => x.id === id); if (!p) { ws.close(4002, 'gone'); return; }
    // more than 60 messages in a second is not the game
    const s = Math.floor(Date.now() / 1000), r = this.rate.get(id); if (r && r[0] === s) { if (++r[1] > 60) { ws.close(4003, 'rate'); return; } } else this.rate.set(id, [s, 1]);
    if (typeof m !== 'string') {
      if (R.state !== 'race' || !p.in || m.byteLength !== STATE_BYTES) return;
      new Uint8Array(m)[0] = id; for (const o of this.ctx.getWebSockets()) if (o !== ws) this.send(o, m);
      return;
    }
    if (m.length > 1000) return; let d; try { d = JSON.parse(m); } catch { return; } if (!d || typeof d !== 'object') return;
    if (d.t === 'ping') { this.send(ws, JSON.stringify({ t: 'pong', c: num(d.c, 1e15), s: Date.now() })); return; }
    if (d.t === 'hit') {
      if (R.state === 'race' && Number.isInteger(d.to)) for (const o of this.ctx.getWebSockets(String(d.to))) this.send(o, JSON.stringify({ t: 'hit', from: id, vx: num(d.vx, 20), vz: num(d.vz, 20), w: num(d.w, 5) }));
      return;
    }
    if (d.t === 'emo') { if (Number.isInteger(d.i) && d.i >= 0 && d.i < LIVE.emo.length) for (const o of this.ctx.getWebSockets()) this.send(o, JSON.stringify({ t: 'emo', from: id, i: d.i })); return; }
    if (d.t === 'me') { p.name = cleanName(d.name); p.style = cleanStyle(d.style); p.ups = cleanUps(d.ups); }
    else if (d.t === 'track' && id === R.host && R.state === 'lobby' && TRACKS.includes(d.id)) { R.track = d.id; if (d.cls !== undefined) R.cls = cleanClass(d.cls); }
    else if (d.t === 'mode' && id === R.host && R.state === 'lobby' && ['race', 'mission'].includes(d.mode)) R.mode = d.mode;
    else if (d.t === 'ready' && R.state === 'lobby') p.ready = !!d.on;
    else if ((d.t === 'take' || d.t === 'drop') && R.state === 'race' && R.mode === 'mission' && p.in && Number.isInteger(d.i) && Date.now() >= R.at - 500) { const m = this.mission(); if (!(d.t === 'take' ? m.take(d.i, id, Date.now()) : m.drop(d.i, id, Date.now()))) return; R.mission = m.save(); }
    else if (d.t === 'go' && id === R.host && R.state === 'lobby' && R.players.filter((x) => !x.off).length > 1) {
      R.state = 'race'; R.race++; R.at = Date.now() + LIVE.startDelay; R.end = 0; for (const x of R.players) { x.in = !x.off; x.time = null; x.missed = 0; }
      R.last = null; R.mission = null; if (R.mode === 'mission') { const m = new MissionState(crypto.getRandomValues(new Uint32Array(1))[0], R.players.filter((x) => x.in).length); R.secs = m.secs; R.mission = m.save(); }
    } else if (d.t === 'fin' && R.state === 'race' && R.mode !== 'mission' && p.in && p.time == null && Number.isFinite(d.time)) { p.missed = Math.round(Math.max(0, num(d.missed, 99))); p.time = Math.max((Date.now() - R.at) / 1000 - 3, Math.min(3600, d.time)); }
    else if (d.t === 'bye') { R.players = R.players.filter((x) => x !== p); await this.changed(); ws.close(1000, 'bye'); return; }
    else return;
    await this.changed();
  }
  async webSocketClose(ws) { try { ws.close(); } catch { /* closed */ } await this.lost(ws); }
  async webSocketError(ws) { await this.lost(ws); }
  async lost(ws) {
    const id = ws.deserializeAttachment(), p = this.room && this.room.players.find((x) => x.id === id);
    if (!p || p.off || this.ctx.getWebSockets(String(id)).some((o) => o !== ws && o.readyState === 1)) return;
    p.off = Date.now(); await this.changed();
  }
}
