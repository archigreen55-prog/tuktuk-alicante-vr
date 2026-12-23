// One copy of the common town (rules: src/game/townRules.js): who is in it, the common mission, the states passed on. It keeps nothing about anybody:
// the players live in their sockets, only the mission is stored, and an empty town is wiped.
// Client -> town: { t: 'me', nick, style, ups } | { t: 'take' | 'drop', i } | { t: 'hail', i } | { t: 'say', i } | { t: 'ping', c } | { t: 'bye' } | the bytes of packState().
// Town -> client: { t: 'room', you, token, ...view } | { t: 'pong', c, s } | { t: 'emo', from, i } | { t: 'fare', i } | { t: 'no', why } | the states with the sender's number.
import { DurableObject } from 'cloudflare:workers';
import { STATE_BYTES, unpackState } from '../src/game/liveCode.js';
import { TOWN, TownCore, cleanNick } from '../src/game/townRules.js';
import { cleanStyle, cleanUps } from '../src/vehicle/style.js';

export class Town extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.rate = new Map();
    ctx.blockConcurrencyWhile(async () => { this.core = new TownCore((await ctx.storage.get('round')) || null, await ctx.storage.get('fares')); for (const ws of ctx.getWebSockets()) { const a = ws.deserializeAttachment(); if (a && !this.core.players.some((p) => p.id === a.id)) this.core.players.push({ ...a, off: 0, moved: Date.now(), said: 0 }); } });
  }
  async fetch(req) {
    const C = this.core, token = new URL(req.url).searchParams.get('token') || '', pair = new WebSocketPair(), ws = pair[1], now = Date.now(); let p = token ? C.players.find((x) => x.token === token) : null;
    if (!p) { C.step(now); if (C.players.length >= TOWN.players) { ws.accept(); ws.send(JSON.stringify({ t: 'no', why: 'full' })); ws.close(4000, 'full'); return new Response(null, { status: 101, webSocket: pair[0] }); } p = C.add({ token: crypto.randomUUID() }, now); }
    for (const old of this.ctx.getWebSockets(String(p.id))) { try { old.close(4001, 'replaced'); } catch { /* gone */ } }
    p.off = 0; p.moved = now; this.ctx.acceptWebSocket(ws, [String(p.id)]); this.keep(ws, p); await this.changed(); return new Response(null, { status: 101, webSocket: pair[0] });
  }
  keep(ws, { id, token, nick, style, ups, known }) { ws.serializeAttachment({ id, token, nick, style, ups, known }); }
  player(ws) { const a = ws.deserializeAttachment(); return a && this.core.players.find((p) => p.id === a.id); }
  async changed() {
    const C = this.core, now = Date.now(); C.step(now);
    if (!C.players.length) { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); return; }
    await this.ctx.storage.put({ round: C.round, fares: C.fares }); await this.ctx.storage.setAlarm(Math.max(now + 100, C.next + 30));
    const v = C.view(now); for (const ws of this.ctx.getWebSockets()) { const p = this.player(ws); if (p) this.send(ws, JSON.stringify({ t: 'room', you: p.id, token: p.token, ...v })); }
  }
  send(ws, m) { try { ws.send(m); } catch { /* closing */ } }
  alarm() { return this.changed(); }
  async webSocketMessage(ws, m) {
    const p = this.player(ws), C = this.core, now = Date.now(); if (!p) { ws.close(4002, 'gone'); return; }
    const s = Math.floor(now / 1000), r = this.rate.get(p.id); if (r && r[0] === s) { if (++r[1] > 40) { ws.close(4003, 'rate'); return; } } else this.rate.set(p.id, [s, 1]);
    if (typeof m !== 'string') {
      if (m.byteLength !== STATE_BYTES || !p.known) return; const q = unpackState(m); if (!q) return;
      if (!p.at || Math.hypot(q.x - p.at[0], q.z - p.at[1]) > 2) { p.at = [q.x, q.z]; p.moved = now; }
      new Uint8Array(m)[0] = p.id; for (const o of this.ctx.getWebSockets()) if (o !== ws) this.send(o, m); return;
    }
    if (m.length > 600) return; let d; try { d = JSON.parse(m); } catch { return; } if (!d || typeof d !== 'object') return;
    if (d.t === 'ping') { if (now - p.moved > TOWN.idle) { C.remove(p.id); await this.changed(); ws.close(4004, 'idle'); return; } this.send(ws, JSON.stringify({ t: 'pong', c: Number.isFinite(d.c) ? d.c : 0, s: now })); return; }
    if (d.t === 'say') { if (TOWN.say[d.i] && now - p.said > TOWN.sayGap) { p.said = now; for (const o of this.ctx.getWebSockets()) this.send(o, JSON.stringify({ t: 'emo', from: p.id, i: d.i })); } return; }
    if (d.t === 'me') { if (p.known && now - (p.dressed || 0) < 1000) return; p.dressed = now; Object.assign(p, { nick: cleanNick(d.nick), style: cleanStyle(d.style), ups: cleanUps(d.ups), known: true }); this.keep(ws, p); }
    else if (d.t === 'take' || d.t === 'drop') { if (!C.act(d.t, d.i, p.id, now)) return; }
    else if (d.t === 'hail') { if (!C.hail(d.i, now)) return; this.send(ws, JSON.stringify({ t: 'fare', i: d.i })); }
    else if (d.t === 'bye') { C.remove(p.id); await this.changed(); ws.close(1000, 'bye'); return; }
    else return;
    await this.changed();
  }
  async webSocketClose(ws) { try { ws.close(); } catch { /* closed */ } await this.lost(ws); }
  async webSocketError(ws) { await this.lost(ws); }
  async lost(ws) { const p = this.player(ws); if (!p || p.off || this.ctx.getWebSockets(String(p.id)).some((o) => o !== ws && o.readyState === 1)) return; p.off = Date.now(); await this.changed(); }
}
