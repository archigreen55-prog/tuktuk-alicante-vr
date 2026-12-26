// What the game (src/count.js, 0.68.0) and the landing page (tools/landing/page.js, 0.89.0) count: sums per day, one object for everybody. How many times a card was scanned
// (/q/<card>), the landing page opened, the menu of the game reached, a ride begun and finished, the ticket of the real tour begun, WhatsApp opened, by the card the guest came
// from or the landing page; and how smoothly the game ran on phones and on computers. Nothing about a visitor is kept, not even for a moment: no address, no key, no time but the day.
//   POST /count   { e: 'page' | 'open' | 'play' | 'end' | 'ask' | 'book', from } | { e: 'pace', d: 'phone' | 'pc', v: version, a: mean, m: the slowest 10 s }   -> 204
//   GET  /count   with the header x-key: the sums, for stats.html. The repository is public, so only the SHA-256 of the key stands here
// Since 0.101.0 two of the numbers are for everybody (src/crowd.js, tools/landing/page.js): who is playing now and how many rides have been begun so far.
//   GET  /now     -> { now, played }; now is 0 while there are fewer than FEW players, played is 0 until it reaches MANY
//   /here         a WebSocket that a game holds while somebody plays it: it sends 'p' every minute (answered without waking the object) and gets { now, played }
//                 when the number of players changes. Nothing comes with it but the connection itself, and nothing of it is kept
import { DurableObject } from 'cloudflare:workers';
import { isSource } from './links.js';

export const KEY = '5df6fda1c5770a74b2abc77d7ee51299154a134a457fc86c15b7d5d3787a51ae';
const EVENTS = ['page', 'open', 'play', 'end', 'ask', 'book'], LIMIT = 600;   // LIMIT: records a minute for everybody together, more is somebody playing with the address
export const FEW = 3, MANY = 100;   // small numbers are not told to the public: "1 is playing now" would be the guest himself, a few dozen rides look like nobody comes
const SILENT = 150e3, FULL = 1000;   // a connection that has not said 'p' this long is gone; more than FULL at once is somebody playing with the address
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());   // 2026-12-23
const five = (v) => Math.max(0, Math.min(240, Math.round(v / 5) * 5));

// what a page sent, checked: the row to add, or null
export function read(text) {
  let o; try { o = JSON.parse(text); } catch { return null; } if (!o || typeof o !== 'object') return null;
  if (EVENTS.includes(o.e)) return { e: o.e, from: !o.from ? '' : isSource(o.from) ? o.from : 'other' };
  if (o.e === 'pace' && ['phone', 'pc'].includes(o.d) && /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(o.v) && o.a > 0 && o.m > 0) return { e: 'pace', d: o.d, v: o.v, a: five(o.a), m: five(o.m) };
  return null;
}
export async function isOwner(key) {
  if (!key) return false; const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('') === KEY;
}

export class Count extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.minute = 0; this.used = 0;
    this.sql.exec('CREATE TABLE IF NOT EXISTS visit (day TEXT, e TEXT, src TEXT, n INTEGER, PRIMARY KEY (day, e, src)); CREATE TABLE IF NOT EXISTS pace (day TEXT, v TEXT, d TEXT, a INTEGER, m INTEGER, n INTEGER, PRIMARY KEY (day, v, d, a, m));');
    // the rides of all time in one row: everybody asks for them, and summing the days every time would use up the free reads of the database as it grows
    this.sql.exec('CREATE TABLE IF NOT EXISTS total (e TEXT PRIMARY KEY, n INTEGER)');
    if (!this.sql.exec("SELECT n FROM total WHERE e = 'play'").toArray().length) this.sql.exec("INSERT INTO total SELECT 'play', COALESCE(SUM(n), 0) FROM visit WHERE e = 'play'");   // once: the days counted before this row was
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'p'));
  }
  // who holds a connection and has been heard of lately; a phone that lost the network does not say goodbye
  players() {
    const since = Date.now() - SILENT;
    return this.ctx.getWebSockets().filter((ws) => {
      if (ws.readyState !== 1) return false; const heard = this.ctx.getWebSocketAutoResponseTimestamp(ws);
      if (Math.max(ws.deserializeAttachment() || 0, heard ? heard.getTime() : 0) > since) return true;
      try { ws.close(4000, 'silent'); } catch { /* gone */ } return false;
    });
  }
  played() { return this.sql.exec("SELECT n FROM total WHERE e = 'play'").one().n; }
  open(n = this.players().length) { const all = this.played(); return { now: n >= FEW ? n : 0, played: all >= MANY ? all : 0 }; }   // the owner sees both from the first one, in stats.html
  tell() {
    const list = this.players(), text = JSON.stringify(this.open(list.length));
    for (const ws of list) try { ws.send(text); } catch { /* closing */ }
  }
  async fetch() {
    if (this.ctx.getWebSockets().length >= FULL) return new Response('full', { status: 503 });
    const [theirs, ours] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(ours); ours.serializeAttachment(Date.now()); this.tell();
    return new Response(null, { status: 101, webSocket: theirs });
  }
  webSocketMessage(ws) { try { ws.close(4001, 'only p'); } catch { /* gone */ } this.tell(); }
  webSocketClose(ws) { try { ws.close(); } catch { /* closed */ } this.tell(); }
  webSocketError() { this.tell(); }
  add(q) {
    const now = Math.floor(Date.now() / 60000); if (now !== this.minute) { this.minute = now; this.used = 0; } if (++this.used > LIMIT) return false;
    if (q.e === 'pace') this.sql.exec('INSERT INTO pace VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', today(), q.v, q.d, q.a, q.m);
    else this.sql.exec('INSERT INTO visit VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', today(), q.e, q.from);
    if (q.e === 'play') this.sql.exec("UPDATE total SET n = n + 1 WHERE e = 'play'");
    return true;
  }
  sums() { return { today: today(), here: this.players().length, visit: this.sql.exec('SELECT day, e, src, n FROM visit ORDER BY day').toArray(), pace: this.sql.exec('SELECT day, v, d, a, m, n FROM pace ORDER BY day').toArray() }; }
}
