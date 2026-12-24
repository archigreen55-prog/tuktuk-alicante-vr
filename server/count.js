// What the game (src/count.js, 0.68.0) and the landing page (tools/landing/page.js, 0.89.0) count: sums per day, one object for everybody. How many times a card was scanned
// (/q/<card>), the landing page opened, the menu of the game reached, a ride begun and finished, the ticket of the real tour begun, WhatsApp opened, by the card the guest came
// from or the landing page; and how smoothly the game ran on phones and on computers. Nothing about a visitor is kept, not even for a moment: no address, no key, no time but the day.
//   POST /count   { e: 'page' | 'open' | 'play' | 'end' | 'ask' | 'book', from } | { e: 'pace', d: 'phone' | 'pc', v: version, a: mean, m: the slowest 10 s }   -> 204
//   GET  /count   with the header x-key: the sums, for stats.html. The repository is public, so only the SHA-256 of the key stands here
import { DurableObject } from 'cloudflare:workers';
import { isSource } from './links.js';

export const KEY = '5df6fda1c5770a74b2abc77d7ee51299154a134a457fc86c15b7d5d3787a51ae';
const EVENTS = ['page', 'open', 'play', 'end', 'ask', 'book'], LIMIT = 600;   // LIMIT: records a minute for everybody together, more is somebody playing with the address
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
  }
  add(q) {
    const now = Math.floor(Date.now() / 60000); if (now !== this.minute) { this.minute = now; this.used = 0; } if (++this.used > LIMIT) return false;
    if (q.e === 'pace') this.sql.exec('INSERT INTO pace VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', today(), q.v, q.d, q.a, q.m);
    else this.sql.exec('INSERT INTO visit VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', today(), q.e, q.from);
    return true;
  }
  sums() { return { today: today(), visit: this.sql.exec('SELECT day, e, src, n FROM visit ORDER BY day').toArray(), pace: this.sql.exec('SELECT day, v, d, a, m, n FROM pace ORDER BY day').toArray() }; }
}
