// The paint shop of the tuk-tuk (0.26.0): ONE material for the whole vehicle (one draw call), with everything per vertex:
//   aShine  0 = cloth and rubber, 0.3-0.5 = lacquer (reflects at a glancing angle, like real paint), 1 = chrome
//   aGlow   0 = no, 1 = headlight, 2 = tail light (always a little, full when braking)
//   aPart   0 = fixed, 1 = the front wheel (rolls and steers), 2 = the rear wheels (roll), 3 = the front hub (steers only), 4 / 5 = the fore / hind legs of the reindeer (swing)
//   aSlot   0 = as it is, 1 = body paint, 2 = lower body paint, 3 = roof, 4 = rims (the garage repaints these); stuffs drawn by the shader, see stuff(): 5 = a cushion
//           quilted in diamonds, 6 = a back quilted the same way, 7 = chequer plate, 8 = canvas with folds, 9 = the tread of a tyre
//   aPedal  0..1 the brake pedal and the toe on it
// The livery is drawn by the shader from the place on the body, so it follows every curve and costs no geometry.
// The reflection is a small drawn street (sky, warm houses with windows, asphalt), not scene.environment: that would turn the city's walls into mirrors.
import * as THREE from 'three';

let cube = null;
export function streetCube() {
  if (cube) return cube;
  const S = 64, side = (seed) => {
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, S / 2); sky.addColorStop(0, '#7fb0e6'); sky.addColorStop(0.7, '#d9e6ef'); sky.addColorStop(1, '#fff0d4'); g.fillStyle = sky; g.fillRect(0, 0, S, S / 2);
    const road = g.createLinearGradient(0, S / 2, 0, S); road.addColorStop(0, '#6d655c'); road.addColorStop(1, '#2d2b2a'); g.fillStyle = road; g.fillRect(0, S / 2, S, S / 2);
    let x = 0, r = seed; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    while (x < S) { const w = 7 + rnd() * 9, h = 7 + rnd() * 11; if (rnd() > 0.2) { g.fillStyle = ['#b98f66', '#d2b48c', '#8f6f58', '#c9a27a'][Math.floor(rnd() * 4)]; g.fillRect(x, S / 2 - h, w, h + 1); g.fillStyle = 'rgba(40,34,34,.6)'; for (let y = S / 2 - h + 2; y < S / 2 - 3; y += 4) for (let u = x + 1.5; u < x + w - 1; u += 3) g.fillRect(u, y, 1.4, 2); } x += w; }
    return c;
  };
  const flat = (a, b) => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 4, 32, 32, 46); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, S, S); return c; };
  cube = new THREE.CubeTexture([side(11), side(23), flat('#5f97d8', '#7fb0e6'), flat('#1c1b1b', '#2d2b2a'), side(37), side(51)]);
  cube.colorSpace = THREE.SRGBColorSpace; cube.generateMipmaps = true; cube.minFilter = THREE.LinearMipmapLinearFilter; cube.needsUpdate = true;
  return cube;
}
// another look of the city may give its own reflection (a cube texture) and its strength; every tuk-tuk follows
export const REFLECTION = { map: { value: null }, power: { value: 1 } };
const reflection = () => { if (!REFLECTION.map.value) REFLECTION.map.value = streetCube(); return REFLECTION; };

const LIVERY = { none: 0, stripes: 1, checker: 2, flames: 3, ua: 4, bluewhite: 4 };

// dims: { hubFront, hubRear: Vector3, pedalHinge: Vector3, rear: z of the back wall, front: z of the nose }
export function shineMaterial(dims) {
  const env = reflection();
  const u = {
    uSpin: { value: 0 }, uGait: { value: 0 }, uPulse: { value: new THREE.Color(0, 0, 0) }, uSteer: { value: 0 }, uPedal: { value: 0 }, uBrake: { value: 0 }, uLivery: { value: 0 }, uLa: { value: new THREE.Color(1, 1, 1) }, uLb: { value: new THREE.Color(0, 0, 0) },
    uEnv: env.map, uEnvPower: env.power, uHubF: { value: dims.hubFront }, uHubR: { value: dims.hubRear }, uHinge: { value: dims.pedalHinge }, uEnds: { value: new THREE.Vector2(dims.front, dims.rear) }, uRoof: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x888888, shininess: 60 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute float aShine; attribute float aGlow; attribute float aPart; attribute float aSlot; attribute float aPedal;
uniform float uSpin, uSteer, uPedal, uGait; uniform vec3 uHubF, uHubR, uHinge;
varying float vShine; varying float vGlow; varying float vSlot; varying vec3 vBody; varying vec3 vBodyN; varying vec3 vAt;
vec3 rx(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
vec3 ry(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }
vec3 turn(vec3 v) { if (aPart > 3.5) return rx(v, uGait * sin(uSpin + (aPart > 4.5 ? 2.6 : 0.0) + position.x * 2.5)); if (aPart > 2.5) return ry(v, uSteer); if (aPart > 1.5) return rx(v, uSpin); if (aPart > 0.5) return ry(rx(v, uSpin), uSteer); return rx(v, aPedal * uPedal); }`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvBodyN = objectNormal; if (aPart + aPedal > 0.001) objectNormal = turn(objectNormal);')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vShine = aShine; vGlow = aGlow; vSlot = aSlot; vBody = position;
if (aPart + aPedal > 0.001) { vec3 o = aPart > 4.5 ? uHubR : aPart > 2.5 || (aPart > 0.5 && aPart < 1.5) ? vec3(sign(position.x) * uHubF.x, uHubF.yz) : aPart > 1.5 ? vec3(0.0, uHubR.yz) : uHinge; transformed = o + turn(transformed - o); }
vAt = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform samplerCube uEnv; uniform float uEnvPower, uBrake, uLivery; uniform vec3 uLa, uLb, uPulse, uHubF, uHubR; uniform vec2 uEnds; uniform vec4 uRoof; uniform mat3 normalMatrix;
varying float vShine; varying float vGlow; varying float vSlot; varying vec3 vBody; varying vec3 vBodyN; varying vec3 vAt;
float inside(float v, float a, float b) { float w = fwidth(v) + 1e-4; return smoothstep(a - w, a + w, v) * (1.0 - smoothstep(b - w, b + w, v)); }
// px: m of the body in a pixel; the relief turns the normal n, c is the colour
void stuff(inout vec3 c, inout vec3 n, float px) {
  vec3 p = vBody, g = vec3(0.0); float clear = 1.0 - smoothstep(0.005, 0.018, px);
  if (vSlot < 6.5) {   // diamonds 6.75 x 10 cm: a pillow in each, a dark groove, a light thread
    vec3 up = vSlot < 5.5 ? vec3(0.0, 1.0, -1.0) : vec3(0.0, 1.04, 0.0); vec2 q = vec2(p.x / 0.0675, dot(p, up) / 0.1), d = vec2(q.x + q.y, q.x - q.y), s = sin(3.14159 * d), e = 3.14159 * cos(3.14159 * d) * sign(s) * abs(s.yx);
    g = 0.0045 * clear * vec3((e.x + e.y) / 0.0675, up.yz * (e.x - e.y) / 0.1);
    vec2 l = abs(fract(d + 0.5) - 0.5) / 17.9; float m = min(l.x, l.y), w = max(0.0015, px * 0.6);
    c *= 1.0 - 0.4 * clear * (1.0 - smoothstep(0.001, 0.012, m)); c = mix(c, min(c * 2.8 + 0.09, 1.0), 0.85 * 0.0015 / w * (1.0 - smoothstep(w * 0.6, w * 1.6, m)));
  } else if (vSlot < 7.5) {   // raised bars, each across its neighbours
    vec2 q = vec2(p.x + p.z, p.x - p.z) / 0.046, i = floor(q), f = fract(q) - 0.5; bool odd = mod(i.x + i.y, 2.0) > 0.5; if (odd) f = f.yx;
    vec2 a = abs(f) / vec2(0.46, 0.14); float d = 1.0 - a.x * a.x - a.y, up = smoothstep(0.0, 0.4, d); vec2 e = d > 0.0 && d < 0.4 ? -sign(f) * vec2(a.x * 0.12, 0.4) * clear : vec2(0.0); if (odd) e = e.yx;
    g = vec3(e.x + e.y, 0.0, e.x - e.y); c *= mix(1.0, 0.84 + 0.34 * up, clear);
  } else if (vSlot < 8.5) {   // long folds, bent by slower waves; short ones along the front hem
    const vec3 A = vec3(15.0, 8.0, 19.0), B = vec3(-7.0, 13.0, 5.0), C = vec3(-34.0, 26.0, 11.0), D = vec3(9.0, -6.0, 17.0); float s = dot(p, B), t = dot(p, D), much = 0.55 + 0.45 * sin(dot(p, vec3(2.9, 4.1, -2.3)));
    g = much * (0.0066 * cos(dot(p, A) + 2.2 * sin(s)) * (A + 2.2 * cos(s) * B) + 0.0034 * cos(dot(p, C) + 1.9 * sin(t)) * (C + 1.9 * cos(t) * D));
    g.x += 0.34 * exp(-max(0.0, p.z + 0.47) / 0.07) * cos(p.x * 120.0 + 2.5 * sin(p.x * 21.0)); g *= 1.0 - smoothstep(0.02, 0.05, px);
  } else {   // three grooves round it, cuts across
    vec2 v = p.yz - (p.z < 0.0 ? uHubF.yz : uHubR.yz); float r = p.z < 0.0 ? uHubF.y : uHubR.y, k = p.x / 0.0356, rib = abs(fract(k) - 0.5), cut = fract(atan(v.x, v.y) * r / 0.021 + floor(k) * 0.37);
    c *= 1.0 - 0.8 * clear * smoothstep(r - 0.009, r - 0.004, length(v)) * max(smoothstep(0.42, 0.45, rib), 0.75 * (1.0 - smoothstep(0.13, 0.19, cut)));
  }
  vec3 bn = normalize(vBodyN); n = normalize(n - normalMatrix * (g - bn * dot(g, bn)));
}
vec3 livery(vec3 c) {
  bool roof = vSlot > 2.5; vec3 p = vBody; float ends = smoothstep(0.55, 0.75, abs(normalize(vBodyN).z)), sides = 1.0 - ends;
  if (uLivery < 1.5) {
    if (roof) return mix(c, uLa, inside(abs(p.x), 0.08, 0.26));
    return mix(c, uLa, max(ends * inside(abs(p.x), 0.07, 0.2), sides * inside(p.y, 0.55, 0.63)));
  }
  if (roof && uLivery < 3.5) return c;
  if (uLivery < 2.5) {
    float along = mix(p.z, p.x, step(0.5, ends)); float q = mod(floor(along * 10.0) + floor(p.y * 10.0), 2.0);
    return mix(c, mix(uLa, uLb, q), inside(p.y, 0.5, 0.7));
  }
  if (uLivery < 3.5) {
    float z = (p.z - uEnds.x) / (uEnds.y - uEnds.x), w = 0.5 + 0.5 * sin(p.z * 9.0 + sin(p.z * 4.0) * 1.6), h = (1.05 - z) * 0.5, y = p.y - 0.4;
    float f = h * (0.35 + 0.65 * w) * sides + ends * 0.3 * (0.5 + 0.5 * cos(p.x * 26.0));
    c = mix(c, vec3(0.9, 0.09, 0.02), 1.0 - smoothstep(f - 0.004, f + 0.004, y)); c = mix(c, vec3(1.0, 0.36, 0.02), 1.0 - smoothstep(f * 0.66 - 0.004, f * 0.66 + 0.004, y));
    return mix(c, vec3(1.0, 0.75, 0.1), 1.0 - smoothstep(f * 0.34 - 0.004, f * 0.34 + 0.004, y));
  }
  return roof ? mix(uLb, uLa, 1.0 - smoothstep(-0.004, 0.004, p.x)) : mix(uLb, uLa, smoothstep(0.606, 0.614, p.y));
}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (uLivery > 0.5 && vSlot > 0.5 && vSlot < 3.5) diffuseColor.rgb = livery(diffuseColor.rgb);')
      .replace('#include <specularmap_fragment>', 'float specularStrength = vShine;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 wide = fwidth(vBody); if (vSlot > 4.5) stuff(diffuseColor.rgb, normal, length(wide));`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
if (uRoof.x > 0.0 && vBody.y < uRoof.y - 0.1) {   // the shade of its own roof: half its width, its height, from z to z
  vec3 to = directionalLights[0].direction * normalMatrix; vec2 h = vBody.xz + to.xz * (uRoof.y - vBody.y) / max(to.y, 0.05); float soft = 0.02 + 0.03 * (uRoof.y - vBody.y);
  float shade = 0.62 * step(0.05, to.y) * smoothstep(0.0, soft, uRoof.x - abs(h.x)) * smoothstep(0.0, soft, h.y - uRoof.z) * smoothstep(0.0, soft, uRoof.w - h.y); reflectedLight.directDiffuse *= 1.0 - shade; reflectedLight.directSpecular *= 1.0 - shade;
}
#endif`)
      .replace('#include <envmap_fragment>', `if (vShine > 0.01) {
  vec3 look = normalize(vAt - cameraPosition), wn = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
  float chrome = smoothstep(0.7, 0.9, vShine), edge = pow(1.0 - clamp(-dot(look, wn), 0.0, 1.0), 4.0);
  vec3 mirror = textureCube(uEnv, reflect(look, wn)).rgb * uEnvPower;
  outgoingLight = mix(outgoingLight, mirror * mix(vec3(1.0), diffuseColor.rgb * 1.15, chrome), clamp(vShine * mix(0.16 + 0.84 * edge, 0.72 + 0.28 * edge, chrome), 0.0, 0.95));
}
{ vec3 q = normalize(vAt - cameraPosition), w = normalize((vec4(normal, 0.0) * viewMatrix).xyz); outgoingLight += uPulse * (0.25 + 0.9 * pow(1.0 - abs(dot(q, w)), 2.0)); }   // a thing was taken: the edges light up
if (vGlow > 0.5) outgoingLight += diffuseColor.rgb * (vGlow < 1.5 ? 0.7 : 0.35 + 1.5 * uBrake);`);
  };
  m.customProgramCacheKey = () => 'tuktuk shine';
  m.userData.u = u;
  return { material: m, u, setLivery(id, a, b) { u.uLivery.value = LIVERY[id] || 0; if (a != null) u.uLa.value.set(a); if (b != null) u.uLb.value.set(b); } };
}

// the windscreen: almost clear, with the street and the sky in it at a glancing angle; only its outer face is drawn, so the view from the seat stays clean
export function glassMaterial() {
  const env = reflection(), m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uEnv = env.map; sh.uniforms.uEnvPower = env.power;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; varying vec3 vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (modelMatrix * vec4(position, 1.0)).xyz; vWn = mat3(modelMatrix) * normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform samplerCube uEnv; uniform float uEnvPower; varying vec3 vAt; varying vec3 vWn;')
      .replace('#include <opaque_fragment>', 'vec3 look = normalize(vAt - cameraPosition), wn = normalize(vWn); float e = pow(1.0 - abs(dot(look, wn)), 3.0);\ngl_FragColor = vec4(textureCube(uEnv, reflect(look, wn)).rgb * uEnvPower, (0.2 + 0.6 * e) * opacity);');
  };
  m.customProgramCacheKey = () => 'tuktuk glass';
  return m;
}

let shade = null;
// the soft shadow under the vehicle: without it the wheels seem to float
export function contactShadow(w, l) {
  if (!shade) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(7px)'; g.fillStyle = '#000'; g.fillRect(14, 16, 36, 96);
    if (!g.filter || g.filter === 'none') { g.clearRect(0, 0, 64, 128); g.scale(1, 2); const r = g.createRadialGradient(32, 32, 8, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.6, 'rgba(0,0,0,.7)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
    shade = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shade, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  m.name = 'tuktuk shadow'; m.renderOrder = 1; return m;
}
