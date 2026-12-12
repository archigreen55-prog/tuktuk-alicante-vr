// PROTOTYPE of the stylized landmark look (docs/plan-missions-and-look.md §4, option Г): only with ?proto=1, never by default.
// Basílica de Santa María: the two plain tower boxes of OSM get a stone shaft, cornices, a belfry with arches and a crown;
// Ajuntament d'Alacant: a baroque-like facade skin over the long south-east wall of its OSM box, with a tower at each end.
// Everything is procedural (boxes + canvas textures, no downloads). Shapes are a sketch for a look test, not a survey.
import * as THREE from 'three';

const STONE = '#c9a467', STONE_DARK = '#a8854f', TRIM = '#e6d3a8', SHADOW = '#2b2118';

function canvasTex(w, h, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeatX, repeatY);
  return t;
}
// ashlar blocks with a little colour noise
function ashlar(ctx, w, h, base = STONE, rows = 8, cols = 4) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  const rh = h / rows, cw = w / cols;
  for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) {
    const x = c * cw + (r % 2 ? cw / 2 : 0), y = r * rh;
    ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '255,240,210' : '90,60,30'},${0.04 + Math.random() * 0.07})`;
    ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
  }
  ctx.strokeStyle = 'rgba(80,55,25,0.35)'; ctx.lineWidth = 2;
  for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(w, r * rh); ctx.stroke(); }
  for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) { const x = c * cw + (r % 2 ? cw / 2 : 0); ctx.beginPath(); ctx.moveTo(x, r * rh); ctx.lineTo(x, r * rh + rh); ctx.stroke(); }
}
const mat = (o) => new THREE.MeshLambertMaterial(o);

// a local frame on the ground: u along the wall (t), w outwards (n), v up
function framed(group, origin, t, n, y0) {
  const add = (mesh, u, v, w, rotY = 0) => {
    mesh.position.set(origin[0] + t[0] * u + n[0] * w, y0 + v, origin[1] + t[1] * u + n[1] * w);
    mesh.rotation.y = Math.atan2(n[0], n[1]) + rotY;   // local +Z = n (the face looks outwards)
    group.add(mesh); return mesh;
  };
  return add;
}

// a square tower: shaft, two cornice bands, belfry with an arch on each face, crown parapet with pinnacles, low pyramid
function tower(group, cx, cz, t, n, y0, size, height, mats) {
  const add = framed(group, [cx, cz], t, n, y0);
  const belfry = Math.min(7, height * 0.3), shaftH = height - belfry;
  add(new THREE.Mesh(new THREE.BoxGeometry(size, shaftH, size), mats.stone), 0, shaftH / 2, 0);
  for (const v of [shaftH * 0.45, shaftH]) add(new THREE.Mesh(new THREE.BoxGeometry(size + 0.7, 0.6, size + 0.7), mats.trim), 0, v, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(size - 0.4, belfry, size - 0.4), mats.stone), 0, shaftH + belfry / 2, 0);
  // arches: dark recess + light frame on every face
  const aw = size * 0.42, ah = belfry * 0.62;
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, sa = Math.sin(a), ca = Math.cos(a);
    // light frame just outside the belfry wall, the dark opening a little further out (drawn on top)
    add(new THREE.Mesh(new THREE.PlaneGeometry(aw + 0.6, ah + 0.5), mats.archFrame), sa * (size / 2 - 0.15), shaftH + belfry * 0.5, ca * (size / 2 - 0.15), a);
    add(new THREE.Mesh(new THREE.PlaneGeometry(aw, ah), mats.arch), sa * (size / 2 - 0.08), shaftH + belfry * 0.48, ca * (size / 2 - 0.08), a);
  }
  const top = shaftH + belfry;
  add(new THREE.Mesh(new THREE.BoxGeometry(size + 0.9, 0.7, size + 0.9), mats.trim), 0, top + 0.35, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(size + 0.3, 1.0, size + 0.3), mats.stone), 0, top + 1.2, 0);
  for (const [su, sw] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.8, 0.6), mats.trim), su * size / 2, top + 2.3, sw * size / 2);
  const pyr = new THREE.Mesh(new THREE.ConeGeometry(size * 0.62, size * 0.55, 4), mats.roof);
  add(pyr, 0, top + 1.7 + size * 0.275, 0, Math.PI / 4);
}

function frameOf(ring, t, n) { // extents of a footprint along t and n
  let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
  for (let i = 0; i < ring.length; i += 2) { const u = ring[i] * t[0] + ring[i + 1] * t[1], w = ring[i] * n[0] + ring[i + 1] * n[1]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); w0 = Math.min(w0, w); w1 = Math.max(w1, w); }
  const uc = (u0 + u1) / 2, wc = (w0 + w1) / 2;
  return { cx: t[0] * uc + n[0] * wc, cz: t[1] * uc + n[1] * wc, su: u1 - u0, sw: w1 - w0 };
}

function facadeTexture(L, H) { // the town hall facade: plinth, arched ground floor, two floors of framed windows, pilasters, central portal
  const ppm = 24, W = Math.min(4096, Math.round(L * ppm)), Hp = Math.round(H * ppm), k = W / L;
  return canvasTex(W, Hp, (ctx) => {
    ashlar(ctx, W, Hp, STONE, 14, Math.round(L / 1.6));
    const bays = Math.max(5, Math.round(L / 5.2)), bw = W / bays, mid = Math.floor(bays / 2), f1 = Hp - 5.2 * k, f2 = Hp - 10.6 * k;
    ctx.fillStyle = STONE_DARK; ctx.fillRect(0, Hp - 1.0 * k, W, 1.0 * k);                              // plinth
    ctx.fillStyle = 'rgba(70,45,20,0.25)'; for (let y = Hp - 5 * k; y < Hp - 1 * k; y += 0.6 * k) ctx.fillRect(0, y, W, 2);   // rustication
    for (let b = 0; b < bays; b++) {
      const x0 = b * bw, cx = x0 + bw / 2;
      ctx.fillStyle = TRIM; ctx.fillRect(x0 - 0.35 * k, 0, 0.7 * k, Hp - 1 * k);                        // pilaster
      const big = b === mid, dw = (big ? 2.6 : 1.6) * k, dh = (big ? 4.4 : 3.4) * k;
      ctx.fillStyle = TRIM; ctx.beginPath(); ctx.roundRect(cx - dw / 2 - 0.3 * k, Hp - 1 * k - dh - 0.3 * k, dw + 0.6 * k, dh + 0.3 * k, [dw / 2 + 0.3 * k, dw / 2 + 0.3 * k, 0, 0]); ctx.fill();
      ctx.fillStyle = SHADOW; ctx.beginPath(); ctx.roundRect(cx - dw / 2, Hp - 1 * k - dh, dw, dh, [dw / 2, dw / 2, 0, 0]); ctx.fill();
      for (const [fy, wh] of [[f1, 2.6], [f2, 2.1]]) {
        const ww = (big ? 1.8 : 1.3) * k, top = fy - wh * k - 0.6 * k;
        ctx.fillStyle = TRIM; ctx.fillRect(cx - ww / 2 - 0.25 * k, top - 0.25 * k, ww + 0.5 * k, wh * k + 0.5 * k);
        ctx.beginPath(); ctx.moveTo(cx - ww / 2 - 0.45 * k, top - 0.3 * k); ctx.lineTo(cx, top - 1.0 * k); ctx.lineTo(cx + ww / 2 + 0.45 * k, top - 0.3 * k); ctx.fill();   // small pediment
        ctx.fillStyle = '#3d4a55'; ctx.fillRect(cx - ww / 2, top, ww, wh * k);
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(cx - ww / 2, top, ww / 2 - 1, wh * k);
        ctx.fillStyle = '#2a2420'; ctx.fillRect(cx - ww / 2 - 0.5 * k, top + wh * k, ww + 1 * k, 0.25 * k);  // balcony slab
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = Math.max(1, 0.06 * k);
        for (let x = cx - ww / 2 - 0.4 * k; x <= cx + ww / 2 + 0.4 * k; x += 0.25 * k) { ctx.beginPath(); ctx.moveTo(x, top + wh * k); ctx.lineTo(x, top + wh * k - 0.9 * k); ctx.stroke(); }
        ctx.fillRect(cx - ww / 2 - 0.5 * k, top + wh * k - 0.95 * k, ww + 1 * k, 0.08 * k);
      }
    }
    ctx.fillStyle = TRIM; ctx.fillRect(0, Hp - 5.2 * k, W, 0.35 * k); ctx.fillRect(0, Hp - 10.6 * k, W, 0.3 * k);   // string courses
  });
}

export function buildProto(city, groundY) {
  const group = new THREE.Group(); group.name = 'proto';
  const stoneTex = canvasTex(256, 512, (c, w, h) => ashlar(c, w, h, STONE, 16, 3), 1, 1);
  const mats = {
    stone: mat({ map: stoneTex, color: 0xffffff }),
    trim: mat({ color: TRIM }),
    roof: mat({ color: 0xb06a3c }),
    arch: mat({ color: 0x1d1712, side: THREE.DoubleSide }),
    archFrame: mat({ color: TRIM, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
  };
  const byId = new Map(city.buildings.map((b) => [b.id, b]));
  const notes = [];

  // ---- Basílica de Santa María: towers way/265200108 and way/265200106, facade on Plaça de Santa Maria
  {
    const t = [0.51, 0.86], n = [-0.86, 0.51];   // along the facade, outwards (from the portal scan's placement)
    for (const id of ['way/265200108', 'way/265200106']) {
      const b = byId.get(id); if (!b) { notes.push('no ' + id); continue; }
      const f = frameOf(b.p, t, n), size = Math.max(f.su, f.sw) + 0.5;
      const y0 = Math.min(groundY(f.cx, f.cz), b.y || 99) - 0.5;
      tower(group, f.cx, f.cz, t, n, y0, size, (b.y || 0) + b.h - y0, mats);
    }
  }

  // ---- Ajuntament d'Alacant (way/265207919): facade skin on the south-east side, a tower at each end
  {
    const b = byId.get('way/265207919');
    if (b) {
      const A = [465.1, 36.1], B = [394.5, 76.7], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const t = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-t[1], t[0]].map((v) => v * (t[0] < 0 ? -1 : 1));   // outwards = towards +z (the square)
      if (n[1] < 0) { n[0] = -n[0]; n[1] = -n[1]; }
      let wOut = -Infinity; for (let i = 0; i < b.p.length; i += 2) { const w = (b.p[i] - A[0]) * n[0] + (b.p[i + 1] - A[1]) * n[1]; if (w < 2.5) wOut = Math.max(wOut, w); }
      const H = b.h, base = (b.y || 0) - 0.3, add = framed(group, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], t, n, base);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(L, H + 0.3), mat({ map: facadeTexture(L, H + 0.3) }));
      add(face, 0, (H + 0.3) / 2, wOut + 0.45);
      add(new THREE.Mesh(new THREE.BoxGeometry(L + 1, 0.9, 1.4), mats.trim), 0, H + 0.3, wOut + 0.3);           // cornice
      add(new THREE.Mesh(new THREE.BoxGeometry(L, 1.1, 0.35), mats.stone), 0, H + 1.3, wOut + 0.5);             // parapet
      for (let u = -L / 2 + 4; u < L / 2 - 3; u += 5.2) add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, 0.5), mats.trim), u, H + 1.6, wOut + 0.5);   // finials
      // central portal frame
      add(new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.6, 0.9), mats.trim), 0, 5.6, wOut + 0.6);
      for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.6, 0.8), mats.trim), s * 2.4, 2.8, wOut + 0.7);
      // towers: 8.5 m square, flush with the facade, 9 m above the roof
      const ts = 8.5;
      for (const s of [-1, 1]) {
        const u = s * (L / 2 - ts / 2), cx = (A[0] + B[0]) / 2 + t[0] * u + n[0] * (wOut + 0.6 - ts / 2), cz = (A[1] + B[1]) / 2 + t[1] * u + n[1] * (wOut + 0.6 - ts / 2);
        tower(group, cx, cz, t, n, base, ts, H + 9, mats);
      }
    } else notes.push('no town hall');
  }
  return { group, notes };
}
