// The common table of the championship: one object for everybody. A player is a random key kept on the phone (never shown to others) with a nickname;
// a time comes with its recording, and the recording has to be a possible drive over the gates of the track.
//   GET  /board            -> { all: [{ id, name, style, total }], tracks: { <track>: [{ id, name, style, time }] } }, 20 rows each
//   GET  /board/ghost?track=&id=  -> { code } the recording of a row, to race against
//   POST /board            { key, name, code } -> { ok, why? } | { key, forget: true } deletes everything of this player
import { DurableObject } from 'cloudflare:workers';
import { decodeGhost, STEP, TRACKS } from '../src/game/ghost.js';
import { points } from '../src/game/champ.js';
import TRACK from './tracks.json';

const TOP = 20;
// why a recording cannot be a real race, or null
export function impossible(g) {
  const T = g && TRACK[g.track]; if (!T) return 'track';
  const drive = (g.pts.length - 1) * STEP, penalty = g.time - drive;
  if (penalty < -1.5 || g.time < T.ref.pro * 0.7) return 'time';
  let jumps = 0;   // a tuk-tuk put back on the road jumps: a few of those are fine
  for (let i = 1; i < g.pts.length; i++) if (Math.hypot(g.pts[i][0] - g.pts[i - 1][0], g.pts[i][1] - g.pts[i - 1][1]) / STEP > 45 && ++jumps > 12) return 'speed';
  let from = 0, missed = 0;
  for (const [x, z] of T.gates) { let hit = -1; for (let i = from; i < g.pts.length; i++) if (Math.hypot(g.pts[i][0] - x, g.pts[i][1] - z) < 24) { hit = i; break; } if (hit < 0) missed++; else from = hit; }
  const end = T.gates[T.gates.length - 1], last = g.pts[g.pts.length - 1];
  if (Math.hypot(last[0] - end[0], last[1] - end[1]) > 40 || missed * 10 > penalty + 1.5) return 'gates';
  return null;
}

export class Board extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS player (id INTEGER PRIMARY KEY, key TEXT UNIQUE, name TEXT, style TEXT); CREATE TABLE IF NOT EXISTS best (player INTEGER, track TEXT, time REAL, code TEXT, PRIMARY KEY (player, track)); CREATE INDEX IF NOT EXISTS by_time ON best (track, time);');
  }
  table() {
    if (this.cache) return this.cache;
    const tracks = {}, sum = new Map(), who = new Map(this.sql.exec('SELECT id, name, style FROM player').toArray().map((p) => [p.id, { id: p.id, name: p.name, style: JSON.parse(p.style) }]));
    for (const id of TRACKS) {
      const rows = this.sql.exec('SELECT player, time FROM best WHERE track = ? ORDER BY time', id).toArray();
      tracks[id] = rows.slice(0, TOP).map((r) => ({ ...who.get(r.player), time: r.time })); for (const r of rows) sum.set(r.player, (sum.get(r.player) || 0) + points(r.time, TRACK[id].ref));
    }
    return (this.cache = { all: [...sum].sort((a, b) => b[1] - a[1]).slice(0, TOP).map(([id, total]) => ({ ...who.get(id), total })), tracks });
  }
  async fetch(req) {
    const url = new URL(req.url), json = (o, status = 200) => Response.json(o, { status });
    if (req.method === 'GET') {
      if (url.pathname !== '/board/ghost') return json(this.table());
      const r = this.sql.exec('SELECT code FROM best WHERE track = ? AND player = ?', url.searchParams.get('track') || '', +url.searchParams.get('id') || 0).toArray()[0]; return r ? json({ code: r.code }) : json({}, 404);
    }
    if (req.method !== 'POST') return json({ ok: false }, 405);
    const text = await req.text(); if (text.length > 8000) return json({ ok: false, why: 'size' }, 413);
    let d; try { d = JSON.parse(text); } catch { d = null; } if (!d || typeof d.key !== 'string' || !/^[\w-]{20,64}$/.test(d.key)) return json({ ok: false, why: 'key' }, 400);
    let p = this.sql.exec('SELECT id FROM player WHERE key = ?', d.key).toArray()[0];
    if (d.forget) { if (p) { this.sql.exec('DELETE FROM best WHERE player = ?', p.id); this.sql.exec('DELETE FROM player WHERE id = ?', p.id); this.cache = null; } return json({ ok: true }); }
    const g = decodeGhost(d.code), why = g ? impossible(g) : 'code'; if (why) return json({ ok: false, why }, 422); if (!g.name) return json({ ok: false, why: 'name' }, 422);
    if (!p) { this.sql.exec('INSERT INTO player (key, name, style) VALUES (?, ?, ?)', d.key, g.name, JSON.stringify(g.style)); p = this.sql.exec('SELECT id FROM player WHERE key = ?', d.key).one(); } else this.sql.exec('UPDATE player SET name = ?, style = ? WHERE id = ?', g.name, JSON.stringify(g.style), p.id);
    this.sql.exec('INSERT INTO best (player, track, time, code) VALUES (?, ?, ?, ?) ON CONFLICT (player, track) DO UPDATE SET time = excluded.time, code = excluded.code WHERE excluded.time < time', p.id, g.track, g.time, d.code);
    this.cache = null; return json({ ok: true, id: p.id });
  }
}
