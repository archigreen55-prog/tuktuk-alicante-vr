// The light facades of phones: every kind of window, balcony door and ground floor is drawn once at the start by the full facade
// shader of wide.js into two texture arrays; on the street a wall pixel is then one look-up instead of a traced window.
// rgb = what is not wall (or the light of a lit window), a = 0.5..1 how much of the wall colour, 0.5..0 how much light.
import * as THREE from 'three';
import { ihash, hasBalcony } from './wide.js';

const UP = 256, DOWN = 512, SETS = 3, VAR = 4;   // px of a cell; colour sets (frames, shutters) and variants (rooms, blinds) in a set
// first layer of each style: [plain window, balcony door]; styles 3-5 have no balconies
export const LAYERS = (() => { const L = { win: [], bal: [], n: 0 }; for (let s = 0; s < 6; s++) { L.win[s] = L.n; L.n += SETS * VAR; } for (let s = 0; s < 3; s++) { L.bal[s] = L.n; L.n += SETS * VAR; } L.back = L.n; L.n += VAR; return L; })();
export const GROUND = { door: 0, garage: 4, window: 7, shut: 10, n: 14 };
export const SIZES = [[3.3, 3.05], [3.0, 3.4], [2.8, 3.0], [3.4, 3.05], [3.2, 3.4], [3.0, 3.8]], GROUND_SIZE = [3.4, 4.0], WALL = 0.8, LIGHT = 2;

export function bakeFacades(renderer, { pars, uniforms, aniso }) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...uniforms, uBld: { value: new THREE.Vector4() }, uCell: { value: new THREE.Vector4() }, uKind: { value: 2 }, uBi: { value: 0 }, uGlass: { value: 0 } },
    vertexShader: 'out vec2 vQ; void main() { vQ = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float; precision highp int; in vec2 vQ; layout(location = 0) out vec4 oCol; uniform vec4 uBld, uCell; uniform float uKind, uBi, uGlass;
vec4 vBld, vWall, vLook = vec4(0.0); float vBi, vBase, gWall; vec3 vWPos, vWN;
#define texture2D texture
${pars}
void main() {   // uCell = bay, floor, bay width, floor height
  vBld = uBld; vBi = uBi; vBase = 0.0; vWN = vec3(0.0, 0.0, 1.0); float y0 = uCell.y < 0.0 ? 0.0 : uBld.y + uCell.y * uBld.z;
  vWall = vec4((uCell.x + vQ.x) * uCell.z, uCell.z, uKind, 60.0); vWPos = vec3(vWall.x, y0 + vQ.y * uCell.w, 0.0);
  gWall = ${WALL.toFixed(1)}; vec3 a = facade(); gWall = 0.0; vec3 b = facade(); vec3 e = gEmit; float m = clamp((a.g - b.g) / ${WALL.toFixed(1)}, 0.0, 1.0), l = clamp(max(e.r, max(e.g, e.b)) * 1.4, 0.0, 1.0);
  if (gRough < 0.3 && l < 0.05) b += mix(vec3(0.03, 0.028, 0.03), vec3(0.2, 0.17, 0.17), smoothstep(0.1, 0.9, vQ.y + (vQ.x - 0.5) * 0.4)) * uGlass;   // the sky in the glass
  oCol = vec4(mix(b, e / ${LIGHT.toFixed(1)}, l), l > 0.05 ? 0.5 - 0.5 * l : 0.5 + 0.5 * m);
}` });
  mat.uniforms.uSunW = { value: new THREE.Vector3(-0.42, 0.45, 0.79) }; delete mat.uniforms.uTable; delete mat.uniforms.uLook;
  const scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), cam = new THREE.PerspectiveCamera(); quad.frustumCulled = false; scene.add(quad);
  const array = (size, n) => new THREE.WebGLArrayRenderTarget(size, size, n, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: aniso, colorSpace: THREE.SRGBColorSpace });
  const upper = array(UP, LAYERS.n), lower = array(DOWN, GROUND.n), old = renderer.getRenderTarget(), xr = renderer.xr.enabled; renderer.xr.enabled = false;
  const draw = (rt, layer, last, { style, bi, bay, f, kind, size, gH }) => {
    const u = mat.uniforms; u.uBld.value.set(style, gH, size[1], 0); u.uCell.value.set(bay, f, size[0], size[1]); u.uKind.value = kind; u.uBi.value = bi; u.uGlass.value = 0.35 + 0.65 * ihash(bi, 77, bay);
    cam.position.set((bay + 0.5) * size[0], (f < 0 ? 0 : gH + f * size[1]) + size[1] * 0.45, 48); cam.updateMatrixWorld(true);
    rt.texture.generateMipmaps = last || layer === 0; renderer.setRenderTarget(rt, layer); renderer.render(scene, cam);   // the mip levels are made once, after the last layer
  };
  // a house and a bay whose hashes give what is wanted: the same rules as in facade()
  const find = (ok, seed) => { for (let bi = seed * 211 + 1; bi < seed * 211 + 4000; bi++) for (let bay = 0; bay < 6; bay++) if (ok(bi, bay)) return { bi, bay }; return { bi: seed, bay: 0 }; };
  const cells = [];
  const bays = (style, bal, first) => { for (let set = 0; set < SETS; set++) for (let v = 0; v < VAR; v++) { const lit = v === 0; cells.push([upper, first + set * VAR + v, { style, kind: 2, size: SIZES[style], gH: 4, f: 1, ...find((bi, bay) => hasBalcony(style, bi, bay, 3) === bal && Math.floor(ihash(bi, 10, 10) * SETS) === set && (ihash(bi, bay, 1) < 0.3) === lit && (style !== 5 || bay % 2 === 0) && (style !== 1 || (ihash(bi + 5, bay, 1) < 0.65) === (v !== 2)), 1 + first + set * VAR + v) }]); } };
  for (let s = 0; s < 6; s++) bays(s, false, LAYERS.win[s]); for (let s = 0; s < 3; s++) bays(s, true, LAYERS.bal[s]);
  for (let v = 0; v < VAR; v++) cells.push([upper, LAYERS.back + v, { style: 0, kind: 1, size: SIZES[0], gH: 4, f: 1, ...find((bi, bay) => ihash(bi, bay, 1) < 0.7 && (ihash(bi, bay, 1) < 0.3) === (v === 0), 300 + v) }]);
  const door = (bi) => Math.floor(ihash(bi, 12, 12) * 3), S = GROUND_SIZE, g = (first, n, kind, ok) => { for (let v = 0; v < n; v++) cells.push([lower, first + v, { style: v % 3, kind, size: S, gH: S[1], f: -1, ...find(ok, 400 + first + v) }]); };
  g(GROUND.door, 4, 2, (bi, bay) => bay % 5 === door(bi)); g(GROUND.garage, 3, 2, (bi, bay) => bay % 5 !== door(bi) && ihash(bi, bay, -1) > 0.31 && ihash(bi, bay, -1) < 0.42);
  g(GROUND.window, 3, 2, (bi, bay) => bay % 5 !== door(bi) && ihash(bi, bay, -1) > 0.5); for (let v = 0; v < 4; v++) g(GROUND.shut + v, 1, 2, (bi, bay) => bay % 5 !== door(bi) && ihash(bi, bay, -1) < 0.29 && (v < 2 ? ihash(bi + 11, bay, -1) < 0.6 && ihash(bi + 11, bay, -1) > 0.35 * v : v === 2 ? ihash(bi + 11, bay, -1) > 0.6 && ihash(bi + 11, bay, -1) < 0.8 : ihash(bi + 11, bay, -1) > 0.8));
  cells.forEach(([rt, layer, o], i) => draw(rt, layer, !cells[i + 1] || cells[i + 1][0] !== rt, o));
  renderer.setRenderTarget(old); renderer.xr.enabled = xr; mat.dispose(); quad.geometry.dispose();
  return { upper: upper.texture, lower: lower.texture };
}

// The light material. What belongs to the whole house is worked out per corner, a pixel needs one hash and two look-ups.
// The balcony rule is that of the full shader (wideProps.js puts the real balconies in the same bays).
const list = (l) => `int[6](${[0, 1, 2, 3, 4, 5].map((i) => l[i] ?? 0).join(', ')})`;
export const LOW_VERT_PARS = /* glsl */ `
attribute float aBld; attribute vec4 aWall; attribute float aBase; uniform sampler2D uTable, uLook; uniform vec3 uWalls[10];
flat varying vec4 vHouse; flat varying vec3 vTint; flat varying ivec4 vCode; varying vec4 vWall; varying vec3 vWPos; varying vec3 vWN;`;
export const LOW_VERT = (w) => /* glsl */ `
int bi = int(aBld + 0.5); vec4 bld = texelFetch(uTable, ivec2(bi & ${w - 1}, bi >> ${Math.log2(w)}), 0); floorsOf(bld, aWall.w); int style = int(bld.x + 0.5); float rb = ihash(bi, 3, 3), rr = ihash(bi, 9, 9);
int skin = style == 5 ? 2 : style == 0 && ihash(bi, 8, 8) < 0.15 ? 1 : 0;   // 0 plaster, 1 brick, 2 stone
vTint = style == 2 && ihash(bi, 6, 6) < 0.5 ? vec3(0.86, 0.81, 0.71) : uWalls[int(min(9.0, floor(ihash(bi, 7, 7) * 10.0)))]; if (skin == 1) vTint = vec3(0.85 + 0.3 * ihash(bi, 2, 2)); if (skin == 2) vTint = vec3(1.25, 1.18, 1.1);
if (aWall.z < -0.5) { skin = style == 2 || (style == 1 && rr < 0.5) ? 3 : 0; vTint = skin == 3 ? vec3(1.15, 1.6, 2.0) : rr < 0.45 ? vec3(0.42, 0.24, 0.16) : vec3(0.42, 0.39, 0.35); }
int bal = style == 1 ? (rb < 0.85 ? 1 : 0) : style == 2 ? (rb < 0.4 ? 1 : 0) : style != 0 ? 0 : rb < 0.3 ? 1 : rb < 0.78 ? (ihash(bi, 4, 4) < 0.5 ? 3 : 2) : 0; bool solid = style == 0 && ihash(bi, 5, 5) < 0.4; int more = 0; vec4 look = texelFetch(uLook, ivec2(bi & ${w - 1}, bi >> ${Math.log2(w)}), 0);
if (look.a > 0.5) { int c = int(look.a + 0.5) - 1; bal = max(0, ((c / 4) & 3) - 1); solid = (c & 16) != 0; more = ((c >> 5) & 3) << 8; if (aWall.z > -0.5) { skin = c & 1; vTint = skin == 1 ? look.rgb * 3.2 : look.rgb; if (skin == 1 && int(aWall.z + 0.5) == 0) { skin = 0; vTint = vec3(0.66, 0.6, 0.51); } } }
if (aWall.y < 2.2) bal = 0;   // balconies: 0 none, 1 every bay, 2 even bays, 3 odd bays
int set = int(ihash(bi, 10, 10) * ${(SETS - 0.01).toFixed(2)}) * ${VAR}; vCode = ivec4(style, skin | (bal << 2) | (int(floor(ihash(bi, 12, 12) * 3.0)) << 4) | (solid ? 64 : 0) | (look.a > 0.5 ? 128 : 0) | more, ${list(LAYERS.win)}[style] + set, ${list(LAYERS.bal)}[style] + set);
vHouse = vec4(bld.y, bld.z, aBase, aBld); vWall = aWall; vWPos = position; vWN = normal;`;
export const LOW_FRAG = (fade) => /* glsl */ `
uniform sampler2D uPlaster, uBrick, uStone, uRoof; uniform vec3 uGPlaster, uGBrick, uGStone; uniform highp sampler2DArray uUpper, uLower; uniform float uAmb; vec3 gEmit;
flat varying vec4 vHouse; flat varying vec3 vTint; flat varying ivec4 vCode; varying vec4 vWall; varying vec3 vWPos; varying vec3 vWN;
vec3 facade() {
  gEmit = vec3(0.0); bool roof = vWall.z < -0.5; int skin = vCode.y & 3; float y = vWPos.y - vHouse.z, h = vWall.w, u = vWall.x, bw = max(vWall.y, 0.1); vec2 wp = roof ? vWPos.xz * 0.35 : vec2(u, y) * 0.42;
  vec3 wall = (skin == 0 ? texture2D(uPlaster, wp).rgb * uGPlaster : skin == 1 ? texture2D(uBrick, wp * 1.6).rgb * uGBrick : skin == 2 ? texture2D(uStone, wp * 1.2).rgb * uGStone : texture2D(uRoof, wp).rgb); if (skin == 1 && vCode.y >= 128) wall = vec3(dot(wall, vec3(0.3, 0.59, 0.11))); wall *= vTint;   // brick of a known house: its own colour
  vec2 du = vec2(dFdx(u), dFdy(u)), dy = vec2(dFdx(y), dFdy(y)); vec2 T = vec2(vWN.z, -vWN.x); bool right = du.x * dot(dFdx(vWPos.xz), T) + du.y * dot(dFdy(vWPos.xz), T) > 0.0;
  if (roof) return wall;
  float gH = vHouse.x, fH = vHouse.y; wall *= 0.8 + 0.2 * clamp(y * 0.2, 0.0, 1.0);
  wall *= clamp(mix(1.0, texture2D(uPlaster, vec2(u * 0.09 + vHouse.w * 0.37, y * 0.035)).g / 0.373, 0.85), 0.62, 1.25);   // rain streaks and old repairs: the same photo, stretched
  if (skin != 2 && y < 0.62) wall = mix(texture2D(uStone, vec2(u, y) * 0.5).rgb * uGStone * vec3(0.8, 0.77, 0.72), wall * 0.6, step(0.58, y));   // a stone foot along the pavement
  int k = int(vWall.z + 0.5), style = vCode.x;
  if (y < 0.0) return wall; if (k == 0 || bw < 1.2) { float s = (y - gH) / fH, e = abs(s - floor(s + 0.5)) * fH; return wall * (1.0 - 0.25 * step(h - 0.95, y)) * (1.0 - 0.16 * smoothstep(0.09, 0.05, e) * step(gH - 0.2, y)); }   // a blank wall shows where the floors are
  if (y > h - 0.9) return mix(wall, vec3(0.62, 0.58, 0.5), step(h - 0.12, y));
  int cls = k & 7, bay = int(floor(u / bw)); if (style == 5 && (bay & 1) == 1) return wall;
  bool ground = y < gH; float fy = ground ? y / gH : (y - gH) / fH, fl = floor(fy); int f = ground ? -1 : int(fl);
  uint q = uint(int(vHouse.w) * 31 + bay * 7 + 11) * 374761393u + uint(f + 9) * 668265263u; q = (q ^ (q >> 13u)) * 1274126177u; q ^= q >> 16u; float r1 = float(q & 1023u) / 1023.0; int r2 = int((q >> 10u) & 3u), r3 = 1 + r2 % 3;
  vec2 size = vec2(right ? bw : -bw, ground ? gH : fH), gx = vec2(du.x, dy.x) / size, gy = vec2(du.y, dy.y) / size; vec3 at = vec3(u / bw - float(bay), fy - fl, 0.0); if (!right) at.x = 1.0 - at.x;
  int bc = (vCode.y >> 2) & 3; bool bal = !ground && cls >= 2 && (bc == 1 || (bc >= 2 && ((bay + bc) & 1) == 0)); vec4 t;
  if (ground) {
    int l = ${GROUND.window} + r2 % 3; if (cls >= 2 && style != 5) { if (bay % 5 == ((vCode.y >> 4) & 3)) l = ${GROUND.door} + r2; else if (r1 < (cls == 3 ? 0.6 : 0.3)) l = ${GROUND.shut} + r2; else if (bw > 2.8 && r1 < (cls == 3 ? 0.867 : 0.434)) l = ${GROUND.garage} + r2 % 3; }
    at.z = float(l); t = textureGrad(uLower, at, gx, gy);
  } else {
    if (cls <= 1) { if (style == 5 || r1 > 0.72) return wall; at.z = float(${LAYERS.back} + (r1 < 0.2 ? 0 : r3)); } else at.z = float((bal ? vCode.w : vCode.z) + (r1 < 0.3 ? 0 : r3));
    t = textureGrad(uUpper, at, gx, gy);
  }
  float a = t.a * 2.0 - 1.0; vec3 col = a < 0.0 ? vec3(0.0) : t.rgb + wall * a; gEmit = t.rgb * max(0.0, -a) * ${LIGHT.toFixed(1)};
  if (bal) {   // far away the balconies are painted
    float far = clamp((distance(vWPos, cameraPosition) - ${fade[0].toFixed(1)}) / ${(fade[1] - fade[0]).toFixed(1)}, 0.0, 1.0) * step(abs(at.x - 0.5) * bw, 1.35), yf = at.y * fH; bool sol = (vCode.y & 64) != 0; float rail = step(yf, 0.95) * far * (sol ? 1.0 : 0.5);
    col = mix(col, (vCode.y & 256) != 0 ? GLASS : sol ? wall : vec3(0.02), rail); gEmit *= 1.0 - rail; col = mix(col, vec3(0.62, 0.58, 0.5), step(fH - 0.14, yf) * far) * (1.0 - 0.45 * far * step(fH - 0.75, yf) * step(yf, fH - 0.14));
    if ((vCode.y & 512) != 0 && yf > fH - 1.0 && yf < fH - 0.14 && toldoAt(int(vHouse.w + 0.5), bay, f)) { col = mix(col, TOLDO[toldoOf(int(vHouse.w + 0.5))] * (yf < fH - 0.85 ? 0.75 : 1.0), far); gEmit *= 1.0 - far; }
  }
  return col;
}`;
