// Ghosts (0.21.0): a recorded race of a player or a bot: the position and the heading every STEP seconds. A friend's race travels as text inside a
// link (no server): about 1 KB for two minutes. No three.js here: tools/make-race-bots.mjs and the tests run it in Node.
// Binary, then base64url:
//   u8 version | u8 track | u8 class (version 2) | u8 name length, name (UTF-8) | 6 × u8 style (the vehicle in the high half of the rims) | u8 upgrades (2 bits each) | u16 time (0.1 s) | u16 n | i16 x0, z0 (0.1 m) | n × (i8 dx, i8 dz (QP m), i8 heading)
import { STYLE_KEYS, UPGRADES, cleanStyle, cleanUps, cleanName, cleanClass } from '../vehicle/style.js';

const BYTES = STYLE_KEYS.filter((k) => k !== 'car');   // the vehicle (0.27.1) shares the byte of the rims: the links keep their length and an older game shows a plain tuk-tuk
export const STEP = 0.5;        // s between samples
const QPS = [0.15, 0.22, 0.3];  // m per unit of a step by class (127 units of 0.3 = 38 m in 0.5 s = 274 km/h; more is carried over to the next samples)
const VERSION = 2, MAX_N = 1200;   // 10 minutes
export const TRACKS = ['race-explanada', 'race-luceros', 'race-barrio', 'race-puerto', 'race-estacion', 'race-castle'];   // the index travels in the links: only add at the end

export class Recorder {
  constructor() { this.pts = []; }
  // t: the race clock; call it every frame
  add(t, x, z, h) { while (this.pts.length * STEP <= t && this.pts.length < MAX_N) this.pts.push([x, z, h]); }
  end(x, z, h) { if (this.pts.length < MAX_N) this.pts.push([x, z, h]); }
}

const toB64 = (u8) => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// g: { track, cls, name, style, ups, time, pts: [[x, z, heading], ...] }
export function encodeGhost(g) {
  const name = new TextEncoder().encode(cleanName(g.name)), track = TRACKS.indexOf(g.track), n = Math.min(MAX_N, g.pts.length), cls = cleanClass(g.cls), QP = QPS[cls];
  if (track < 0 || n < 2) throw new Error('ghost: nothing to encode');
  const buf = new Uint8Array(4 + name.length + BYTES.length + 1 + 8 + n * 3), dv = new DataView(buf.buffer);
  let o = 0; buf[o++] = VERSION; buf[o++] = track; buf[o++] = cls; buf[o++] = name.length; buf.set(name, o); o += name.length;
  const style = cleanStyle(g.style), ups = cleanUps(g.ups);
  for (const k of BYTES) buf[o++] = k === 'rims' ? style.rims | style.car << 4 : style[k];
  buf[o++] = UPGRADES.reduce((v, k, i) => v | ups[k] << (i * 2), 0);
  dv.setUint16(o, Math.min(65535, Math.round(g.time * 10))); o += 2; dv.setUint16(o, n); o += 2;
  let x = Math.round(g.pts[0][0] * 10) / 10, z = Math.round(g.pts[0][1] * 10) / 10;
  dv.setInt16(o, Math.round(x * 10)); o += 2; dv.setInt16(o, Math.round(z * 10)); o += 2;
  for (let i = 0; i < n; i++) {
    const p = g.pts[i], q = (v) => Math.max(-127, Math.min(127, Math.round(v / QP)));
    const dx = q(p[0] - x), dz = q(p[1] - z); x += dx * QP; z += dz * QP;   // against the DECODED position: no error adds up
    dv.setInt8(o++, dx); dv.setInt8(o++, dz);
    dv.setInt8(o++, Math.round(Math.atan2(Math.sin(p[2]), Math.cos(p[2])) / Math.PI * 127));
  }
  return toB64(buf);
}
// text from a link (anybody may have written it): a checked ghost or null
export function decodeGhost(text) {
  try {
    if (typeof text !== 'string' || text.length > 6000 || !/^[\w-]+$/.test(text)) return null;
    const buf = fromB64(text), dv = new DataView(buf.buffer); let o = 0;
    const v = buf[o++]; if (v !== 1 && v !== VERSION) return null;   // 1: the links of 0.21-0.24, the first class
    const track = TRACKS[buf[o++]], cls = v === 1 ? 0 : buf[o++]; if (!QPS[cls]) return null; const QP = QPS[cls], ln = buf[o++]; if (!track || ln > 48) return null;
    const name = cleanName(new TextDecoder().decode(buf.subarray(o, o + ln))); o += ln;
    const style = {}; for (const k of BYTES) style[k] = buf[o++]; style.car = style.rims >> 4; style.rims &= 15;
    const u = buf[o++], ups = {}; UPGRADES.forEach((k, i) => { ups[k] = u >> (i * 2) & 3; });
    const time = dv.getUint16(o) / 10; o += 2; const n = dv.getUint16(o); o += 2;
    let x = dv.getInt16(o) / 10; o += 2; let z = dv.getInt16(o) / 10; o += 2;
    if (n < 2 || n > MAX_N || buf.length !== o + n * 3 || time < 5) return null;
    const pts = [];
    for (let i = 0; i < n; i++) { x += dv.getInt8(o++) * QP; z += dv.getInt8(o++) * QP; pts.push([x, z, dv.getInt8(o++) / 127 * Math.PI]); }
    return { v, track, cls, name, style: cleanStyle(style), ups: cleanUps(ups), time, pts };
  } catch { return null; }
}
// the code inside whatever the player pasted: a whole message with a link, the link or the bare code
export function ghostFromText(text) {
  const s = String(text || ''), m = /[#&]r=([\w-]+)/.exec(s) || /([\w-]{100,})/.exec(s);
  return m ? decodeGhost(m[1]) : null;
}

// where the ghost is at time t: { x, z, h, v (m/s), done }; Catmull-Rom between the samples
export function ghostAt(pts, time) {
  const last = pts.length - 1, f = Math.max(0, Math.min(last, time / STEP)), i = Math.min(last - 1, Math.floor(f)), k = f - i;
  const p1 = pts[i], p2 = pts[i + 1], p0 = pts[Math.max(0, i - 1)], p3 = pts[Math.min(last, i + 2)];
  const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
  const dh = Math.atan2(Math.sin(p2[2] - p1[2]), Math.cos(p2[2] - p1[2]));
  return { x: cr(p0[0], p1[0], p2[0], p3[0]), z: cr(p0[1], p1[1], p2[1], p3[1]), h: p1[2] + dh * k, v: f >= last ? 0 : Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / STEP, done: f >= last };
}
