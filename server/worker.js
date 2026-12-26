// The address of the live races and the championship table: /live/<code>?... is a WebSocket into the room with that code, /board the common table,
// /town/<number> is a WebSocket into the common town, /q/<card> the printed cards, /count the sums of the visits, /now and /here the players of this minute (count.js);
// everything else is a copy of the game (static files).
import { cleanCode } from '../src/game/liveCode.js';
import { TOWN } from '../src/game/townRules.js';
import { SITE } from '../src/config.js';
import { follow } from './links.js';
import { read, isOwner } from './count.js';
export { Room } from './room.js';
export { Board } from './board.js';
export { Town } from './town.js';
export { Count } from './count.js';

// pages that may use it: the public game on both its addresses, this worker's own copy, a developer's machine
const GAME = ['https://archigreen55-prog.github.io', SITE || 'https://alicantuk.pages.dev'];   // SITE is still empty while the owner makes the new address: the town and the races work there from its first minute
const allowed = (origin, self) => { try { const u = new URL(origin); return GAME.includes(u.origin) || u.host === self || ['localhost', '127.0.0.1', 'game.local'].includes(u.hostname); } catch { return false; } };

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), origin = req.headers.get('origin'), room = /^\/live\/([^/]+)$/.exec(url.pathname), board = /^\/board(\/ghost)?$/.test(url.pathname), town = /^\/town\/(\d)$/.exec(url.pathname);
    const card = /^\/q\/([^/]*)\/?$/.exec(url.pathname), sums = () => env.COUNT.get(env.COUNT.idFromName('alicante'));
    if (card) {   // a card was scanned: a person opens it (not the preview of a messenger), then on to the game. 302 and no-store: the next scan asks again, so the card can be led elsewhere
      const [from, to] = follow(card[1]); if (req.method === 'GET' && [null, 'navigate'].includes(req.headers.get('sec-fetch-mode')) && !/bot|crawl|spider|preview|whatsapp|telegram|facebook/i.test(req.headers.get('user-agent') || '')) ctx.waitUntil(sums().add({ e: 'scan', from }));
      return new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } });
    }
    if (url.pathname === '/count') {
      if (req.method === 'GET') return (await isOwner(req.headers.get('x-key'))) ? Response.json(await sums().sums(), { headers: { 'cache-control': 'no-store' } }) : new Response('key', { status: 403 });
      if (req.method !== 'POST') return new Response(null, { status: 405 }); if (!allowed(origin, url.host)) return new Response('origin', { status: 403 });
      const text = await req.text(), row = text.length < 300 ? read(text) : null; if (row) await sums().add(row); return new Response(null, { status: row ? 204 : 400 });
    }
    if (url.pathname === '/now') {   // for everybody: the landing page asks, a copy of the game that is not counted asks
      if (req.method !== 'GET') return new Response(null, { status: 405 });
      return Response.json(await sums().open(), { headers: { 'cache-control': 'public, max-age=30', 'access-control-allow-origin': '*' } });
    }
    if (url.pathname === '/here') {
      if (req.headers.get('upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      return allowed(origin, url.host) ? sums().fetch(req) : new Response('origin', { status: 403 });
    }
    if (!room && !board && !town) return env.ASSETS.fetch(req);
    if (!allowed(origin, url.host) && !(board && req.method === 'GET' && !origin)) return new Response('origin', { status: 403 });   // a same-page GET names no origin
    if (board) {
      const cors = origin ? { 'access-control-allow-origin': origin, vary: 'origin' } : {};
      if (req.method === 'OPTIONS') return new Response(null, { headers: { ...cors, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
      const r = await env.BOARD.get(env.BOARD.idFromName('alicante')).fetch(req), h = new Headers(r.headers); for (const [k, v] of Object.entries(cors)) h.set(k, v);
      return new Response(r.body, { status: r.status, headers: h });
    }
    if (town) {
      if (+town[1] < 1 || +town[1] > TOWN.count) return new Response('no such town', { status: 404 });
      if (req.headers.get('upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      return env.TOWNS.get(env.TOWNS.idFromName(`alicante-${town[1]}`)).fetch(req);
    }
    const code = cleanCode(room[1]);
    if (!code) return new Response('bad code', { status: 400 });
    if (req.headers.get('upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
  },
};
