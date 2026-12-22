// The address of the live races: /live/<code>?... is a WebSocket into the room with that code, everything else is a copy of the game (static files).
import { cleanCode } from '../src/game/liveCode.js';
export { Room } from './room.js';

// pages that may open a room: the public game, this worker's own copy, a developer's machine
const allowed = (origin, self) => { try { const u = new URL(origin); return u.origin === 'https://archigreen55-prog.github.io' || u.host === self || ['localhost', '127.0.0.1', 'game.local'].includes(u.hostname); } catch { return false; } };

export default {
  async fetch(req, env) {
    const url = new URL(req.url), m = /^\/live\/([^/]+)$/.exec(url.pathname);
    if (!m) return env.ASSETS.fetch(req);
    const code = cleanCode(m[1]);
    if (!code) return new Response('bad code', { status: 400 });
    if (req.headers.get('upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    if (!allowed(req.headers.get('origin'), url.host)) return new Response('origin', { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
  },
};
