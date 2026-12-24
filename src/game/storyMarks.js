// The round signs that hang over statues and beside doors: here is a story (src/game/storyBook.js). A few sprites of one size on the screen, whatever the
// distance; a house in front hides them. Yellow ring: new, green: already read. Signs that would cover each other step aside, the chosen one stays.
import * as THREE from 'three';
import { drawBadge } from '../ui/placeIcons.js';
import { SIGN, aside } from './stories.js';

const N = 6, S = 128, v3 = new THREE.Vector3();

export class StoryMarks {
  constructor(scene) { this.scene = scene; this.pool = null; this.tex = new Map(); this.shown = []; this.t = 0; }
  make() { return Array.from({ length: N }, () => { const m = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, sizeAttenuation: false, fog: false, toneMapped: false }), s = new THREE.Sprite(m); s.visible = false; s.renderOrder = 41; s.center.set(0.5, 0); this.scene.add(s); return { s, m, id: null }; }); }
  // the picture of a sign: icon (an image of TukTuk OS, when it has loaded) or a character
  texture(q, img) {
    const k = `${q.id}|${q.found}|${img ? 1 : 0}`; let e = this.tex.get(k); if (e) return e; const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), c = S / 2, r = S * 0.39, y = S * 0.44, ring = q.found ? '#58d68d' : '#ffd166';
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 7; g.fillStyle = ring; g.beginPath(); g.moveTo(c - 13, y + r - 4); g.lineTo(c, S - 6); g.lineTo(c + 13, y + r - 4); g.fill(); g.beginPath(); g.arc(c, y, r + 3, 0, 7); g.fill(); g.shadowBlur = 0;   // a drop that points down at the thing
    if (img) drawBadge(g, img, c, y, r - 2, ring, 6); else { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(c, y, r - 4, 0, 7); g.fill(); g.font = `${Math.round(S * 0.42)}px system-ui, "Noto Color Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#222'; g.fillText(q.sign || '📍', c, y + S * 0.03); }
    e = new THREE.CanvasTexture(cv); e.colorSpace = THREE.SRGBColorSpace; e.anisotropy = 2; if (this.tex.size > 40) { const [old, tx] = this.tex.entries().next().value; if (!this.shown.some((p) => p.map === tx)) { tx.dispose(); this.tex.delete(old); } } this.tex.set(k, e); return e;
  }
  // list: [{ id, x, y, z, d, sign, img, found, small, of, veil }], the nearest first; veil: it hangs before the very thing that has the frame, so it goes away; now: the id of the chosen one; layer: 1 inside a building; of: its story, which is told how far the sign went aside (shift, px)
  update(dt, camera, list, now, layer = 0) {
    this.t += dt; if (!this.pool) { if (!list.length) return; this.pool = this.make(); } const px = 2 * Math.tan(camera.fov * Math.PI / 360) / innerHeight, room = list.slice(0, N).map((q) => { v3.set(q.x, q.y, q.z).project(camera); const big = q.id === now; return { x: v3.z < 1 ? (v3.x + 1) / 2 * innerWidth : -1e4 * (1 + q.d), y: (1 - v3.y) / 2 * innerHeight, size: big ? SIGN : Math.max(28, 44 - q.d * 0.22) * (q.small ? 0.8 : 1), fixed: big }; }), way = aside(room);
    for (let i = 0; i < N; i++) {
      const o = this.pool[i], q = list[i]; o.s.visible = !!q; if (!q) { o.id = null; continue; } const map = this.texture(q, q.img); if (o.m.map !== map) { o.m.map = map; o.m.needsUpdate = true; } o.map = map; if (o.id !== q.id) { o.id = q.id; o.in = 0; o.dx = way[i]; o.off = q.veil ? 1 : 0; } o.off += ((q.veil ? 1 : 0) - o.off) * Math.min(1, dt * 8); o.in = Math.min(1, o.in + dt * 4); o.dx += (way[i] - o.dx) * Math.min(1, dt * 9); if (q.of) q.of.shift = o.dx;
      const big = room[i].size + (q.id === now ? Math.sin(this.t * 4) * 3 : 0), s = big * px * (0.6 + 0.4 * o.in); o.s.scale.set(s, s, 1); o.s.center.set(0.5 - o.dx / big, 0); o.s.position.set(q.x, q.y + (q.id === now ? Math.sin(this.t * 2.6) * 0.06 : 0), q.z); o.m.opacity = o.in * (q.id === now ? 1 : 0.9) * (1 - o.off); if (o.m.opacity < 0.02 && q.veil) o.s.visible = false; o.s.layers.set(layer);
    }
    this.shown = this.pool;
  }
  hide() { if (this.pool) for (const o of this.pool) { o.s.visible = false; o.id = null; } }
}
