// The light of a winter evening (?look=real&time=navidad): a painted sky after sunset and one light map for the whole city.
// The map is a top view of the town, about 1.8 m to a pixel: rgb = the light of lamps, shops and decorations at that spot (as a square
// root), a = the height of the ground. Every lit material reads it once, so a thousand lamps cost one look-up and no light source.
import * as THREE from 'three';

export const NAVIDAD = {
  night: true, sun: [-0.86, 0.15, 0.5], color: 0xff7a4a, power: 1.15, hemi: [0x7c86c8, 0x5a4256, 0.85], env: 0.5, fog: [0x6a4a6c, 170, 1250], exposure: 1.0,
  windows: 2.4, shops: 2.1, sea: 0x5a5f8c, lamps: 6, sky: { turbidity: 1, rayleigh: 1, mie: 0, g: 0, cover: 0, density: 0 }, bloom: 0.34, amb: 0.09,
};

// late: the glow in the west is gone, what one sees is what the lamps light
export const NOCHE = { ...NAVIDAD, deep: 1, color: 0x8ea2e0, power: 0.16, hemi: [0x46507e, 0x3c3038, 0.42], env: 0.22, fog: [0x14131f, 150, 1200], sea: 0x232a48, amb: 0.045 };

const TALL = 200, SIZE = 1024;
let map = null, org = [0, 0], span = [1, 1];

// before any material is compiled
export function installNight(rect) {
  org = [rect.minX, rect.minZ]; span = [rect.maxX - rect.minX, rect.maxZ - rect.minZ];
  map = new THREE.DataTexture(new Uint8Array(SIZE * SIZE * 4), SIZE, SIZE); map.minFilter = map.magFilter = THREE.LinearFilter; map.name = 'night light';
  const C = THREE.ShaderChunk; if (C.lights_pars_begin.includes('uNight')) return;
  for (const k of ['lambert', 'phong', 'standard', 'physical', 'toon']) THREE.ShaderLib[k].uniforms.uNight = { value: map };
  C.lights_pars_begin = 'uniform sampler2D uNight;\n' + C.lights_pars_begin;
  const f = (v) => v.toFixed(2);
  C.lights_fragment_end += `
{ vec3 nP = cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz, nN = (vec4(normal, 0.0) * viewMatrix).xyz;
  vec4 nL = texture2D(uNight, (nP.xz + nN.xz * 2.4 - vec2(${f(org[0])}, ${f(org[1])})) / vec2(${f(span[0])}, ${f(span[1])}));
  float nH = nP.y - nL.a * ${f(TALL)}; reflectedLight.indirectDiffuse += diffuseColor.rgb * nL.rgb * nL.rgb * (3.2 * exp2(-max(nH - 3.5, 0.0) * 0.15) * (0.72 + 0.28 * nN.y)); }`;
}

// strips: { p: [x, z, ...], w, c: [r, g, b] }, pools: { x, z, r, c }; colours 0..255
export function paintNight({ strips, pools, H }) {
  const cv = document.createElement('canvas'); cv.width = cv.height = SIZE; const g = cv.getContext('2d', { willReadFrequently: true }), sx = SIZE / span[0], sz = SIZE / span[1], X = (x) => (x - org[0]) * sx, Z = (z) => (z - org[1]) * sz;
  g.fillStyle = '#000'; g.fillRect(0, 0, SIZE, SIZE); g.lineCap = g.lineJoin = 'round';
  const groups = new Map(); for (const s of strips) { const k = s.c.join() + '|' + Math.round(s.w); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s); }
  // one path per kind of street: crossings do not add up
  for (const l of groups.values()) for (const [w, a] of [[1.7, 0.4], [0.8, 0.5]]) { g.globalCompositeOperation = 'lighten'; g.strokeStyle = `rgb(${l[0].c.map((v) => Math.round(v * (w > 1 ? a : 1))).join()})`; g.lineWidth = l[0].w * w * sx; g.filter = `blur(${w > 1 ? 4 : 2}px)`; g.beginPath(); for (const s of l) for (let i = 0; i < s.p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](X(s.p[i]), Z(s.p[i + 1])); g.stroke(); }
  g.filter = 'none'; g.globalCompositeOperation = 'lighter';
  for (const p of pools) { const r = p.r * sx, gr = g.createRadialGradient(X(p.x), Z(p.z), 0, X(p.x), Z(p.z), r), c = p.c.join(); gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(0.35, `rgba(${c},.55)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(X(p.x) - r, Z(p.z) - r, 2 * r, 2 * r); }
  const src = g.getImageData(0, 0, SIZE, SIZE).data, out = map.image.data, N = 257, h = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] = H(org[0] + span[0] * i / (N - 1), org[1] + span[1] * j / (N - 1));
  for (let j = 0, q = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++, q += 4) {
    const a = i / 4, b = j / 4, i0 = a | 0, j0 = b | 0, u = a - i0, v = b - j0, k = j0 * N + i0; out[q] = src[q]; out[q + 1] = src[q + 1]; out[q + 2] = src[q + 2];
    out[q + 3] = Math.max(0, Math.min(255, Math.round(((h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + N] * (1 - u) + h[k + N + 1] * u) * v) / TALL * 255)));
  }
  for (let q = 0; q < out.length; q += 4) for (let k = 0; k < 3; k++) if (out[q + k] > 110) out[q + k] = 110 + 90 * (1 - Math.exp((110 - out[q + k]) / 90));   // many lamps in one place do not burn the walls white
  map.needsUpdate = true;
}

// The sky after sunset, drawn once into the cube of the sky box. It has the uniforms of three's Sky, which the caller sets.
export function eveningSky(deep = 0) {
  const num = () => ({ value: 0 });
  return new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { turbidity: num(), rayleigh: num(), mieCoefficient: num(), mieDirectionalG: num(), sunPosition: { value: new THREE.Vector3() }, uDeep: { value: deep } },
    vertexShader: 'varying vec3 vD; void main() { vD = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `uniform vec3 sunPosition; uniform float uDeep; varying vec3 vD;
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n3(p); p = p * 2.03 + 1.7; a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vD); float y = max(d.y, 0.0), w = 0.5 + 0.5 * dot(normalize(d.xz + 1e-5), normalize(sunPosition.xz)); w = w * w;   // w: towards the sunset
  vec3 top = vec3(0.022, 0.04, 0.15), mid = mix(vec3(0.07, 0.085, 0.27), vec3(0.24, 0.11, 0.34), w), low = mix(vec3(0.22, 0.14, 0.32), vec3(0.92, 0.29, 0.21), w), rim = mix(vec3(0.27, 0.17, 0.30), vec3(1.25, 0.52, 0.14), w);
  vec3 c = mix(rim, low, smoothstep(0.0, 0.10, y)); c = mix(c, mid, smoothstep(0.05, 0.32, y)); c = mix(c, top, smoothstep(0.24, 0.85, y));
  // long clouds, lit from below on the side of the sunset
  vec3 q = d / (y + 0.22); float k = fbm(vec3(q.x * 1.1 + q.z * 0.5, 2.0, q.z * 3.2 - q.x * 1.4)), cl = smoothstep(0.50, 0.74, k) * smoothstep(0.015, 0.12, y) * (1.0 - 0.6 * smoothstep(0.4, 0.9, y));
  c = mix(c, mix(vec3(0.10, 0.085, 0.20), vec3(1.05, 0.33, 0.24), w * (1.0 - 0.75 * smoothstep(0.08, 0.6, y))) * (0.75 + 0.5 * k), cl * 0.72);
  c = mix(c, mix(vec3(0.075, 0.058, 0.062), vec3(0.006, 0.010, 0.030), smoothstep(0.0, 0.34, y)) * (1.0 + 0.5 * cl * (1.0 - y)), uDeep);   // night: the town's own haze over the roofs
  // the first stars
  vec3 s = d * 190.0, id = floor(s); float r = h3(id + 3.0), st = step(0.9965, r) * smoothstep(0.42, 0.0, length(fract(s) - 0.5)); c += vec3(0.75, 0.82, 1.0) * st * smoothstep(0.22, 0.7, y) * (1.0 - cl);
  gl_FragColor = vec4(c, 1.0);
}` }));
}
