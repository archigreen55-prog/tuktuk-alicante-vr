// The address of the live races and the championship table: /live/<code>?... is a WebSocket into the room with that code, /board the common table,
// /town/<number> is a WebSocket into the common town, everything else is a copy of the game (static files).
import { cleanCode } from '../src/game/liveCode.js';
import { TOWN } from '../src/game/townRules.js';
export { Room } from './room.js';
export { Board } from './board.js';
export { Town } from './town.js';

// pages that may use it: the public game, this worker's own copy, a developer's machine
const allowed = (origin, self) => { try { const u = new URL(origin); return u.origin === 'https://archigreen55-prog.github.io' || u.host === self || ['localhost', '127.0.0.1', 'game.local'].includes(u.hostname); } catch { return false; } };

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('origin'), room = /^\/live\/([^/]+)$/.exec(url.pathname), board = /^\/board(\/ghost)?$/.test(url.pathname), town = /^\/town\/(\d)$/.exec(url.pathname);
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
