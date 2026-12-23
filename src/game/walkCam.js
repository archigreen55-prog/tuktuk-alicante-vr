// The camera behind the man on foot (0.26.0): it circles him as the player drags, comes back behind him by itself while he walks, is pulled in by walls and backs off in flight.
export const WCAM = { dist: [3.9, 6.6], boost: 2.2, look: 1.45, side: 0.35, pitch: [-0.75, 1.25], rest: { walk: 0.2, fly: 0.3, room: 0.05 }, up: 0.17, idle: 1.4 };   // up: inside a building (`room`) the eye looks higher, at the altars and not at the floor
const ease = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-dt * k)), diff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class WalkCam {
  reset(heading) { this.yaw = heading; this.pitch = this.room ? WCAM.rest.room : WCAM.rest.walk; this.up = this.room ? WCAM.up : 0; this.d = 2.2; this.want = WCAM.dist[0]; this.idle = 9; this.y = null; this.fov = 0; }
  jump() { this.d = this.want = 4.6; this.pitch = 0.42; this.idle = 0; }   // he rolls: from farther off and higher up
  drag(dx, dy, k = 0.0052) { this.yaw -= dx * k; this.pitch = clamp(this.pitch + dy * k * 0.8, ...WCAM.pitch); this.idle = 0; }   // the finger down: the view from higher up
  // -> { px, py, pz, lx, ly, lz, fov }
  update(dt, w, world) {
    const fly = w.mode === 'fly', q = Math.min(1, w.speed / 30); this.idle += dt;
    if (this.idle > WCAM.idle && w.speed > 0.8) { const a = diff(this.yaw, w.heading); this.yaw += Math.sin(a) * Math.min(1, w.speed / 5) * 1.5 * dt; this.pitch = ease(this.pitch, fly ? WCAM.rest.fly : this.room ? WCAM.rest.room : WCAM.rest.walk, 0.7, dt); }   // walking towards the camera does not turn it
    this.want = ease(this.want, w.tumble > 0 ? 5.4 : fly ? WCAM.dist[1] + WCAM.boost * q : WCAM.dist[0], 2.5, dt); this.fov = ease(this.fov, fly ? 12 * q : 0, 3, dt);
    this.y = this.y === null || Math.abs(w.y - this.y) > 6 ? w.y : ease(this.y, w.y, fly ? 14 : 10, dt);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch), fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), rx = -fz, rz = fx, s = fly ? 0 : WCAM.side, hx = w.x, hz = w.z, hy = this.y + WCAM.look;
    let free = this.want; for (let d = 0.3; d <= this.want + 0.3; d += 0.15) if (world.solid(hx + rx * s * Math.min(1, d) - fx * cp * d, hz + rz * s * Math.min(1, d) - fz * cp * d, hy + sp * d - 0.15)) { free = Math.max(0.35, d - 0.4); break; }
    this.d = free < this.d ? free : ease(this.d, free, 5, dt); const d = this.d, k = s * Math.min(1, d), a = this.pitch - (this.up || 0), l = d + 4;   // a: where the eye looks
    return { px: hx + rx * k - fx * cp * d, py: hy + sp * d, pz: hz + rz * k - fz * cp * d, lx: hx + rx * k - fx * cp * d + fx * l * Math.cos(a), ly: hy + sp * d - Math.sin(a) * l, lz: hz + rz * k - fz * cp * d + fz * l * Math.cos(a), fov: this.fov, close: d < 0.9 };
  }
}
