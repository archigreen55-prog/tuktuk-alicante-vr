// What he can stand on up there, taken from the picture itself (0.84.0): the still city around him is drawn once from straight above into a small image whose
// colour is the height, and read back without waiting for it. So his feet stand on the roof, tower, dome or terrace that is seen, whoever drew it and whenever.
// One tile is 32 x 32 m, 4 numbers a metre, about 100 draw calls once; it is kept until many newer ones came.
import * as THREE from 'three';
import { open3 } from './walker.js';

export const RMAP = { size: 32, px: 0.25, edge: 8, keep: 96, low: -20, high: 320, layer: 3 };   // edge: pixels around a tile that the filter needs; layer: 1 is the inside of rooms (indoors.js)
const SOLID = /^(buildings |far-buildings|walls$|ground |plazas|roads|parks|real |mushroom|wide (roofs|slopes|canopy)|marina (ferry|stone|wood))/;
const LOOSE = /^real (trees|lamps|benches|tables|umbrellas|cars|people|sky|pools|signs?\b|ride|street\|(paint|bus))|water|jets|glow|lights|\bcars$| rail$/;
const CUT = / (lm|carve|gransol|towers|mall)$/;   // textures with holes that are roofs and walls all the same (the lantern of San Nicolás); leaves and railings are not
const material = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, toneMapped: false,
  vertexShader: `#include <common>
#include <batching_pars_vertex>
varying highp float vH;
void main() {
  #include <batching_vertex>
  vec4 w = vec4(position, 1.0);
  #ifdef USE_BATCHING
    w = batchingMatrix * w;
  #endif
  #ifdef USE_INSTANCING
    w = instanceMatrix * w;
  #endif
  w = modelMatrix * w; vH = w.y; gl_Position = projectionMatrix * viewMatrix * w;
}`,
  fragmentShader: `varying highp float vH;
void main() { highp float v = clamp((vH - ${RMAP.low.toFixed(1)}) / ${(RMAP.high - RMAP.low).toFixed(1)}, 0.0, 1.0) * 65535.0; highp float a = floor(v / 256.0); gl_FragColor = vec4(a / 255.0, floor(v - a * 256.0) / 255.0, 0.0, 1.0); }` });

export class RoofMap {
  constructor({ renderer, scene }) {
    this.renderer = renderer; this.scene = scene; this.tiles = new Map(); this.busy = false; this.made = 0; this.n = RMAP.size / RMAP.px; this.m = this.n + 2 * RMAP.edge; const r = this.m * RMAP.px / 2;
    this.cam = new THREE.OrthographicCamera(-r, r, r, -r, 0.1, RMAP.high - RMAP.low); this.cam.up.set(0, 0, -1); this.cam.layers.set(RMAP.layer);
    this.target = new THREE.WebGLRenderTarget(this.m, this.m, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); this.mat = material();
    this.mark();
  }
  // the still, solid things of the city; plants, people, lights, glass and whatever moves are left out
  mark() {
    this.scene.traverse((o) => { if (!o.isMesh || !SOLID.test(o.name) || LOOSE.test(o.name)) return; const m = [].concat(o.material)[0]; if (m.transparent || m.alphaTest > 0 && !CUT.test(o.name) || m.isShaderMaterial || o.userData.shadowOnly) return; o.layers.enable(RMAP.layer); });
  }
  key(i, j) { return i * 4096 + j; }
  // the height at that place, or -Infinity while nothing is known
  at(x, z) {
    const s = RMAP.size, i = Math.floor(x / s), j = Math.floor(z / s), t = this.tiles.get(this.key(i, j)); if (!t) return -Infinity;
    return t[Math.min(this.n - 1, Math.floor((z - j * s) / RMAP.px)) * this.n + Math.min(this.n - 1, Math.floor((x - i * s) / RMAP.px))];
  }
  // called in every frame with his place and speed: the tile under him first, then the ones he comes to; one at a time
  want(x, z, vx = 0, vz = 0) {
    if (this.busy) return; const s = RMAP.size;
    for (const [px, pz] of [[x, z], [x + vx * 0.6, z + vz * 0.6], [x + 9, z + 9], [x - 9, z + 9], [x + 9, z - 9], [x - 9, z - 9]]) { const i = Math.floor(px / s), j = Math.floor(pz / s); if (!this.tiles.has(this.key(i, j))) { this.take(i, j); return; } }
  }
  draw(i, j) {
    const { renderer: r, scene, cam } = this, s = RMAP.size; cam.position.set((i + 0.5) * s, RMAP.high, (j + 0.5) * s); cam.lookAt(cam.position.x, 0, cam.position.z); cam.updateMatrixWorld(true);
    const target = r.getRenderTarget(), xr = r.xr.enabled, auto = r.autoClear, old = scene.overrideMaterial, bg = scene.background, color = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha(), walk = scene.matrixWorldAutoUpdate;
    r.xr.enabled = false; r.autoClear = true; scene.overrideMaterial = this.mat; scene.background = null; scene.matrixWorldAutoUpdate = false; r.setClearColor(0, 0); r.setRenderTarget(this.target);
    try { r.render(scene, cam); } finally { r.setRenderTarget(target); r.setClearColor(color, alpha); r.xr.enabled = xr; r.autoClear = auto; scene.overrideMaterial = old; scene.background = bg; scene.matrixWorldAutoUpdate = walk; }
  }
  async take(i, j) {
    this.busy = true;
    try {
      this.draw(i, j); const { m, n } = this, px = new Uint8Array(m * m * 4); await this.renderer.readRenderTargetPixelsAsync(this.target, 0, 0, m, m, px);
      this.put(i, j, px);
    } catch (e) { if (!this.failed) console.warn(`roof map: ${e.message}`); this.failed = true; this.tiles.set(this.key(i, j), new Float32Array(this.n * this.n).fill(-Infinity)); }
    this.busy = false;
  }
  put(i, j, px) {
    const { m, n } = this, e = RMAP.edge, h = new Float32Array(m * m), k = (RMAP.high - RMAP.low) / 65535;
    // the first row of the image is the southern one (z grows to the south)
    for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const q = ((m - 1 - a) * m + b) * 4; h[a * m + b] = px[q + 3] ? (px[q] * 256 + px[q + 1]) * k + RMAP.low : -1e4; }
    open3(h, m); const t = new Float32Array(n * n); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const v = h[(a + e) * m + b + e]; t[a * n + b] = v < -1e3 ? -Infinity : v; }
    this.tiles.set(this.key(i, j), t); this.made++; if (this.tiles.size > RMAP.keep) this.tiles.delete(this.tiles.keys().next().value);
  }
}
