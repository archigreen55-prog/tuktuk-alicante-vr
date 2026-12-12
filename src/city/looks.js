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

export function applyLook(name, ctx) {
  if (name === 'postcard') { postPass(ctx.renderer, ctx.scene, POSTCARD_FS); return { look: name }; }
  if (name === 'sunset') { sunset(ctx); return { look: name }; }
  if (name === 'night') return { look: name, ...night(ctx) };
  return null;
}
