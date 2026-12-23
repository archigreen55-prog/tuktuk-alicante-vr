// Into a building and out again (real.rooms): he walks at its open door, the picture goes dark for a moment and he stands inside. A room is a place of its
// own at the same spot of the map: other walls to walk between (a FootWorld) and another camera layer, so nothing of the city is drawn meanwhile.
// A room: { id, name, door: { x, y, z, nx, nz, w }, inside: { v }, build() -> { group, y, solids: [{ p, y, h }], at(e, v), local(x, z), ceiling(e, v), tick(camera) } };
// nx, nz: out of the door; e, v: metres to the right and into the room, from the door.
import { FootWorld } from './walker.js';
import { t } from '../i18n.js';

const LAYER = 1, FADE = 0.32;   // s

class RoomWorld extends FootWorld {
  constructor(r) {
    const xs = r.solids.flatMap((s) => s.p.filter((_, i) => i % 2 === 0)), zs = r.solids.flatMap((s) => s.p.filter((_, i) => i % 2 === 1));
    super({ city: { buildings: r.solids }, groundY: () => r.y, bounds: { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) } }); this.r = r;
  }
  solid(x, z, y) { return super.solid(x, z, y) || y > this.r.y + this.r.ceiling(...this.r.local(x, z)) - 0.35; }   // the camera stays below the vault
}

export class Indoors {
  // swap(world or null, [x, z, heading, y]): puts him there
  constructor({ scene, list, isPhone, say, swap }) {
    Object.assign(this, { scene, list, isPhone, say, swap, inside: null, at: 0, then: null, told: null, camera: null, lights: null });
    const e = this.veil = document.createElement('div'); e.style.cssText = `position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:4;transition:opacity ${FADE}s`; document.body.appendChild(e);
  }
  get busy() { return this.at > 0; }
  ready(r) { if (r.made) return; const m = r.made = r.build(); m.group.traverse((o) => o.layers.set(LAYER)); m.group.visible = false; this.scene.add(m.group); m.world = new RoomWorld(m); }
  fade(then) { this.at = FADE + 0.06; this.then = then; this.veil.style.opacity = 1; }
  goOut() { if (this.inside && !this.busy) this.fade(() => { const d = this.inside.door; this.leave(); this.swap(null, [d.x + d.nx * 1.5, d.z + d.nz * 1.5, Math.atan2(-d.nx, -d.nz), null]); }); }
  goIn(r) { this.fade(() => {
    this.ready(r); const m = r.made, d = r.door, p = m.at(0, r.inside.v); this.inside = r; m.group.visible = true; this.swap(m.world, [p[0], p[1], Math.atan2(d.nx, d.nz), m.y]); this.light(true);
    this.say(`${r.name} · ${t(this.isPhone ? 'ft.lookUp' : 'ft.lookUpPc')}`, 5);
  }); }
  // the lamps of the city light him indoors too, but as soft indoor light; the number of lamps stays, so no shader is built again
  light(on) {
    if (on) { this.lights = []; this.scene.traverse((o) => { if (o.isLight) { this.lights.push([o, o.intensity, o.color.getHex(), o.layers.mask]); o.layers.enable(LAYER); if (o.isHemisphereLight) { o.intensity = 1.5; o.color.set(0xfff0dc); } else { o.intensity *= 0.25; o.color.set(0xffd9ae); } } }); }
    else if (this.lights) { for (const [o, i, c, m] of this.lights) { o.intensity = i; o.color.setHex(c); o.layers.mask = m; } this.lights = null; }
  }
  // back to the city at once: also when the ride mode ends or the title opens
  leave() { this.light(false); if (this.inside) { const m = this.inside.made; m.group.visible = false; if (m.rest) m.rest(); } this.inside = null; if (this.camera) this.camera.layers.set(0); this.at = 0; this.then = null; this.veil.style.opacity = 0; }
  update(dt, w, view) {
    if (!view.indoor) { view.group.traverse((o) => o.layers.enable(LAYER)); view.indoor = true; }
    if (this.at > 0) { this.at -= dt; if (this.at <= 0) { const f = this.then; this.then = null; f(); this.veil.style.opacity = 0; } return; }
    if (this.inside) { const m = this.inside.made, [e, v] = m.local(w.x, w.z), d = this.inside.door; if (v < 1.05 && Math.abs(e) < d.w / 2 && w.vx * d.nx + w.vz * d.nz > 0.4) this.goOut(); return; }
    let close = null; for (const r of this.list) {
      const d = r.door, dx = w.x - d.x, dz = w.z - d.z, out = dx * d.nx + dz * d.nz, side = Math.abs(-dx * d.nz + dz * d.nx); if (Math.abs(w.y - d.y) > 2.5 || out < 0 || out > 30 || side > 30) continue;
      this.ready(r); if (w.mode !== 'walk') continue;
      if (out < 9 && side < 6) { close = r; if (this.told !== r) this.say(t('ft.door', { v: r.name }), 3.5); }
      if (out < 1.0 && side < d.w / 2 + 0.3 && w.vx * d.nx + w.vz * d.nz < -0.3) this.goIn(r);
    }
    this.told = close;
  }
  look(camera) { this.camera = camera; if (this.inside) { camera.layers.set(LAYER); this.inside.made.tick(camera.position); } }
}
