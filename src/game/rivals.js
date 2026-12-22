// The rivals of a race on the street (0.21.0): the same tuk-tuk as the player's in the rival's own style, a driver, a name over the roof. Moved by
// src/game/race.js; built once per race, thrown away when it is over.
import * as THREE from 'three';
import { createTukTuk } from '../vehicle/tuktuk.js';
import { Driver } from './driver.js';
import { tipShift } from './contact.js';

export function label(text, friend) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d');
  g.font = '800 34px system-ui, sans-serif'; const w = Math.min(250, g.measureText(text).width + 34);
  g.fillStyle = friend ? 'rgba(255,209,102,.95)' : 'rgba(10,14,20,.72)'; g.beginPath(); g.roundRect(128 - w / 2, 8, w, 48, 24); g.fill();
  g.fillStyle = friend ? '#222' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 33, 224);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false, transparent: true })); s.scale.set(2.6, 0.65, 1); s.position.y = 2.95; s.renderOrder = 40; return s;
}

export class Rivals {
  constructor(scene, groundY) { this.scene = scene; this.groundY = groundY; this.cars = []; }
  setup(rivals) {
    this.clear(); for (const r of rivals) this.add(r);
  }
  add(r) {
    const tuk = createTukTuk({ rival: true }); tuk.setStyle(r.style, r.name);
    const driver = new Driver(tuk.group, tuk.handlebar); driver.costume = tuk.car === 'sleigh' ? 'santa' : null; driver.setLook('racer');
    const tag = label(r.name || '?', r.kind === 'friend'); tuk.group.add(tag);
    // a friend's recording cannot be touched: see-through, so it is clear that one drives through it
    if (r.kind === 'friend') tuk.group.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.opacity *= 0.45; o.material.depthWrite = false; } });
    this.scene.add(tuk.group);
    this.cars.push({ r, tuk, driver, tag, name: tag, pitch: 0, roll: 0, h: r.h, yaw: 0, first: true });
  }
  update(dt, cam) {
    const G = this.groundY, away = this.cars.length > 3 ? this.cars.filter((c) => c.r.seen !== false && !c.r.gone).map((c) => Math.hypot(cam.x - c.r.x, cam.z - c.r.z)).sort((a, b) => a - b) : [], limit = away[2] ?? Infinity;   // in a crowd only the two nearest in full detail
    for (const c of this.cars) {
      const { r } = c; if (c.tag !== c.name && performance.now() > c.until) this.unsay(c); if (r.live && (!r.seen || r.gone)) { c.tuk.group.visible = false; continue; }
      const n = Math.sin(r.h), k = Math.cos(r.h), y = G(r.x, r.z) + c.tuk.lift;
      const pitch = Math.max(-0.21, Math.min(0.21, Math.atan2(G(r.x - n * 1.1, r.z - k * 1.1) - G(r.x + n * 1.5, r.z + k * 1.5), 2.6)));
      const roll = Math.max(-0.09, Math.min(0.09, Math.atan2(G(r.x - k * 0.62, r.z + n * 0.62) - G(r.x + k * 0.62, r.z - n * 0.62), 1.24)));
      const f = c.first ? 1 : 1 - Math.exp(-dt / 0.2); c.first = false;
      c.pitch += (pitch - c.pitch) * f; c.roll += (roll - c.roll) * f;
      const dh = Math.atan2(Math.sin(r.h - c.h), Math.cos(r.h - c.h)); c.h = r.h; c.yaw += ((dt > 0 ? dh / dt : 0) - c.yaw) * (1 - Math.exp(-dt * 6));
      c.tuk.group.position.set(r.x, y, r.z); c.tuk.group.rotation.set(c.pitch, r.h, -c.roll, 'YXZ');
      if (r.tip.phi) { const [side, up] = tipShift(r.tip.phi); c.tuk.group.rotation.z -= r.tip.phi; c.tuk.group.position.x += k * side; c.tuk.group.position.z -= n * side; c.tuk.group.position.y += up; }
      const dist = Math.hypot(cam.x - r.x, cam.z - r.z), near = ((dist < (c.far ? 13 : 16) && dist < limit) || c.new !== false); c.new = false; c.far = !near; c.tuk.setFar(c.far);
      c.tuk.group.visible = dist < 500; c.tag.visible = dist < 140; { const q = Math.max(1, dist / 14); c.tag.scale.set(2.6 * q, 0.65 * q, 1); c.tag.position.y = 2.65 + 0.35 * q; }
      c.tuk.handlebar.steer.rotation.y = Math.max(-0.5, Math.min(0.5, c.yaw * 0.6));
      c.tuk.roll(r.v * dt, dt);
      if (near) { c.driver.setRide(-c.yaw * r.v, 0, r.v * 3.6, 0, false); c.driver.update(dt); }
    }
  }
  // words over the roof for a few seconds instead of the name
  say(id, text, sec = 4) { const c = this.cars.find((q) => q.r.id === id); if (!c) return; this.unsay(c); c.tag.visible = false; c.tag = label(text, true); c.tuk.group.add(c.tag); c.until = performance.now() + sec * 1000; }
  unsay(c) { if (c.tag === c.name) return; c.tuk.group.remove(c.tag); c.tag.material.map.dispose(); c.tag.material.dispose(); c.tag = c.name; }
  remove(id) { this.throw(this.cars.filter((c) => c.r.id === id)); this.cars = this.cars.filter((c) => c.r.id !== id); }
  clear() { this.throw(this.cars); this.cars = []; }
  throw(cars) {
    for (const c of cars) { this.unsay(c); this.scene.remove(c.tuk.group); c.tuk.dispose(); c.tuk.group.traverse((o) => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material) { if (o.material.map && (o.isSprite || o.userData.own)) o.material.map.dispose(); o.material.dispose(); } if (o.skeleton) o.skeleton.dispose(); }); }
  }
}
