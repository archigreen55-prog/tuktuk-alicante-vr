// What the game and the live-race server (server/room.js) both know: the room code, the state of a tuk-tuk as bytes, the limits. No DOM, no three.js.
export const LIVE = {
  players: 4,
  hz: 12,                 // state messages a second from one player
  startDelay: 5000,       // ms between "start" and the green light (everybody builds the race meanwhile)
  graceLobby: 120000, graceRace: 20000,   // ms a player who lost the connection keeps the place (sharing the code sends the browser to the background)
  endWait: 60000,         // ms the others have after the first one finished
  raceMax: 12 * 60000,
  emo: ['👋', '😂', '🔥', '🛺', '👍'],   // what players can wave at each other in the room
};
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // no 0/O, 1/I/L
export const CODE_LEN = 4;
export const makeCode = () => Array.from(crypto.getRandomValues(new Uint32Array(CODE_LEN)), (v) => ABC[v % ABC.length]).join('');
// a typed or pasted code, a whole message with the invite link, or null
export function cleanCode(text) {
  const s = String(text || ''), m = /[#&]k=([a-z0-9]+)/i.exec(s), c = (m ? m[1] : s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  return c.length === CODE_LEN && [...c].every((x) => ABC.includes(x)) ? c : null;
}

// a state: { x, z, h, vx, vz, w, phi, s, nitro, down, done, foot, fly }; the server puts the sender's number into byte 0
export const STATE_BYTES = 22;
const i16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v) || 0));
export function packState(st, id = 0) {
  const b = new ArrayBuffer(STATE_BYTES), d = new DataView(b);
  d.setUint8(0, id); d.setUint8(1, (st.nitro ? 1 : 0) | (st.down ? 2 : 0) | (st.done ? 4 : 0) | (st.foot ? 8 : 0) | (st.fly ? 16 : 0));
  d.setFloat32(2, st.x); d.setFloat32(6, st.z); d.setInt16(10, i16(Math.atan2(Math.sin(st.h), Math.cos(st.h)) * 10000));
  d.setInt16(12, i16(st.vx * 100)); d.setInt16(14, i16(st.vz * 100)); d.setInt16(16, i16(st.w * 1000)); d.setInt16(18, i16(st.phi * 10000)); d.setUint16(20, Math.max(0, Math.min(65535, Math.round(st.s * 10) || 0)));
  return b;
}
export function unpackState(b) {
  if (b.byteLength !== STATE_BYTES) return null;
  const d = new DataView(b), f = d.getUint8(1), x = d.getFloat32(2), z = d.getFloat32(6);
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
  return { id: d.getUint8(0), nitro: !!(f & 1), down: !!(f & 2), done: !!(f & 4), foot: !!(f & 8), fly: !!(f & 16), x, z, h: d.getInt16(10) / 10000, vx: d.getInt16(12) / 100, vz: d.getInt16(14) / 100, w: d.getInt16(16) / 1000, phi: d.getInt16(18) / 10000, s: d.getUint16(20) / 10 };
}
