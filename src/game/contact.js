// Contact between tuk-tuks in a race (0.22.0): two bodies on the plane (three circles each, like the walls' collisions in physics.js), an impulse with
// a spin, and the tipping: a hard knock from the side lifts the tuk-tuk on two wheels or lays it on its side; it is back on the wheels after a moment.
// Arcade numbers, not a simulator. No three.js here. A body: { x, z, h, vx, vz, w (rad/s, + = to the left) }.
import { TUNING } from '../vehicle/physics.js';

export const CONTACT = {
  bounce: 0.35,            // share of the closing speed given back
  inertia: 1.15,           // m² (per unit of mass): less = the knocks spin more
  maxSpin: 5,              // rad/s from one knock
  maxClosing: 16,          // m/s: a harder knock than this counts as this (a turbo at 250 km/h must not throw anybody over the houses)
  nitroRam: 1.4,           // × what the other one gets from a tuk-tuk on nitro (which itself takes 1 / this)
  // tipping: a knock of dv m/s sideways starts it at gain × dv rad/s; up to `crit` the weight pulls the tuk-tuk back, further it falls
  crit: 0.75, weight: 19, damp: 1.6, fall: 7, flat: 1.45,
  gain: 0.72, playerGain: 0.45,   // the player is a little sturdier than the bots
  catchTurn: 0.3,          // steering towards the side it falls to brings it back: rad/s² per m/s² of the turn
  downTime: 1.2, riseTime: 0.55, safeTime: 2,   // s on the side, s of getting up, s after it without tipping again
  slide: 8,                // m/s², a tuk-tuk on its side sliding on the asphalt
};
const R = TUNING.circleR, OFF = TUNING.circles;

// the deepest overlap of two bodies: { nx, nz (from b to a), depth, px, pz } or null
export function touching(a, b) {
  if (Math.hypot(a.x - b.x, a.z - b.z) > 6) return null;
  const ax = -Math.sin(a.h), az = -Math.cos(a.h), bx = -Math.sin(b.h), bz = -Math.cos(b.h); let best = null;
  for (const i of OFF) for (const j of OFF) {
    const dx = a.x + ax * i - b.x - bx * j, dz = a.z + az * i - b.z - bz * j, d = Math.hypot(dx, dz), depth = 2 * R - d;
    if (depth > 0 && (!best || depth > best.depth)) { const n = d > 1e-4 ? d : 1; best = { nx: d > 1e-4 ? dx / n : 1, nz: dz / n, depth, px: b.x + bx * j + dx / 2, pz: b.z + bz * j + dz / 2 }; }
  }
  return best;
}
// the knock at the contact c: what each body gets, { closing (m/s), a: { vx, vz, w }, b: { vx, vz, w } }, or null when they already part
export function knock(a, b, c, { aNitro = false, bNitro = false } = {}) {
  const K = CONTACT, rax = c.px - a.x, raz = c.pz - a.z, rbx = c.px - b.x, rbz = c.pz - b.z;
  const vn = (a.vx + a.w * raz - b.vx - b.w * rbz) * c.nx + (a.vz - a.w * rax - b.vz + b.w * rbx) * c.nz;
  if (vn >= 0) return null;
  const ca = raz * c.nx - rax * c.nz, cb = rbz * c.nx - rbx * c.nz, j = -(1 + K.bounce) * Math.max(-K.maxClosing, vn) / (2 + (ca * ca + cb * cb) / K.inertia);
  const ram = aNitro === bNitro ? 1 : aNitro ? 1 / K.nitroRam : K.nitroRam, spin = (v) => Math.max(-K.maxSpin, Math.min(K.maxSpin, v));
  return { closing: -vn, a: { vx: c.nx * j * ram, vz: c.nz * j * ram, w: spin(j * ram * ca / K.inertia) }, b: { vx: -c.nx * j / ram, vz: -c.nz * j / ram, w: spin(-j / ram * cb / K.inertia) } };
}

// the lean of one tuk-tuk: phi (rad, + = to the right)
export class Tip {
  constructor(gain = CONTACT.gain) { this.gain = gain; this.reset(); }
  reset() { this.phi = 0; this.w = 0; this.state = 'up'; this.t = 0; this.safe = 0; }
  get down() { return this.state !== 'up'; }
  // lat: the knock's m/s to the right of the tuk-tuk
  kick(lat) { if (this.state === 'up' && this.safe <= 0) this.w += lat * this.gain; }
  // turn: the acceleration of the turn, m/s² (+ = to the left), speed: m/s. Returns 'fell' | 'rose' | null
  update(dt, turn = 0, speed = 0) {
    const K = CONTACT; this.safe = Math.max(0, this.safe - dt);
    if (this.state === 'up') {
      if (this.phi === 0 && this.w === 0) return null;
      const s = Math.sign(this.phi), q = Math.abs(this.phi) / K.crit;
      let acc = q < 1 ? -K.weight * this.phi * (1 - q * q) - K.damp * this.w : K.fall * s;
      if (q > 0.12) acc += Math.max(-16, Math.min(16, turn)) * K.catchTurn;
      this.w += acc * dt; this.phi += this.w * dt;
      if (this.safe > 0 && Math.abs(this.phi) > 0.3) { this.phi = 0.3 * Math.sign(this.phi); this.w = 0; }
      if (Math.sign(this.phi) !== s && s && Math.abs(this.w) < 1.2) { this.phi = 0; this.w = 0; }   // the lifted wheel is back on the road
      else if (Math.sign(this.phi) !== s && s) this.w *= 0.45;
      if (Math.abs(this.phi) >= K.flat) { this.phi = K.flat * Math.sign(this.phi); this.w = 0; this.state = 'down'; this.t = 0; return 'fell'; }
    } else if (this.state === 'down') {
      this.t += dt; if (this.t > K.downTime && (speed < 1.5 || this.t > K.downTime + 0.8)) { this.state = 'rise'; this.t = 0; }
    } else {
      this.t += dt; const k = Math.min(1, this.t / K.riseTime), e = k * k * (3 - 2 * k); this.phi = K.flat * Math.sign(this.phi || 1) * Math.max(1e-6, 1 - e);
      if (k >= 1) { this.reset(); this.safe = K.safeTime; return 'rose'; }
    }
    return null;
  }
}
// where the model stands while it leans: the shift to the right and up (m) that keeps the lower wheel on the road
export function tipShift(phi) { const h = 0.66, s = Math.sign(phi); return [s * h * (1 - Math.cos(phi)), h * Math.abs(Math.sin(phi))]; }
