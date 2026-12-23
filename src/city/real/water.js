// Moving water of the fountains: a still sheet with ripples, and jets drawn as crossed ribbons with running foam.
import * as THREE from 'three';

export function waterSheet(color, time) {
  const sheet = new THREE.MeshLambertMaterial({ color });
  sheet.onBeforeCompile = (sh) => { sh.uniforms.uT = time; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position.xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; uniform float uT;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat q = sin(vW.x * 3.1 + uT * 1.7 + 1.3 * sin(vW.y * 2.3 - uT)) * sin(vW.y * 3.7 - uT * 1.3 + 1.1 * sin(vW.x * 1.9 + uT * 0.7)); diffuseColor.rgb *= 0.9 + 0.22 * q + 0.55 * smoothstep(0.72, 1.0, abs(q)); totalEmissiveRadiance += diffuseColor.rgb * 0.28;'); };
  return sheet;
}

export class Spray {
  constructor() { this.v = []; this.uv = []; this.kind = []; }
  // a ribbon along pts, w(t) wide on either side of the line in the direction `side`; k: where its foam starts
  strip(pts, w, side, k) {
    const { v, uv, kind } = this; const n = pts.length - 1; for (let i = 0; i < n; i++) { const A = pts[i], B = pts[i + 1], wa = w(i / n), wb = w((i + 1) / n), a = [A[0] - side[0] * wa, A[1], A[2] - side[1] * wa], b = [A[0] + side[0] * wa, A[1], A[2] + side[1] * wa], c = [B[0] + side[0] * wb, B[1], B[2] + side[1] * wb], d = [B[0] - side[0] * wb, B[1], B[2] - side[1] * wb]; v.push(...a, ...b, ...c, ...a, ...c, ...d); uv.push(0, i / n, 1, i / n, 1, (i + 1) / n, 0, i / n, 1, (i + 1) / n, 0, (i + 1) / n); for (let j = 0; j < 6; j++) kind.push(k); } }
  build(time, name) {
    const { v, uv, kind } = this, wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); wg.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1));
    const jets = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: { uT: time }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float kind; varying vec2 vU; varying float vK; void main() { vU = uv; vK = kind; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uT; varying vec2 vU; varying float vK; float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } void main() { float s = vU.y * 34.0 - uT * 26.0 + vK * 31.0; vec2 c = vec2(floor(vU.x * 5.0), floor(s)); float n = mix(h(c), h(c + vec2(0.0, 1.0)), fract(s)); float e = 1.0 - abs(vU.x * 2.0 - 1.0); float a = smoothstep(0.0, 0.6, e) * (0.35 + 0.65 * n) * 0.85; gl_FragColor = vec4(vec3(1.0, 0.96, 0.9) * 0.92, a);\n#include <colorspace_fragment>\n}' })); jets.name = name; jets.renderOrder = 6; return jets;
  }
}
