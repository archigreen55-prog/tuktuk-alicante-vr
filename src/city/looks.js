// PROTOTYPE looks (docs/plan-missions-and-look.md §4): ?look=postcard | sunset | night. Off by default, not for main.
// postcard: the frame is drawn into a texture and redrawn as an illustration (ink outlines from depth and colour edges,
//           a few flat tones, warm Alicante palette, paper grain). sunset: a low warm sun, pink sky. night (Hogueras):
//           a blue night, strings of coloured bulbs over the main streets, a lit castle, a glow on bright things.
import * as THREE from 'three';

const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

// wraps renderer.render: the main scene goes into a render target, then a full-screen pass draws it with `frag`
function postPass(renderer, scene, frag, uniforms = {}) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { depthTexture: new THREE.DepthTexture(size.x, size.y), samples: 0 });
  const mat = new THREE.ShaderMaterial({
    vertexShader: QUAD_VS, fragmentShader: frag, depthTest: false, depthWrite: false,
    uniforms: { tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture }, uTexel: { value: new THREE.Vector2(1 / size.x, 1 / size.y) }, uNear: { value: 0.1 }, uFar: { value: 3000 }, uTime: { value: 0 }, ...uniforms },
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad.frustumCulled = false; qScene.add(quad);
  const render = renderer.render.bind(renderer);
  renderer.render = (s, c) => {
    if (s !== scene || renderer.xr.isPresenting) return render(s, c);
    const sz = renderer.getDrawingBufferSize(new THREE.Vector2());
    if (sz.x !== rt.width || sz.y !== rt.height) { rt.setSize(sz.x, sz.y); mat.uniforms.uTexel.value.set(1 / sz.x, 1 / sz.y); }
    mat.uniforms.uNear.value = c.near; mat.uniforms.uFar.value = c.far; mat.uniforms.uTime.value = performance.now() / 1000;
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(rt); render(s, c);
    renderer.setRenderTarget(prev); render(qScene, qCam);
  };
  return mat;
}

const POSTCARD_FS = `
uniform sampler2D tColor, tDepth; uniform vec2 uTexel; uniform float uNear, uFar; varying vec2 vUv;
float lin(vec2 uv){ float z = texture2D(tDepth, uv).x * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 t = uTexel * 1.3;
  float d = lin(vUv);
  // depth edges, relative to the distance (lines everywhere, not only near)
  float dl = lin(vUv - vec2(t.x, 0.0)), dr = lin(vUv + vec2(t.x, 0.0)), du = lin(vUv + vec2(0.0, t.y)), dd = lin(vUv - vec2(0.0, t.y));
  float de = (abs(dl + dr - 2.0 * d) + abs(du + dd - 2.0 * d)) / max(d, 1.0);
  // colour edges (windows, cornices, signs)
  float cl = lum(texture2D(tColor, vUv - vec2(t.x, 0.0)).rgb), cr = lum(texture2D(tColor, vUv + vec2(t.x, 0.0)).rgb);
  float cu = lum(texture2D(tColor, vUv + vec2(0.0, t.y)).rgb), cd = lum(texture2D(tColor, vUv - vec2(0.0, t.y)).rgb);
  float ce = length(vec2(cr - cl, cu - cd));
  float sky = step(uFar * 0.97, d);
  float ink = clamp(smoothstep(0.008, 0.03, de) + smoothstep(0.05, 0.14, ce) * 0.75, 0.0, 1.0) * (1.0 - sky) * (1.0 - smoothstep(300.0, 900.0, d) * 0.6);
  vec3 c = texture2D(tColor, vUv).rgb;
  // a few flat tones, warmer and a bit more saturated: Alicante ochre, terracotta, sea blue
  c = pow(c, vec3(0.8)) * 1.05;   // lift the shadows: a sunny illustration
  float l = lum(c);
  float lq = (floor(l * 5.0 + 0.5) / 5.0) * 0.7 + l * 0.3;
  vec3 hue = c / max(l, 0.001);
  c = clamp(hue * lq, 0.0, 1.0);
  c = mix(vec3(lum(c)), c, 1.35);
  c *= vec3(1.06, 1.0, 0.9);
  // sky: a soft watercolour wash
  vec3 skyCol = mix(vec3(0.99, 0.86, 0.66), vec3(0.55, 0.78, 0.93), smoothstep(0.35, 1.0, vUv.y));
  float wash = noise(vUv * vec2(6.0, 3.0)) * 0.08;
  c = mix(c, skyCol + wash, sky);
  // paper grain and a light vignette
  float g = noise(gl_FragCoord.xy * 0.7) * 0.06 + noise(gl_FragCoord.xy * 0.05) * 0.05;
  c = c * (0.95 + g) ;
  c = mix(c, vec3(0.24, 0.15, 0.10), ink * 0.85);
  vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * 0.45;
  c = mix(c, vec3(0.98, 0.94, 0.86), 0.06);
  gl_FragColor = vec4(c, 1.0);
}`;

const GLOW_FS = `
uniform sampler2D tColor; uniform vec2 uTexel; uniform float uGain; varying vec2 vUv;
void main(){
  vec3 c = texture2D(tColor, vUv).rgb, g = vec3(0.0); float w = 0.0;
  for (int i = -6; i <= 6; i++) for (int j = -6; j <= 6; j++) {
    vec2 o = vec2(float(i), float(j)) * uTexel * 3.0; float k = exp(-float(i * i + j * j) / 18.0);
    vec3 s = texture2D(tColor, vUv + o).rgb; g += max(s - 0.62, 0.0) * k; w += k; }
  gl_FragColor = vec4(c + g / w * uGain, 1.0);
}`;

function lights(scene) {
  let hemi = null, sun = null;
  scene.traverse((o) => { if (o.isHemisphereLight) hemi = o; if (o.isDirectionalLight) sun = o; });
  return { hemi, sun };
}

function sunset({ scene, renderer }) {
  const { hemi, sun } = lights(scene);
  if (sun) { sun.color.set(0xffa25a); sun.intensity = 3.0; sun.position.set(-0.85, 0.22, 0.25).multiplyScalar(100); }
  if (hemi) { hemi.color.set(0xffb3a0); hemi.groundColor.set(0x5a3a52); hemi.intensity = 1.15; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  scene.background = skyGradient(['#2e3f7a', '#8a5a9a', '#f08a6a', '#ffcf8a']);
  if (scene.fog) { scene.fog.color.set(0xe9a07f); scene.fog.near = 120; scene.fog.far = 900; }
}

function skyGradient(stops) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// night of the Hogueras: strings of bulbs along the given streets of city.roads, a lit castle hill, a glow pass
function night({ scene, renderer, city, groundY }) {
  const { hemi, sun } = lights(scene);
  if (sun) { sun.color.set(0x9fb4ff); sun.intensity = 0.35; }
  if (hemi) { hemi.color.set(0x7d93d8); hemi.groundColor.set(0x6a4a30); hemi.intensity = 1.0; }
  scene.background = skyGradient(['#070d2a', '#16285e', '#2f4a8c']);
  if (scene.fog) { scene.fog.color.set(0x1c2a55); scene.fog.near = 150; scene.fog.far = 1000; }
  const streets = /^(Rambla de Méndez Núñez|Passeig de l'Esplanada d'Espanya|Carrer de Castaños|Avinguda Alfons el Savi|Carrer Major|Passeig dels Màrtirs de la Llibertat|Avinguda del Doctor Gadea|Carrer de Sant Francesc)$/;
  const pts = [];
  for (const r of city.roads) {
    if (!r.n || !streets.test(r.n)) continue;
    for (let i = 2; i < r.p.length; i += 2) {
      const ax = r.p[i - 2], az = r.p[i - 1], bx = r.p[i], bz = r.p[i + 1], L = Math.hypot(bx - ax, bz - az);
      // bulbs on cross strings every 9 m, a sagging line across the street
      for (let s = 0; s < L; s += 9) {
        const x = ax + (bx - ax) * s / L, z = az + (bz - az) * s / L, nx = -(bz - az) / L, nz = (bx - ax) / L, half = r.w / 2 + 1.5, y = groundY(x, z) + 6.5;
        for (let k = -6; k <= 6; k++) { const f = k / 6; pts.push([x + nx * half * f, y - 0.9 * (1 - f * f), z + nz * half * f]); }
      }
    }
  }
  for (let i = 0; i < pts.length; i += 13 * 7) { const p = pts[i + 6] || pts[i]; const l = new THREE.PointLight(0xffc27a, 2.2, 45, 0); l.position.set(p[0], p[1] - 1, p[2]); scene.add(l); }
  const cols = [0xffd27a, 0xff6a4a, 0x7ad0ff, 0xb7ff7a, 0xff8ad8];
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), pts.length);
  const m = new THREE.Matrix4(), col = new THREE.Color();
  pts.forEach((p, i) => { m.makeTranslation(p[0], p[1], p[2]); bulbs.setMatrixAt(i, m); bulbs.setColorAt(i, col.set(cols[i % cols.length]).multiplyScalar(1.6)); });
  bulbs.frustumCulled = false; scene.add(bulbs);
  // warm light pools on the streets with bulbs, and the castle floodlit from below
  const hill = city.hill && city.hill.peak;
  if (hill) {
    for (const [dx, dz] of [[-60, 60], [40, 70], [0, -30], [90, 10]]) {
      const l = new THREE.PointLight(0xffb060, 3.5, 220, 0); const x = hill[0] + dx, z = hill[1] + dz; l.position.set(x, groundY(x, z) + 10, z); scene.add(l);
    }
  }
  const mat = postPass(renderer, scene, GLOW_FS, { uGain: { value: 2.2 } });
  return { bulbs: pts.length, mat };
}


// Christmas in the centre (after the city's real decoration, alicante.es 18.11.2025): ONE warm-white tone in the centre,
// arches of lights across the main streets, an 18 m tree on Avinguda de la Constitució, giant gifts and baubles on the
// Explanada (3), at the tree (2) and on Plaça de la Muntanyeta (1). Over a dusk sky. Bulbs are unlit (cheap on a phone).
function navidad(ctx) {
  const { scene, renderer, city, groundY } = ctx;
  const { hemi, sun } = lights(scene);
  if (sun) { sun.color.set(0xff9a5a); sun.intensity = 2.2; sun.position.set(-0.85, 0.16, 0.3).multiplyScalar(100); }
  if (hemi) { hemi.color.set(0xb39ad8); hemi.groundColor.set(0x5a3a40); hemi.intensity = 1.0; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  scene.background = skyGradient(['#1b2456', '#4a3f86', '#b25e86', '#f39a6a']);
  if (scene.fog) { scene.fog.color.set(0xb7728a); scene.fog.near = 140; scene.fog.far = 950; }
  const WARM = 0xfff0c8;
  const streets = /^(Rambla de Méndez Núñez|Avinguda de Maisonnave|Avinguda Alfons el Savi|Avinguda de la Constitució|Carrer de Castaños|Carrer de Sant Francesc|Avinguda del Doctor Gadea|Carrer Major|Passeig dels Màrtirs de la Llibertat)$/;
  const bulbs = [], motifs = [];
  for (const r of city.roads) {
    if (!r.n || !streets.test(r.n)) continue;
    let carry = 0;
    for (let i = 2; i < r.p.length; i += 2) {
      const ax = r.p[i - 2], az = r.p[i - 1], bx = r.p[i], bz = r.p[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1) continue;
      const nx = -(bz - az) / L, nz = (bx - ax) / L, half = r.w / 2 + 2;
      for (let s = carry; s < L; s += 14) {
        const x = ax + (bx - ax) * s / L, z = az + (bz - az) * s / L, y0 = groundY(x, z) + 6;
        for (let k = -10; k <= 10; k++) { const f = k / 10; bulbs.push([x + nx * half * f, y0 + 1.2 * (1 - f * f), z + nz * half * f]); }   // an arch, highest in the middle
        motifs.push([x, y0 + 0.4, z, Math.atan2(nx, nz)]);
        carry = s + 14 - L;
      }
    }
  }
  const bulbMat = new THREE.MeshBasicMaterial({ color: WARM, toneMapped: false });
  const inst = (geo, list, mat, place) => { const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(); list.forEach((p, i) => { place(M, p); m.setMatrixAt(i, M); }); m.frustumCulled = false; scene.add(m); return m; };
  inst(new THREE.SphereGeometry(0.11, 5, 3), bulbs, bulbMat, (M, p) => M.makeTranslation(p[0], p[1], p[2]));
  // the motif in the middle of each arch: a ring of light (a bauble) hanging under it
  const q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  inst(new THREE.TorusGeometry(0.75, 0.07, 4, 20), motifs, bulbMat, (M, p) => M.compose(v.set(p[0], p[1], p[2]), q.setFromEuler(e.set(0, p[3] + Math.PI / 2, 0)), one));
  // the tree, 18 m, on Avinguda de la Constitució
  const road = city.roads.find((r) => r.n === 'Avinguda de la Constitució');
  const tx = road ? (road.p[0] + road.p[road.p.length - 2]) / 2 : -10, tz = road ? (road.p[1] + road.p[road.p.length - 1]) / 2 : -220, ty = groundY(tx, tz);
  const tree = new THREE.Group(); tree.position.set(tx, ty, tz); scene.add(tree);
  const green = new THREE.MeshLambertMaterial({ color: 0x1f4a2e });
  for (const [r, y, h] of [[5.2, 2, 7], [4.2, 6, 6.5], [3.1, 9.5, 6], [2.0, 13, 5]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), green); c.position.y = y + h / 2; tree.add(c); }
  const tb = [];
  for (let k = 0; k < 420; k++) { const t = k / 420, y = 2.2 + t * 15.3, r = 5.3 * (1 - t) + 0.25, a = t * Math.PI * 2 * 11; tb.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  const tbm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 5, 3), bulbMat, tb.length), M = new THREE.Matrix4();
  tb.forEach((p, i) => { M.makeTranslation(p[0], p[1], p[2]); tbm.setMatrixAt(i, M); }); tree.add(tbm);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.9), new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false })); star.position.y = 18.4; tree.add(star);
  // giant gifts and baubles (ground figures)
  const giftMat = [0xb3202a, 0xd8a531, 0x1f5f8b].map((c) => new THREE.MeshLambertMaterial({ color: c })), ribbon = new THREE.MeshLambertMaterial({ color: 0xf4e3b0 });
  const gift = (x, z, s, k) => { const y = groundY(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = k;
    const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), giftMat[Math.round(k * 10) % 3]); b.position.y = s / 2; g.add(b);
    for (const [w, d] of [[s * 1.02, s * 0.14], [s * 0.14, s * 1.02]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, s * 1.02, d), ribbon); r.position.y = s / 2; g.add(r); }
    scene.add(g); };
  const bauble = (x, z, s, c) => { const y = groundY(x, z), m = new THREE.Mesh(new THREE.SphereGeometry(s, 20, 14), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 })); m.position.set(x, y + s, z); scene.add(m);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.22, s * 0.22, s * 0.25, 12), giftMat[1]); cap.position.set(x, y + 2 * s + s * 0.08, z); scene.add(cap); };
  gift(tx + 8, tz + 4, 2.4, 0.3); bauble(tx - 8, tz - 3, 1.6, 0xc0182a);
  const esp = city.tour.places.explanada ? city.tour.places.explanada.p : [198, 326];
  gift(esp[0] + 12, esp[1] - 18, 3, 1.1); bauble(esp[0] + 40, esp[1] - 32, 2, 0xd8a531); gift(esp[0] + 70, esp[1] - 46, 2.6, 2.2);
  const mun = (city.plazas || []).find((p) => p.n === 'Plaça de la Muntanyeta');
  if (mun) { let x = 0, z = 0, n = mun.p.length / 2; for (let i = 0; i < mun.p.length; i += 2) { x += mun.p[i]; z += mun.p[i + 1]; } bauble(x / n, z / n, 2, 0xc0182a); }
  if (ctx.glow) postPass(renderer, scene, GLOW_FS, { uGain: { value: 1.6 } });
  return { bulbs: bulbs.length + tb.length, arches: motifs.length, tree: [Math.round(tx), Math.round(tz)] };
}

export function applyLook(name, ctx) {
  if (name === 'navidad') return { look: name, ...navidad(ctx) };
  if (name === 'postcard') { postPass(ctx.renderer, ctx.scene, POSTCARD_FS); return { look: name }; }
  if (name === 'sunset') { sunset(ctx); return { look: name }; }
  if (name === 'night') return { look: name, ...night(ctx) };
  return null;
}
