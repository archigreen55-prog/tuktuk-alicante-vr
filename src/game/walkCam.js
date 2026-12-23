// The camera behind the man on foot (0.26.0): it circles him as the player drags, comes back behind him by itself while he walks, is pulled in by walls and backs off in flight.
// On stairs and steep streets it goes with the slope (0.68.0): lower behind him when he climbs, so that it stays under the balconies, higher when he goes down; in a narrow passage it stands exactly behind him, and it does not look through a parapet.
export const WCAM = { dist: [3.9, 6.6], boost: 2.2, look: 1.45, side: 0.35, pitch: [-0.75, 1.25], rest: { walk: 0.2, fly: 0.3, room: 0.05 }, up: 0.17, idle: 1.4, slope: [0.6, 0.9], narrow: 0.95 };   // up: inside a building (`room`) the eye looks higher, at the altars and not at the floor; slope: how much of the slope it takes, down and up
const ease = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-dt * k)), diff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// the slope of the ground he stands on, along the view: more than 0 when it falls behind him; nothing on a roof or a terrace
const slope = (w, world, fx, fz) => { const g = world.groundY(w.x, w.z); if (w.y - g > 0.7) return 0; const d = Math.atan((g - world.groundY(w.x - fx * 3, w.z - fz * 3)) / 3); return clamp(d * WCAM.slope[d > 0 ? 1 : 0], -0.4, 0.5); };
export class WalkCam {
  reset(heading) { this.yaw = heading; this.pitch = this.room ? WCAM.rest.room : WCAM.rest.walk; this.up = this.room ? WCAM.up : 0; this.d = 2.2; this.want = WCAM.dist[0]; this.idle = 9; this.y = null; this.fov = 0; this.tilt = null; this.side = WCAM.side; }
  jump() { this.d = this.want = 4.6; this.pitch = 0.42; this.idle = 0; }   // he rolls: from farther off and higher up
  drag(dx, dy, k = 0.0052) { this.yaw -= dx * k; this.pitch = clamp(this.pitch + dy * k * 0.8, ...WCAM.pitch); this.idle = 0; }   // the finger down: the view from higher up
  // -> { px, py, pz, lx, ly, lz, fov }
  update(dt, w, world) {
    const fly = w.mode === 'fly', q = Math.min(1, w.speed / 30); this.idle += dt;
    if (this.idle > WCAM.idle && w.speed > 0.8) { const a = diff(this.yaw, w.heading); this.yaw += Math.sin(a) * Math.min(1, w.speed / 5) * 1.5 * dt; this.pitch = ease(this.pitch, fly ? WCAM.rest.fly : this.room ? WCAM.rest.room : WCAM.rest.walk, 0.7, dt); }   // walking towards the camera does not turn it
    this.want = ease(this.want, w.tumble > 0 ? 5.4 : fly ? WCAM.dist[1] + WCAM.boost * q : WCAM.dist[0], 2.5, dt); this.fov = ease(this.fov, fly ? 12 * q : 0, 3, dt);
    this.y = this.y === null || Math.abs(w.y - this.y) > 6 ? w.y : ease(this.y, w.y, fly ? 14 : 10, dt);
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = -fz, rz = fx, hx = w.x, hz = w.z, hy = this.y + WCAM.look, tilt = fly || this.room || w.tumble > 0 ? 0 : slope(w, world, fx, fz);
    this.tilt = this.tilt === null ? tilt : ease(this.tilt, tilt, 2.5, dt); this.side = ease(this.side, fly || [1, -1].some((q) => world.solid(hx + rx * q * WCAM.narrow, hz + rz * q * WCAM.narrow, hy)) ? 0 : WCAM.side, 4, dt);
    const pitch = this.pitch - this.tilt, cp = Math.cos(pitch), sp = Math.sin(pitch), s = this.side;
    let free = this.want; for (let d = 0.3; d <= this.want + 0.3; d += 0.15) if (world.solid(hx + rx * s * Math.min(1, d) - fx * cp * d, hz + rz * s * Math.min(1, d) - fz * cp * d, hy + sp * d - 0.15)) { free = Math.max(0.35, d - 0.4); break; }
    const far = this.want + 0.3, t = world.sight(hx, hz, hy, hx + rx * s - fx * cp * far, hz + rz * s - fz * cp * far, hy + sp * far); if (t < 1) free = Math.min(free, Math.max(0.35, t * far - 0.4));
    this.d = free < this.d ? free : ease(this.d, free, 5, dt); const d = this.d, k = s * Math.min(1, d), a = pitch - (this.up || 0), l = d + 4;   // a: where the eye looks
    return { px: hx + rx * k - fx * cp * d, py: hy + sp * d, pz: hz + rz * k - fz * cp * d, lx: hx + rx * k - fx * cp * d + fx * l * Math.cos(a), ly: hy + sp * d - Math.sin(a) * l, lz: hz + rz * k - fz * cp * d + fz * l * Math.cos(a), fov: this.fov, close: d < 0.9 };
  }
}
