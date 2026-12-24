// The man on foot and with the jetpack (0.26.0): the movement and what he can stand on. No three.js and no DOM: tools/test-walker.mjs runs it in Node.
// Unlike the tuk-tuk (collision.js, flat) he moves in height, so every obstacle has a top: he walks round a house, flies over it and lands on its roof.
const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]);

export const WALK = {
  r: 0.32, tall: 1.76,        // m
  step: 0.5,                  // m: a kerb or a ledge he just steps on
  slow: 1.7, run: 6, sprint: 9,   // m/s: a light push of the stick, a full one, with the boost
  accel: 9, turn: 11,         // 1/s
  jump: 6.4, gravity: 18,
  holdToFly: 0.2,             // s: the up button held this long lights the jetpack
  fly: 17, flyBoost: 34, climb: 11, sink: 12, flyAccel: 2.6, liftAccel: 5,
  softFall: 7,                // m/s: falling faster than this, the jetpack brakes by itself: nobody gets hurt
  seaGap: 1.1,                // m kept above the water
  tumble: [1.15, 1.9], drag: 1.7, // s: rolling after a jump out of the moving tuk-tuk, slow ... fast; 1/s: how the ground brakes him
  ceiling: 230,               // m above the sea (the castle stands at 164)
};
const CELL = 16;
const inRing = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

// The upper surface of some meshes as a height grid: tris is a flat list of world coordinates, 9 numbers a triangle.
export class HeightGrid {
  constructor(tris, cell = 0.5) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < tris.length; i += 3) { x0 = Math.min(x0, tris[i]); x1 = Math.max(x1, tris[i]); z0 = Math.min(z0, tris[i + 2]); z1 = Math.max(z1, tris[i + 2]); }
    this.cell = cell; this.x0 = x0; this.z0 = z0; this.nx = Math.max(1, Math.ceil((x1 - x0) / cell)); this.nz = Math.max(1, Math.ceil((z1 - z0) / cell));
    const h = this.h = new Float32Array(this.nx * this.nz).fill(-Infinity);
    for (let i = 0; i < tris.length; i += 9) {
      const ax = tris[i], ay = tris[i + 1], az = tris[i + 2], bx = tris[i + 3], by = tris[i + 4], bz = tris[i + 5], cx = tris[i + 6], cy = tris[i + 7], cz = tris[i + 8];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-6) continue;   // a wall
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - x0) / cell - 0.5)), i1 = Math.min(this.nx - 1, Math.ceil((Math.max(ax, bx, cx) - x0) / cell));
      const j0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - z0) / cell - 0.5)), j1 = Math.min(this.nz - 1, Math.ceil((Math.max(az, bz, cz) - z0) / cell));
      for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) {
        const px = x0 + (k + 0.5) * cell, pz = z0 + (j + 0.5) * cell, u = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / d, v = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / d;
        if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
        const y = u * ay + v * by + (1 - u - v) * cy, q = j * this.nx + k; if (y > h[q]) h[q] = y;
      }
    }
  }
  at(x, z) { const i = Math.floor((x - this.x0) / this.cell), j = Math.floor((z - this.z0) / this.cell); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -Infinity : this.h[j * this.nx + i]; }
}

// takes away what is thinner than half a metre (aerials, ropes, railings): the lowest of the neighbours, then the highest of those
export function open3(h, n) {
  const t = new Float32Array(h.length), pass = (a, b, d, f) => { for (let i = 0; i < a.length; i++) { const k = d === 1 ? i % n : (i / n) | 0; b[i] = f(a[i], k > 0 ? a[i - d] : a[i], k < n - 1 ? a[i + d] : a[i]); } };
  pass(h, t, 1, Math.min); pass(t, h, n, Math.min); pass(h, t, 1, Math.max); pass(t, h, n, Math.max); return h;
}

// decks: HeightGrids of anything else he can walk up: steps, ramps
// skin: what is drawn there, seen from above, { at(x, z) } (roofMap.js): the true roofs of the houses, towers, terraces; without it a house has the flat lid of city.json
// paving: a HeightGrid of raised pavements
export class FootWorld {
  constructor({ city, groundY, bounds, cars = [], skin = null, drawn = new Set(), paving = null, decks = [] }) {
    this.skin = skin; this.groundY = groundY; this.bounds = bounds; this.paving = paving; this.decks = decks;
    this.cells = new Map(); this.q = 0; this.sea = city.sea && city.sea.length ? pairs(city.sea) : null;
    const solid = (ring, top, o = {}) => {
      const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
      this.put({ ring, holes: [], top, house: false, open: false, seen: 0, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), ...o });
    };
    for (const b of city.buildings) solid(pairs(b.p), (b.y || 0) + b.h, { holes: (b.holes || []).map(pairs), house: true, sure: drawn.has(b.id) });
    for (const f of cars) { const ring = pairs(f), n = ring.length; solid(ring, groundY(ring.reduce((a, p) => a + p[0], 0) / n, ring.reduce((a, p) => a + p[1], 0) / n) + 1.45); }
    for (const w of city.walls || []) { const p = pairs(w.p), n = w.closed ? p.length : p.length - 1; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % p.length]; solid([a, b], w.top ?? Math.max(groundY(...a), groundY(...b)) + w.h, { open: true }); } }
  }
  put(s) { for (let i = Math.floor((s.x0 - 1) / CELL); i <= Math.floor((s.x1 + 1) / CELL); i++) for (let j = Math.floor((s.z0 - 1) / CELL); j <= Math.floor((s.z1 + 1) / CELL); j++) { const k = i * 4096 + j; let c = this.cells.get(k); if (!c) this.cells.set(k, (c = [])); c.push(s); } }
  near(x, z) { return this.cells.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)) || []; }
  inside(s, x, z) { return !s.open && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && inRing(s.ring, x, z) && !s.holes.some((h) => inRing(h, x, z)); }
  // where nothing of a house is seen it keeps its lid; the redrawn ones (`drawn`) are believed in any case: a bullring is open, a terrace is low
  topOf(s, x, z) { if (!s.house || !this.skin) return s.top; const h = this.skin.at(x, z), g = this.groundY(x, z); return h > (s.sure ? -1e3 : g + Math.min(1.5, (s.top - g) * 0.5)) ? Math.max(h, g) : s.top; }
  // stuck in a house whose true roof became known only now: that roof, when it is not far above him
  lift(x, z, y) { for (const s of this.near(x, z)) if (s.house && this.inside(s, x, z)) { const t = this.topOf(s, x, z); if (t > y + WALK.step && t < y + 7) return t; } return null; }
  // the height of a house just behind the wall beside him
  edgeTop(s, x, z, r) { if (!this.skin) return s.top; let t = -Infinity; for (let k = 0; k < 8; k++) { const a = x + Math.sin(k * 0.7854) * r * 1.6, b = z + Math.cos(k * 0.7854) * r * 1.6; if (this.inside(s, a, b)) t = Math.max(t, this.topOf(s, a, b)); } return t; }
  over(x, z) { return this.near(x, z).some((s) => s.house && this.inside(s, x, z)); }
  overSea(x, z) { return !!this.sea && inRing(this.sea, x, z); }
  // the height of what is under his feet when they are at y
  floor(x, z, y) {
    let f = this.groundY(x, z); const lim = y + WALK.step;
    if (this.paving) { const p = this.paving.at(x, z); if (p > f && p < f + 1) f = p; }
    if (this.skin) { const p = this.skin.at(x, z); if (p > f && p <= lim) f = p; }
    for (const d of this.decks) { const p = d.at(x, z); if (p > f && p <= lim) f = p; }
    for (const s of this.near(x, z)) if (this.inside(s, x, z)) { const t = this.topOf(s, x, z); if (t > f && t <= lim) f = t; }
    return f;
  }
  // is the point inside something solid (the camera, a tower rising from a roof)
  solid(x, z, y) { if (y < this.groundY(x, z)) return true; for (const s of this.near(x, z)) if (this.inside(s, x, z) && this.topOf(s, x, z) > y) return true; return false; }
  // how much of the straight line from him to the eye behind him is free of walls that stand by themselves (a parapet, a garden wall), 0..1
  sight(x0, z0, y0, x1, z1, y1) {
    let t = 1; const ex = x1 - x0, ez = z1 - z0;
    for (const c of new Set([this.near(x0, z0), this.near((x0 + x1) / 2, (z0 + z1) / 2), this.near(x1, z1)])) for (const s of c) {
      if (!s.open) continue; const [[ax, az], [bx, bz]] = s.ring, dx = bx - ax, dz = bz - az, D = ex * dz - ez * dx; if (Math.abs(D) < 1e-9) continue;
      const u = ((ax - x0) * dz - (az - z0) * dx) / D, v = ((ax - x0) * ez - (az - z0) * ex) / D; if (u > 0 && u < t && v >= 0 && v <= 1 && s.top > y0 + (y1 - y0) * u) t = u;
    }
    return t;
  }
  // pushes the circle out of the walls that reach above his knees; [x, z]
  push(x, z, y, r = WALK.r, shore = true) {
    const lim = y + WALK.step;
    for (const s of this.near(x, z)) {
      if (!s.house && s.top <= lim || x < s.x0 - r || x > s.x1 + r || z < s.z0 - r || z > s.z1 + r) continue;
      const inn = this.inside(s, x, z); if (!inn && s.house && this.edgeTop(s, x, z, r) <= lim) continue; if (inn && this.topOf(s, x, z) <= lim) continue;   // over the lower part of a stepped roof
      let bd = Infinity, bx = 0, bz = 0;
      for (const ring of [s.ring, ...s.holes]) for (let i = 0, n = s.open ? 1 : ring.length; i < n; i++) {
        const [ax, az] = ring[i], [cx, cz] = ring[(i + 1) % ring.length], ex = cx - ax, ez = cz - az, l = ex * ex + ez * ez, t = l > 0 ? Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l)) : 0, px = ax + ex * t, pz = az + ez * t, d = Math.hypot(x - px, z - pz);
        if (inn) { if (d < bd) { bd = d; bx = px; bz = pz; } } else if (d < r && d > 1e-6) { x = px + (x - px) / d * r; z = pz + (z - pz) / d * r; }
      }
      if (inn && bd < Infinity) { const d = bd || 1e-6; x = bx + (bx - x) / d * r; z = bz + (bz - z) / d * r; }
    }
    const B = this.bounds; x = Math.max(B.minX + 1, Math.min(B.maxX - 1, x)); z = Math.max(B.minZ + 1, Math.min(B.maxZ - 1, z));
    return [x, z];
  }
}

const near = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-dt * k));
const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export class Walker {
  constructor(world) { this.world = world; this.place(0, 0, 0); }
  // heading: forward = (-sin h, -cos h), as for the tuk-tuk
  place(x, z, heading, y = null) {
    this.x = x; this.z = z; this.y = y ?? this.world.floor(x, z, this.world.groundY(x, z) + 0.3); this.heading = heading;
    this.vx = 0; this.vz = 0; this.vy = 0; this.mode = 'walk'; this.held = 0; this.upWas = false; this.thrust = 0; this.boost = false; this.tumble = this.rolled = 0; this.events = [];
  }
  // out of the moving tuk-tuk (0.54.0): he flies off with its speed, rolls and gets up; no stick until then
  roll(vx, vz) { const v = Math.hypot(vx, vz); this.vx = vx; this.vz = vz; this.heading = Math.atan2(-vx, -vz); this.tumble = WALK.tumble[0] + (WALK.tumble[1] - WALK.tumble[0]) * Math.min(1, v / 22); this.rolled = 0; }
  get speed() { return Math.hypot(this.vx, this.vz); }
  // the height above what is under him
  get above() { return this.y - this.world.floor(this.x, this.z, this.y); }
  // i: { x, y: the stick, right and forward, length 0..1; yaw: where the camera looks; up, down, boost }
  update(dt, i) {
    this.events.length = 0; const n = Math.max(1, Math.ceil(dt / (1 / 60)));
    if (this.tumble > 0) { i = { ...i, x: 0, y: 0, up: false, boost: false }; this.rolled += dt; if (this.rolled >= this.tumble) { this.tumble = 0; this.events.push('up'); } }
    for (let k = 0; k < n; k++) this.step(dt / n, i);
    return this.events;
  }
  step(dt, i) {
    const W = this.world, l = Math.min(1, Math.hypot(i.x, i.y)), dead = l < 0.08, s = Math.sin(i.yaw), c = Math.cos(i.yaw), flying = this.mode === 'fly';
    const dx = dead ? 0 : (i.x * c - i.y * s) / Math.hypot(i.x, i.y), dz = dead ? 0 : (-i.x * s - i.y * c) / Math.hypot(i.x, i.y);
    this.boost = !!i.boost && !dead;
    const top = dead ? 0 : flying ? (this.boost ? WALK.flyBoost : WALK.fly) * l : this.boost ? WALK.sprint : l < 0.55 ? WALK.slow * (0.5 + l) : WALK.slow + (WALK.run - WALK.slow) * (l - 0.55) / 0.45;
    const k = flying ? WALK.flyAccel : this.tumble > 0 ? WALK.drag : this.mode === 'fall' ? 2.5 : WALK.accel;
    this.vx = near(this.vx, dx * top, k, dt); this.vz = near(this.vz, dz * top, k, dt);
    if (!dead) this.heading += turn(this.heading, Math.atan2(-dx, -dz)) * (1 - Math.exp(-dt * (flying ? 5 : WALK.turn)));
    this.held = i.up ? this.held + dt : 0;
    if (this.mode === 'walk' && i.up && !this.upWas) { this.vy = WALK.jump; this.mode = 'fall'; this.events.push('jump'); }
    if (this.mode === 'fall' && i.up && (this.held > WALK.holdToFly || !this.upWas && this.held <= dt * 1.01 && this.vy < WALK.jump)) { this.mode = 'fly'; this.events.push('fly'); }   // held on, or pressed again in the air
    this.upWas = !!i.up;
    if (this.mode === 'fly') { this.vy = near(this.vy, i.up ? WALK.climb : i.down ? -WALK.sink : 0, WALK.liftAccel, dt); this.thrust = near(this.thrust, i.up || this.boost ? 1 : i.down ? 0.25 : 0.55, 8, dt); }
    else if (this.mode === 'fall') { this.vy -= WALK.gravity * dt; const brake = this.vy < -WALK.softFall; if (brake) this.vy = near(this.vy, -WALK.softFall, 9, dt); this.thrust = near(this.thrust, brake ? 0.7 : 0, 9, dt); }
    else this.thrust = near(this.thrust, 0, 6, dt);

    // sideways: out of every wall that is higher than his knees; the shore stops him on foot
    const ox = this.x, oz = this.z; let tx = ox + this.vx * dt, tz = oz + this.vz * dt; const up = W.lift(ox, oz, this.y); if (up !== null) this.y = up;
    // a tower or a higher storey on the roof he is on: along it, not off the roof
    if (W.over(ox, oz)) {
      const hits = (x, z) => { const l = Math.hypot(x - ox, z - oz); if (l < 1e-6) return false; const k = 1 + WALK.r / l; return W.over(x, z) && W.solid(ox + (x - ox) * k, oz + (z - oz) * k, this.y + WALK.step); };
      if (hits(tx, tz)) { if (!hits(tx, oz)) tz = oz; else if (!hits(ox, tz)) tx = ox; else { tx = ox; tz = oz; } }
    }
    let [x, z] = W.push(tx, tz, this.y);
    if (this.mode === 'walk' && W.overSea(x, z)) { if (!W.overSea(x, oz)) z = oz; else if (!W.overSea(ox, z)) x = ox; else { x = ox; z = oz; } }
    if (W.solid(x, z, this.y + WALK.step)) { x = ox; z = oz; }   // squeezed between two walls
    this.x = x; this.z = z;
    if (dt > 0) { const rx = (x - ox) / dt, rz = (z - oz) / dt; if (Math.hypot(rx - this.vx, rz - this.vz) > 0.5) { const q = Math.min(1, this.speed / (Math.hypot(rx, rz) || 1)); this.vx = rx * q; this.vz = rz * q; } }   // a wall slows him, it does not throw him

    // up and down
    const water = W.overSea(x, z), floor = water ? Math.max(W.groundY(x, z), 0) + WALK.seaGap : W.floor(x, z, this.y);
    if (this.mode === 'walk') {
      if (this.y - floor > WALK.step) { this.mode = 'fall'; this.vy = 0; }   // over the edge of a roof
      else { this.y = near(this.y, floor, 18, dt); if (this.y < floor - 0.25) this.y = floor - 0.25; }
      return;
    }
    this.y += this.vy * dt;
    if (this.y > WALK.ceiling) { this.y = WALK.ceiling; this.vy = Math.min(0, this.vy); }
    if (this.y > floor) return;
    this.y = floor;
    if (water) { this.vy = Math.max(0, this.vy); if (this.mode !== 'fly') { this.mode = 'fly'; this.events.push('fly'); } return; }   // the jetpack holds him over the water
    if (this.mode === 'fly' && !i.down && this.vy > -1) { this.vy = Math.max(0, this.vy); return; }   // rising ground lifts him, he lands only when he wants to
    this.mode = 'walk'; this.vy = 0; this.events.push('land');
  }
}
