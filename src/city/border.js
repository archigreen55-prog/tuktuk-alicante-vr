// The visible edge of the play area (the `bounds` rectangle of main.js; the soft edge in physics stops the tuk-tuk 3 m before it):
// red and white road barriers over the open ground, a high chevron gate across every road, a line of buoys on the water.
// Nothing here collides: the physics already ends there.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pairs } from './geo.js';

const STEP = 3, CHUNK = 60;   // m: one barrier; barriers per mesh along a side
const paint = (g, h) => { const c = new THREE.Color(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const box = (w, h, d, x, y, z, c) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);

function barrier() {   // a concrete barrier (New Jersey profile) with a painted band, 3 m along X
  const prof = [[0.3, -0.6], [0.3, 0.12], [0.16, 0.36], [0.1, 0.95], [-0.1, 0.95], [-0.16, 0.36], [-0.3, 0.12], [-0.3, -0.6]], pos = [], col = [], a = STEP / 2 + 0.02, C = (h) => new THREE.Color(h), n = 4;
  for (let k = 0; k < n; k++) { const x0 = -a + 2 * a * k / n, x1 = -a + 2 * a * (k + 1) / n, band = k % 2 ? C('#f2f0ea') : C('#c81e1e'); for (let i = 0; i < prof.length - 1; i++) { const [z0, y0] = prof[i], [z1, y1] = prof[i + 1], c = i === 2 || i === 3 || i === 4 ? band : C('#b9b4a8'); for (const [x, y, z] of [[x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y0, z0], [x1, y1, z1], [x0, y1, z1]]) { pos.push(x, y, z); col.push(c.r, c.g, c.b); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function buoy() { return mergeGeometries([paint(new THREE.SphereGeometry(0.42, 10, 7), '#e8641b'), paint(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 5).translate(0, 0.7, 0), '#f2f0ea'), paint(new THREE.SphereGeometry(0.13, 6, 5).translate(0, 1.2, 0), '#ffd24a')].map((g) => { g.deleteAttribute('uv'); return g; })); }
function chevronTexture() {   // white arrows pointing down to the road, "end of the zone" in the language of the street
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#c81e1e'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#f4f2ec';
  for (let i = 0; i < 8; i++) { const x = i * 128; g.beginPath(); g.moveTo(x, 100); g.lineTo(x + 64, 150); g.lineTo(x + 128, 100); g.lineTo(x + 128, 160); g.lineTo(x + 64, 210); g.lineTo(x, 160); g.fill(); }
  g.fillRect(0, 0, 1024, 84); g.fillStyle = '#1c1c1c'; g.font = '700 62px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FIN DE ZONA', 512, 44); g.fillStyle = '#f4f2ec'; g.fillRect(0, 236, 1024, 20);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function buildBorder({ city, bounds, H }) {
  const group = new THREE.Group(); group.name = 'border';
  const inside = (r, x, z) => { let k = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) k = !k; return k; };
  const B = bounds, sides = [[B.minX, B.minZ, 1, 0, B.maxX - B.minX, 0, 1], [B.maxX, B.minZ, 0, 1, B.maxZ - B.minZ, -1, 0], [B.maxX, B.maxZ, -1, 0, B.maxX - B.minX, 0, -1], [B.minX, B.maxZ, 0, -1, B.maxZ - B.minZ, 1, 0]];   // start, direction, length, normal into the play area
  const walls = city.buildings.map((b) => b.p).filter((p) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); } return x0 < B.minX + 1 && x1 > B.minX - 1 || x0 < B.maxX + 1 && x1 > B.maxX - 1 || z0 < B.minZ + 1 && z1 > B.minZ - 1 || z0 < B.maxZ + 1 && z1 > B.maxZ - 1; });
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), gBar = barrier(), gBuoy = buoy(), M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), Q = new THREE.Quaternion(), P = new THREE.Vector3(), counts = { barriers: 0, buoys: 0, gates: 0 };
  const emit = (g, list, name) => { if (!list.length) return; const im = new THREE.InstancedMesh(g, mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.name = 'border ' + name; im.receiveShadow = true; im.matrixAutoUpdate = false; im.computeBoundingSphere(); far.push([im, im.boundingSphere, name === 'buoys' ? 260 : 170]); group.add(im); }, far = [];
  for (const [sx, sz, dx, dz, len, nx, nz] of sides) {
    let bars = [], buoys = [];
    for (let k = 0; k * STEP < len; k++) {
      const s = (k + 0.5) * STEP, x = sx + dx * s, z = sz + dz * s;
      if (inside(city.sea, x, z)) { if (k % 3 === 0) { buoys.push(new THREE.Matrix4().makeTranslation(x, 0.1, z)); counts.buoys++; } }
      else if (!walls.some((p) => inside(p, x, z))) {   // a barrier lies on the slope of the ground
        const y0 = H(x - dx * 1.5, z - dz * 1.5), y1 = H(x + dx * 1.5, z + dz * 1.5); X.set(dx * STEP, y1 - y0, dz * STEP); const st = X.length() / STEP; X.normalize(); Z.set(-dz, 0, dx); Y.crossVectors(Z, X).normalize(); M.makeBasis(X, Y, Z); Q.setFromRotationMatrix(M); bars.push(new THREE.Matrix4().compose(P.set(x, (y0 + y1) / 2 + 0.03, z), Q, one.set(st, 1, 1))); counts.barriers++;
      }
      if (k % CHUNK === CHUNK - 1) { emit(gBar, bars, 'barriers'); emit(gBuoy, buoys, 'buoys'); bars = []; buoys = []; }
    }
    emit(gBar, bars, 'barriers'); emit(gBuoy, buoys, 'buoys');
  }
  // a gate over every road that leaves the play area; roads that leave side by side share one
  const spans = sides.map(() => []);
  for (const r of city.roads) { const p = pairs(r.p); for (let i = 1; i < p.length; i++) sides.forEach(([sx, sz, dx, dz, len], k) => {
    const a = p[i - 1], b = p[i], da = (a[0] - sx) * -dz + (a[1] - sz) * dx, db = (b[0] - sx) * -dz + (b[1] - sz) * dx; if (da * db >= 0) return;
    const t = da / (da - db), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, s = (x - sx) * dx + (z - sz) * dz; if (s < 0 || s > len || inside(city.sea, x, z)) return;
    const sin = Math.max(0.35, Math.abs(da - db) / Math.hypot(b[0] - a[0], b[1] - a[1])), half = Math.max(2.2, r.w / 2 / sin + 0.8); spans[k].push([s - half, s + half]);
  }); }
  const board = new THREE.MeshLambertMaterial({ map: chevronTexture(), side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.22 }); board.emissiveMap = board.map; const boards = [], posts = [];
  spans.forEach((list, k) => {
    const [sx, sz, dx, dz, , nx, nz] = sides[k]; list.sort((a, b) => a[0] - b[0]); const out = []; for (const s of list) { const q = out[out.length - 1]; if (q && s[0] < q[1] + 1) q[1] = Math.max(q[1], s[1]); else out.push([...s]); }
    for (const [a, b] of out) {
      const n = Math.max(1, Math.round((b - a) / 7)), w = (b - a) / n; counts.gates++;
      for (let i = 0; i <= n; i++) { const s = a + w * i, x = sx + dx * s + nx * 0.5, z = sz + dz * s + nz * 0.5; posts.push(box(0.14, 3.6, 0.14, x, H(x, z) + 1.5, z, '#5b6064')); }
      for (let i = 0; i < n; i++) { const s = a + w * (i + 0.5), x = sx + dx * s + nx * 0.6, z = sz + dz * s + nz * 0.6; boards.push(new THREE.PlaneGeometry(w - 0.1, 1.55).rotateY(Math.atan2(nx, nz)).translate(x, H(x, z) + 2.3, z)); }
    }
  });
  if (boards.length) { const m = new THREE.Mesh(mergeGeometries(boards), board); m.name = 'border boards'; group.add(m); const q = new THREE.Mesh(mergeGeometries(posts), mat); q.name = 'border posts'; group.add(q); }
  // from afar the barriers are smaller than a pixel
  const update = (x, z) => { for (const [im, s, d] of far) im.visible = Math.hypot(s.center.x - x, s.center.z - z) - s.radius < d; };
  return { group, counts, update };
}
