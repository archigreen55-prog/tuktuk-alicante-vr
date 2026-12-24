// Traffic lights that change, road signs, bus stops and the paint that belongs to them (data/signs.json, tools/build-signs.mjs).
// All of a 200 m square is one mesh with one sheet of pictures; the lamps are switched in the shader, so nothing moves on the processor.
import * as THREE from 'three';

const CELL = 200, N = 4, PX = 128;
const PIC = { zebra: 0, give: 1, stop: 2, noentry: 3, oneway: 4, living: 5, bus: 6, grey: 7, head: 8, lamp: 9, white: 10, route: 11, arrow: 12, sharks: 13 };
const CYCLE = 24;   // s: 11 green, 3 amber, 10 red; the streets across are half a cycle later

function sheet() {
  const cv = document.createElement('canvas'); cv.width = cv.height = N * PX; const g = cv.getContext('2d');
  const at = (name, draw) => { const i = PIC[name]; g.save(); g.translate((i % N) * PX, Math.floor(i / N) * PX); g.beginPath(); g.rect(0, 0, PX, PX); g.clip(); draw(); g.restore(); };
  const fill = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }, disc = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, BLUE = '#1f56a8', WH = '#f3f4f2', RED = '#c4232b';
  const walker = (c, x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); disc(c, 0, -30, 7); g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, -18); g.lineTo(-1, 4); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(-1, 4); g.lineTo(-12, 28); g.moveTo(-1, 4); g.lineTo(12, 26); g.moveTo(0, -16); g.lineTo(-14, 0); g.moveTo(0, -16); g.lineTo(13, -2); g.stroke(); g.restore(); };
  at('zebra', () => { R(WH, 4, 4, 120, 120); R(BLUE, 9, 9, 110, 110); fill(WH, 64, 18, 112, 108, 16, 108); walker('#15181a', 64, 72, 0.92); for (let i = 0; i < 5; i++) R('#15181a', 30 + i * 15, 99, 8, 7); });
  at('give', () => { fill(RED, 2, 10, 126, 10, 64, 118); fill(WH, 24, 22, 104, 22, 64, 92); });
  at('stop', () => { const o = (r) => Array.from({ length: 8 }, (_, i) => [64 + r * Math.cos((i + 0.5) * Math.PI / 4), 64 + r * Math.sin((i + 0.5) * Math.PI / 4)]).flat(); fill(WH, ...o(63)); fill(RED, ...o(58)); g.fillStyle = WH; g.font = '700 40px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('STOP', 64, 78, 100); });
  at('noentry', () => { disc(WH, 64, 64, 62); disc(RED, 64, 64, 58); R(WH, 22, 52, 84, 24); });
  at('oneway', () => { R(WH, 4, 4, 120, 120); R(BLUE, 9, 9, 110, 110); R(WH, 54, 48, 20, 62); fill(WH, 64, 16, 94, 54, 34, 54); });
  at('living', () => { R(WH, 4, 14, 120, 100); R(BLUE, 8, 18, 112, 92); walker(WH, 44, 66, 0.8); walker(WH, 72, 78, 0.5); fill(WH, 82, 84, 82, 60, 98, 46, 114, 60, 114, 84); disc(WH, 60, 98, 5); });
  at('bus', () => { R(BLUE, 4, 4, 120, 120); R(WH, 24, 26, 80, 66); R(BLUE, 31, 34, 66, 28); disc(WH, 42, 96, 9); disc(WH, 86, 96, 9); R('#d2423a', 4, 112, 120, 12); });
  at('grey', () => R('#8f9496', 0, 0, PX, PX)); at('white', () => R('#e2e1dc', 0, 0, PX, PX)); at('head', () => { R('#17191a', 0, 0, PX, PX); });
  at('lamp', () => { R('#17191a', 0, 0, PX, PX); disc('#050606', 64, 64, 58); disc('#ffffff', 64, 64, 50); });
  at('route', () => { R('#dfe6ea', 0, 0, PX, PX); R('#2b5fae', 0, 0, PX, 26); for (let i = 0; i < 6; i++) R('#8a979f', 14, 40 + i * 14, 60 + (i * 37) % 40, 5); });
  at('arrow', () => { R('#e2e1dc', 57, 50, 14, 74); fill('#e2e1dc', 64, 4, 90, 54, 38, 54); }); at('sharks', () => { for (let i = 0; i < 4; i++) fill('#e2e1dc', i * 32 + 3, 20, i * 32 + 29, 20, i * 32 + 16, 108); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

class Mesh {   // right (X), up (Y) and towards the driver (Z) at one post
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.l = []; this.i = []; }
  set(x, y, z, dx, dz) { this.o = [x, y, z]; this.R = [-dz, dx]; this.F = [-dx, -dz]; }
  P([a, b, c]) { return [this.o[0] + this.R[0] * a + this.F[0] * c, this.o[1] + b, this.o[2] + this.R[1] * a + this.F[1] * c]; }
  quad(q, n, pic, c = [1, 1, 1], lamp = 0) {   // corners: left bottom, right bottom, right top, left top
    const k = this.p.length / 3, e = 0.012, u = (PIC[pic] % N) / N, v = 1 - (Math.floor(PIC[pic] / N) + 1) / N, w = 1 / N; for (const s of q) this.p.push(...(s.w ? s.w : this.P(s))); const m = [this.R[0] * n[0] + this.F[0] * n[2], n[1], this.R[1] * n[0] + this.F[1] * n[2]]; for (let i = 0; i < 4; i++) { this.n.push(...m); this.c.push(...c); this.l.push(lamp); }
    this.uv.push(u + e, v + e, u + w - e, v + e, u + w - e, v + w - e, u + e, v + w - e); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  plate(x, y, w, h, z, pic, back = true, lamp = 0) { const a = x - w / 2, b = x + w / 2; this.quad([[a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z]], [0, 0, 1], pic, [1, 1, 1], lamp); if (back) this.quad([[b, y, z - 0.02], [a, y, z - 0.02], [a, y + h, z - 0.02], [b, y + h, z - 0.02]], [0, 0, -1], back === true ? 'grey' : back); }
  box(x0, x1, y0, y1, z0, z1, pic, c, ends = false) { this.quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], pic, c); this.quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], pic, c); this.quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], pic, c); this.quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], pic, c); if (ends) { this.quad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], pic, c); this.quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], pic, c); } }
  build() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.uv, 2], ['color', this.c, 3], ['aLamp', this.l, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(this.i); this.p = this.n = this.uv = this.c = this.l = this.i = null; /* one build: the lists are not kept */ g.computeBoundingSphere(); return g; }
}
const POST = [0.75, 0.77, 0.77], IRON = [0.16, 0.18, 0.18];
function head(m, x, y, z, phase) { m.box(x - 0.15, x + 0.15, y, y + 0.92, z - 0.1, z + 0.1, 'head', undefined, true); for (let k = 0; k < 3; k++) m.plate(x, y + 0.04 + (2 - k) * 0.29, 0.26, 0.26, z + 0.112, 'lamp', false, 1 + k + phase * 3); }   // k: 0 red, 1 amber, 2 green

export function buildSigns({ data, H, move = (s) => s, low }) {
  const group = new THREE.Group(), items = [], posts = []; if (!data) return { group, update() {}, posts, tris: 0 };
  const cells = new Map(), pick = (x, z) => { const k = Math.floor(x / CELL) + '|' + Math.floor(z / CELL); let c = cells.get(k); if (!c) cells.set(k, (c = { up: new Mesh(), flat: new Mesh(), x: (Math.floor(x / CELL) + 0.5) * CELL, z: (Math.floor(z / CELL) + 0.5) * CELL })); return c; };
  for (const [type, x, z, dx, dz, hw, kerb] of data.signs.map(move)) {
    const c = pick(x, z), m = c.up, f = c.flat, y = H(x, z) + 0.05, one = Math.abs(kerb) === 2, side = Math.sign(kerb); m.set(x, y, z, dx, dz); f.set(x, 0, z, dx, dz); posts.push([x, z]);
    // paint on the road: a0..b0 across (from the kerb inwards), s along the way of driving
    const paint = (a0, b0, s0, s1, pic) => { const q = [[a0, s0], [b0, s0], [b0, s1], [a0, s1]].map(([a, s]) => { const px = x - dz * a + dx * s, pz = z + dx * a + dz * s; return { w: [px, H(px, pz) + 0.085, pz] }; }); f.quad(q, [0, 1, 0], pic); };
    const outer = -side * 0.95, inner = -side * (one ? 2 * hw + 0.35 : hw + 0.55), L = Math.min(outer, inner), Rr = Math.max(outer, inner), pole = (h, r = 0.035, c2 = POST) => m.box(-r, r, 0, h, -r, r, 'white', c2);
    if (type === 'light') {
      const phase = Math.abs(dx) > Math.abs(dz) ? 0 : 1; pole(3.2, 0.055, IRON); head(m, 0, 2.25, 0.12, phase); if (hw >= 4.4) { const X = -side * Math.min(3.6, hw); m.box(-0.06, 0.06, 3.2, 5.7, -0.06, 0.06, 'white', IRON); m.box(Math.min(0, X), Math.max(0, X), 5.55, 5.67, -0.05, 0.05, 'white', IRON, true); head(m, X, 4.75, 0.1, phase); } paint(L, Rr, -0.2, 0.2, 'white');
    } else if (type === 'bus') { pole(2.7, 0.04); m.plate(0, 2.05, 0.55, 0.55, 0.05, 'bus', 'bus'); m.plate(0, 1.0, 0.36, 0.7, 0.05, 'route', 'route'); }
    else {
      const w = type === 'stop' ? 0.78 : type === 'living' ? 0.9 : 0.64; pole(2.15 + w, 0.032); m.plate(0, 2.15, w, w, 0.045, type);
      if (type === 'stop') paint(L, Rr, -0.2, 0.2, 'white'); if (type === 'give') for (let a = L; a < Rr - 0.6; a += 1.6) paint(a, Math.min(Rr, a + 1.6), -0.7, 0, 'sharks'); if (type === 'oneway') { const mid = (L + Rr) / 2; paint(mid - 0.55, mid + 0.55, 5, 9.5, 'arrow'); }
    }
  }
  const time = { value: 0 }, map = sheet(), base = { map, vertexColors: true, alphaTest: 0.5 }, up = new THREE.MeshLambertMaterial(base), flat = new THREE.MeshLambertMaterial({ ...base, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  up.onBeforeCompile = (s) => { s.uniforms.uCycle = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLamp; flat varying float vLamp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLamp = aLamp;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCycle; flat varying float vLamp;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    if (vLamp > 0.5) { int l = int(vLamp + 0.5) - 1; float t = mod(uCycle + float(l / 3) * ${(CYCLE / 2).toFixed(1)}, ${CYCLE.toFixed(1)}); int on = t < 10.0 ? 2 : t < 12.5 ? 1 : 0, k = l - (l / 3) * 3; vec3 c = k == 0 ? vec3(1.0, 0.05, 0.03) : k == 1 ? vec3(1.0, 0.45, 0.03) : vec3(0.05, 1.0, 0.4); float disc = smoothstep(0.35, 0.6, diffuseColor.g); diffuseColor.rgb *= mix(vec3(1.0), c * 0.1, disc); if (k == on) totalEmissiveRadiance += c * 1.6 * disc; }`); }; up.customProgramCacheKey = () => 'signs-up';
  let tris = 0; for (const c of cells.values()) for (const [m, mat, name] of [[c.up, up, 'signs'], [c.flat, flat, 'sign paint']]) { if (!m.i.length) continue; const o = new THREE.Mesh(m.build(), mat); o.name = 'real ' + name; o.receiveShadow = true; o.castShadow = name === 'signs' && !low; o.matrixAutoUpdate = false; if (mat === flat) o.renderOrder = 2; group.add(o); items.push({ o, x: c.x, z: c.z }); tris += o.geometry.index.count / 3; }
  const far = low ? 130 : 220, update = (p, t) => { time.value = t % CYCLE; for (const i of items) i.o.visible = Math.hypot(Math.max(0, Math.abs(p.x - i.x) - CELL / 2), Math.max(0, Math.abs(p.z - i.z) - CELL / 2)) < far; };
  return { group, update, posts, tris };
}
