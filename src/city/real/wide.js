// The photoreal look for the whole city: the meshes of buildCity.js keep their geometry, their materials are replaced.
// Facades are computed per pixel: real recesses (the view ray is traced into every window), frames, blinds, lit rooms, shop fronts, signs.
// It costs no triangles, so 4000 houses stay as light as before; what sticks out of the walls near the player is in wideProps.js.
import * as THREE from 'three';
import { buildBuildingTable, buildingLayout, TPL, MARK_TEMPLATES, TABLE_W } from '../facades.js';
import { MARK_PERIOD, MOSAIC_ALONG, MOSAIC_ACROSS, G } from '../tiles.js';
import { ihash } from './hash.js';
export { ihash };
import { typeOf, typicalLook } from './types.js';
import { bakeFacades, LOW_VERT_PARS, LOW_VERT, LOW_FRAG } from './bake.js';

export const FADE = [78, 96], FADE_LOW = [44, 56];   // m from the camera: the balconies of wideProps.js give way to painted ones (they are drawn up to FADE[1] + a cell)

// The same hash in GLSL and here: both sides must agree on which bay has a balcony
const HASH = /* glsl */ `
float ihash(int a, int b, int c) { uint h = uint(a + 7) * 374761393u + uint(b + 13) * 668265263u + uint(c + 1000) * 2246822519u; h = (h ^ (h >> 13u)) * 1274126177u; h ^= h >> 16u; return float(h & 0xffffu) / 65535.0; }`;
// Real houses with a known look (data/house-looks.json) win over the hashes; index of the building -> look
let LOOKS = new Map();
const BAL = { none: 1, all: 2, even: 3 };
export const lookOf = (bi) => LOOKS.get(bi);
// photo colours are already lit; the game light adds contrast, so the paint is paler: a third towards its own grey
const mute = (hex) => { const c = new THREE.Color(hex), g = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; return '#' + c.lerp(new THREE.Color(g, g, g), 0.36).multiplyScalar(1.1).getHexString(); };
export function applyLooks(city, looks) {   // before the city is built: the style also decides the floors
  LOOKS = new Map(); city.buildings.forEach((b, i) => { const src = looks[b.id]; if (!src) return; const k = { ...src, wall: mute(src.wall) }; const s = city.styles.indexOf(k.style); if (s >= 0) b.s = s; LOOKS.set(i, k); b.look = k; }); const known = LOOKS.size;
  city.buildings.forEach((b, i) => { if (LOOKS.has(i)) return; const k = typicalLook(typeOf(b, i, city.styles), i); if (!k) return; b.s = city.styles.indexOf(k.style); if (k.wall) LOOKS.set(i, k); });
  return known;
}
// rgb: the wall; a: 0 no look, else 1 + brick + 4 * balconies (0 as hashed, 1 none, 2 all, 3 even) + 16 * walled balconies + 32 * glass ones + 64 * awnings over them
function lookTable(n) {
  const h = Math.ceil(n / TABLE_W), a = new Float32Array(TABLE_W * h * 4), c = new THREE.Color(); for (const [i, k] of LOOKS) { c.set(k.wall); a.set([c.r, c.g, c.b, 1 + (k.brick ? 1 : 0) + 4 * (BAL[k.bal] || 1) + (k.solid ? 16 : 0) + (k.glass ? 32 : 0) + (k.toldo ? 64 : 0)], i * 4); }
  const t = new THREE.DataTexture(a, TABLE_W, h, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t;
}
// roll-out awnings: the colour of the house and the balconies that have one out; the same rule in GLSL
export const TOLDOS = ['#2f6146', '#b9562a', '#a97f3c', '#6e3227', '#3f5f78', '#c9b892'].map((h) => new THREE.Color(h)), GLASS = new THREE.Color('#7f979f');
export const toldoOf = (bi) => TOLDOS[Math.min(5, Math.floor(ihash(bi, 61, 61) * 6))], toldoAt = (bi, bay, f) => ihash(bi + 60, bay, f) < 0.45;
const v3 = (c) => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
export const TOLDO_GLSL = `
const vec3 TOLDO[6] = vec3[6](${TOLDOS.map(v3).join(', ')}); const vec3 GLASS = ${v3(GLASS)};
int toldoOf(int bi) { return int(min(5.0, floor(ihash(bi, 61, 61) * 6.0))); } bool toldoAt(int bi, int bay, int f) { return ihash(bi + 60, bay, f) < 0.45; }`;
// styles: 0 ensanche, 1 classic, 2 old, 3 tower, 4 office, 5 civic
export function hasBalcony(style, bi, bay, bw) {
  if (bw < 2.2) return false; const k = LOOKS.get(bi); if (k) return k.bal === 'all' || (k.bal === 'even' && bay % 2 === 0);
  if (style === 1) return ihash(bi, 3, 3) < 0.85;
  if (style === 2) return ihash(bi, 3, 3) < 0.4;
  if (style !== 0) return false;
  const r = ihash(bi, 3, 3); return r < 0.3 || (r < 0.78 && (bay + (ihash(bi, 4, 4) < 0.5 ? 1 : 0)) % 2 === 0);
}
export const solidParapet = (style, bi) => LOOKS.has(bi) ? !!LOOKS.get(bi).solid : style === 0 && ihash(bi, 5, 5) < 0.4;

export const WALLS = ['#eadfc9', '#e6c183', '#d9b48a', '#f2ede3', '#e2cda9', '#dfa78a', '#f1eadb', '#d3cabd', '#e9c3ae', '#f4f1ea'].map((h) => new THREE.Color(h));
export const SHUTTERS = ['#6a4a31', '#7b5a3c', '#e8e2d6', '#4d5a49', '#8a7a66', '#d9d2c4'].map((h) => new THREE.Color(h));
export const wallColor = (style, bi) => (LOOKS.has(bi) ? new THREE.Color(LOOKS.get(bi).wall) : style === 5 ? new THREE.Color('#cdb48c') : style === 2 && ihash(bi, 6, 6) < 0.5 ? new THREE.Color('#efe9dc') : WALLS[Math.min(9, Math.floor(ihash(bi, 7, 7) * 10))].clone());

const VERT_PARS = /* glsl */ `
attribute float aBld; attribute vec4 aWall; attribute float aBase; uniform sampler2D uTable, uLook;
flat varying vec4 vLook; flat varying vec4 vBld; flat varying float vBi; varying vec4 vWall; varying vec3 vWPos; varying vec3 vWN; varying float vBase;`;
export const LAYOUT = /* glsl */ `
void floorsOf(inout vec4 b, float h) { float g = b.x > 1.5 && b.x < 2.5 ? 3.2 : 4.0, r = h - g - 0.9, n = floor(r / b.z + 0.5); if (b.y > g + 0.01 || r < 2.4 || n < 1.0) { b.y = max(2.4, h - 0.9); b.z = 3.0; } else { b.y = g; b.z = r / n; } }`;   // layoutAt() of buildCity.js
const VERT = /* glsl */ `
int bi = int(aBld + 0.5); vBld = texelFetch(uTable, ivec2(bi & ${TABLE_W - 1}, bi >> ${Math.log2(TABLE_W)}), 0); floorsOf(vBld, aWall.w); vLook = texelFetch(uLook, ivec2(bi & ${TABLE_W - 1}, bi >> ${Math.log2(TABLE_W)}), 0);
vBi = aBld; vWall = aWall; vBase = aBase; vWPos = position; vWN = normal;`;
const FRAG_VARY = 'flat varying vec4 vLook; flat varying vec4 vBld; flat varying float vBi; varying vec4 vWall; varying vec3 vWPos; varying vec3 vWN; varying float vBase;';
const FRAG_COMMON = /* glsl */ `
uniform sampler2D uPlaster, uBrick, uStone, uRoof, uRoom, uRoomE;
uniform vec3 uGPlaster, uGBrick, uGStone; uniform vec3 uWalls[10]; uniform vec3 uShut[6]; uniform vec3 uSunW; uniform vec2 uGlow;
${HASH}${TOLDO_GLSL}
float gRough, gMetal; vec3 gEmit, gNormal; bool gTurn;
float band(float a, float b, float x, float w) { return clamp((x - a) / w + 0.5, 0.0, 1.0) * clamp((b - x) / w + 0.5, 0.0, 1.0); }
float rect(vec4 r, vec2 p, vec2 w) { return band(r.x, r.z, p.x, w.x) * band(r.y, r.w, p.y, w.y); }
bool balconyAt(int style, int bi, int bay, float bw) {
  if (bw < 2.2) return false; if (vLook.a > 0.5) { int c = (int(vLook.a + 0.5) - 1) / 4 & 3; return c == 2 || (c == 3 && (bay & 1) == 0); } float r = ihash(bi, 3, 3);
  if (style == 1) return r < 0.85; if (style == 2) return r < 0.4; if (style != 0) return false;
  return r < 0.3 || (r < 0.78 && ((bay + (ihash(bi, 4, 4) < 0.5 ? 1 : 0)) & 1) == 0);
}`;
const FRAG_FULL = /* glsl */ `
vec3 facade() {
  int style = int(vBld.x + 0.5), k = int(vWall.z + 0.5), bi = int(vBi + 0.5);
  float gH = vBld.y, fH = vBld.z, y = vWPos.y - vBase, h = vWall.w, u = vWall.x, bw = max(vWall.y, 0.1);
  gRough = 0.92; gMetal = 0.0; gEmit = vec3(0.0); gTurn = false;
  if (vWall.z < -0.5) {   // the roof: clay tiles on the old houses, a flat terrace elsewhere
    float r = ihash(bi, 9, 9);
    if (style == 2 || (style == 1 && r < 0.5)) return texture2D(uRoof, vWPos.xz / 3.2).rgb * vec3(1.15, 1.6, 2.0);
    vec3 c = texture2D(uPlaster, vWPos.xz / 5.0).rgb * uGPlaster; vec3 t = r < 0.24 ? vec3(0.46, 0.13, 0.09) : r < 0.45 ? vec3(0.50, 0.23, 0.13) : r < 0.60 ? vec3(0.62, 0.42, 0.33) : r < 0.82 ? vec3(0.70, 0.68, 0.64) : r < 0.94 ? vec3(0.44, 0.43, 0.41) : vec3(0.36, 0.41, 0.46);   // red and clay paving of the terraces, pale and grey membranes, sheet metal
    return c * t * (0.8 + 0.3 * texture2D(uPlaster, vWPos.xz / 31.0).g / 0.373);
  }
  vec3 N = normalize(vWN), T = vec3(N.z, 0.0, -N.x), V = vWPos - cameraPosition; float dist = length(V); V /= dist;
  // does u run to the right (seen from outside) or to the left?
  float dx = dFdx(u) * dot(dFdx(vWPos), T), dy = dFdy(u) * dot(dFdy(vWPos), T); bool right = dx + dy > 0.0;
  int bay = int(floor(u / bw)); float ub = u - float(bay) * bw; if (!right) ub = bw - ub;
  vec3 rd = vec3(dot(V, T), V.y, max(0.02, -dot(V, N))), L = vec3(dot(uSunW, T), uSunW.y, dot(uSunW, N));
  vec2 w = max(vec2(fwidth(u), fwidth(y)), vec2(0.004)); vec2 gx = vec2(dFdx(u) * (right ? 1.0 : -1.0), dFdx(y)), gy = vec2(dFdy(u) * (right ? 1.0 : -1.0), dFdy(y));
  // ---- wall ----
  int cls = k & 7; bool plain = k == 0 || bw < 1.2; bool look = vLook.a > 0.5; int code = int(vLook.a + 0.5) - 1; bool brick = look && k == 0 ? false : look ? (code & 1) == 1 : style == 0 && ihash(bi, 8, 8) < 0.15;
  vec2 wp = vec2(u + ihash(bi, 1, 1) * 7.0, y); vec3 pal = uWalls[int(min(9.0, floor(ihash(bi, 7, 7) * 10.0)))], wall;
  vec3 ph = texture2D(uPlaster, wp / 2.4).rgb * uGPlaster; float big = texture2D(uPlaster, wp / 19.0 + 0.3).g / 0.373;
  if (style == 5) wall = texture2D(uStone, wp / 2.0).rgb * uGStone * vec3(1.25, 1.18, 1.1);
  else if (brick) { wall = texture2D(uBrick, wp / 1.5).rgb * uGBrick; wall = look ? vLook.rgb * 3.2 * dot(wall, vec3(0.3, 0.59, 0.11)) : wall * (0.85 + 0.3 * ihash(bi, 2, 2)); }
  else wall = ph * (look && k == 0 && (code & 1) == 1 ? vec3(0.66, 0.6, 0.51) : look ? vLook.rgb : style == 2 && ihash(bi, 6, 6) < 0.5 ? vec3(0.86, 0.81, 0.71) : pal);
  wall *= mix(1.0, clamp(big, 0.6, 1.35), 0.6) * mix(0.8, 1.0, smoothstep(0.0, 5.0, y)); /*BAKE*/
  vec3 trim = ph * vec3(0.88, 0.83, 0.72), shut = uShut[int(min(5.0, floor(ihash(bi, 10, 10) * 6.0)))], col = wall; float relief = 0.0;
  if (y < 0.7 && style != 5) col = mix(col, texture2D(uStone, wp / 2.0).rgb * uGStone, band(-1.0, 0.65, y, w.y));
  if (y < 0.0) return col; if (plain) { col *= 1.0 - 0.25 * band(h - 0.95, h - 0.8, y, w.y); return col; }
  if (y > h - 0.9) {   // parapet and the cornice under it
    float q = y - h + 0.9; col = mix(col, trim, max(band(0.0, 0.26, q, w.y), band(0.78, 1.0, q, w.y))); return col * (1.0 - 0.45 * band(-0.1, 0.05, q, w.y));
  }
  // ---- openings: r = the hole in this bay (x0, y0, x1, y1), z = its depth ----
  bool ground = y < gH; int f = ground ? -1 : int(floor((y - gH) / fH)); float yf = ground ? y : y - gH - float(f) * fH, m = bw * 0.5;
  float r1 = ihash(bi, bay, f), r2 = ihash(bi + 5, bay, f), r3 = ihash(bi + 11, bay, f), r4 = ihash(bi + 23, bay, f); vec2 p = vec2(ub, yf);
  vec4 r = vec4(0.0); float z = 0.24; int kind = 0;   // kind: 0 window, 1 shop, 2 wooden door, 3 garage, 4 glass wall
  bool bal = cls >= 2 && !ground && balconyAt(style, bi, bay, bw);
  if (ground) {
    float s = cls == 3 ? r1 * 0.634 : cls == 2 ? r1 * 1.267 : 0.6 + r1;   // the same shares as in bake.js
    int door = int(floor(ihash(bi, 12, 12) * 3.0)); if (style == 5) { s = 0.95; if ((bay & 1) == 1) return col; }
    if (cls >= 2 && style != 5 && bay % 5 == door) { kind = 2; r = vec4(m - 0.85, 0.0, m + 0.85, min(2.9, gH - 0.5)); z = 0.3; }
    else if (s < 0.38) { kind = 1; r = vec4(0.32, 0.0, bw - 0.32, max(2.2, gH - 0.95)); z = 0.36; }
    else if (s < 0.55 && bw > 2.8) { kind = 3; r = vec4(0.4, 0.0, bw - 0.4, min(2.6, gH - 0.4)); z = 0.3; }
    else r = vec4(m - 0.55, 1.15, m + 0.55, min(2.5, gH - 0.4));
  } else if (cls <= 1) { if (style == 5 || r1 > 0.72) return col; r = vec4(m - 0.55, 1.0, m + 0.55, 2.2); }
  else if (style == 1) r = vec4(m - 0.6, bal ? 0.06 : 0.5, m + 0.6, min(2.5, fH - 0.4));
  else if (style == 2) r = bal ? vec4(m - 0.5, 0.06, m + 0.5, 2.2) : vec4(m - 0.45, 0.95, m + 0.45, 2.1);
  else if (style == 3) r = vec4(0.2, 0.78, bw - 0.2, fH - 0.35);
  else if (style == 4) { kind = 4; r = vec4(0.05, 0.42, bw - 0.05, fH - 0.05); z = 0.1; }
  else if (style == 5) { if ((bay & 1) == 1) return col; r = vec4(m - 0.5, 0.4, m + 0.5, min(2.6, fH - 0.3)); z = 0.34; }
  else r = bal ? vec4(m - 1.0, 0.06, m + 1.0, 2.3) : vec4(m - 0.75, 0.95, m + 0.75, 2.3);
  // trim on the wall around it
  if (!ground && (style == 1 || style == 5)) { vec4 o = r + vec4(-0.18, -0.02, 0.18, 0.2); col = mix(col, trim, rect(o, p, w)); col *= 1.0 - 0.35 * rect(vec4(o.x, o.w, o.z, o.w + 0.07), p, w); }
  if (!ground && !bal && style != 4 && style != 3) { col = mix(col, trim, rect(vec4(r.x - 0.1, r.y - 0.1, r.z + 0.1, r.y), p, w)); col *= 1.0 - 0.3 * rect(vec4(r.x - 0.1, r.y - 0.3, r.z + 0.1, r.y - 0.1), p, w); }
  if (style != 2) { col = mix(col, trim, band(gH - 0.12, gH + 0.1, y, w.y)); col *= 1.0 - 0.35 * band(gH - 0.24, gH - 0.12, y, w.y); }
  if (style == 1 && !ground) col = mix(col, trim, 0.8 * band(-0.06, 0.06, yf, w.y));
  if (style == 1 && !ground && r2 < 0.65) {   // open wooden shutters beside the window
    float s = max(rect(vec4(r.x - 0.58, r.y, r.x - 0.03, r.w), p, w), rect(vec4(r.z + 0.03, r.y, r.z + 0.58, r.w), p, w)), sl = mix(0.72, 0.5 + 0.5 * smoothstep(0.0, 0.5, fract(p.y / 0.075)), clamp(1.2 - w.y * 20.0, 0.0, 1.0)); col = mix(col, shut * sl, s);
  }
  if (kind == 1) { vec3 st = texture2D(uStone, wp / 2.0).rgb * uGStone; float side = max(band(-1.0, r.x, p.x, w.x), band(r.z, bw + 1.0, p.x, w.x)) * band(-1.0, gH - 0.12, p.y, w.y); col = mix(col, st, side); }
  float hole = rect(r, p, w); vec3 inner = col; float rough = 0.9, metal = 0.0; vec3 em = vec3(0.0);
  if (hole > 0.0) {
    vec2 q = p + rd.xy * (z / rd.z), c = clamp(q, r.xy, r.zw); bool back = all(equal(q, c)) || dist > 160.0; q = c;
    if (!back) {   // the ray meets a side of the recess
      vec2 tt = vec2((rd.x > 0.0 ? r.z - p.x : p.x - r.x) / max(abs(rd.x), 1e-4), (rd.y > 0.0 ? r.w - p.y : p.y - r.y) / max(abs(rd.y), 1e-4)); bool sx = tt.x < tt.y;
      inner = wall * (sx ? 0.8 : rd.y > 0.0 ? 0.55 : 1.0); gNormal = sx ? -sign(rd.x) * T : vec3(0.0, -sign(rd.y), 0.0); gTurn = hole > 0.5;
    } else {
      vec2 sz = r.zw - r.xy, a = (q - r.xy) / sz; float sunIn = 1.0; if (L.z > 0.02) { vec2 e = q + L.xy * (z / L.z); sunIn = rect(r, e, max(w, vec2(0.03))); }
      vec3 frame = style == 1 || style == 2 ? mix(vec3(0.8, 0.77, 0.7), shut, step(0.5, ihash(bi, 13, 13))) : style >= 3 ? vec3(0.26, 0.27, 0.28) : mix(vec3(0.8, 0.77, 0.7), vec3(0.1, 0.05, 0.03), step(0.6, ihash(bi, 13, 13)));
      if (kind == 2) {   // panelled wood
        inner = vec3(0.075, 0.03, 0.013) * (0.8 + 0.5 * ph.g); float pn = rect(vec4(0.12, 0.25, sz.x * 0.5 - 0.1, 1.0), vec2(abs(q.x - m) , q.y), w) + rect(vec4(0.12, 1.2, sz.x * 0.5 - 0.1, 2.1), vec2(abs(q.x - m), q.y), w); inner = mix(inner * 0.55, inner * 1.5, pn); inner *= 1.0 - 0.8 * band(-0.02, 0.02, q.x - m, w.x);
        if (q.y > 2.35) { inner = vec3(0.02); em = vec3(1.0, 0.62, 0.3) * uGlow.x * 0.1 * band(2.35, r.w - 0.06, q.y, w.y); } rough = 0.5;
      } else if (kind == 3) { float sl = mix(0.8, smoothstep(0.0, 0.3, fract(q.y / 0.11)), clamp(1.2 - w.y * 14.0, 0.0, 1.0)); inner = mix(vec3(0.42, 0.43, 0.43), shut, step(0.5, r3)) * (0.55 + 0.45 * sl); rough = 0.5; metal = 0.3; }
      else if (kind == 1) {   // premises nobody has marked on the map: a closed roller shutter or plain glass, never an invented shop (real ones: shops.js)
        vec2 q2 = clamp(q + rd.xy / rd.z * 0.5, r.xy, r.zw), a2 = (q2 - r.xy) / (r.zw - r.xy); float cell = 5.0 + floor(r4 * 3.0); vec2 sc = vec2(0.24, 0.48) / (r.zw - r.xy), uvR = vec2((mod(cell, 4.0) + 0.02 + a2.x * 0.96) / 4.0, 0.01 + a2.y * 0.48);
        float bars = max(max(band(-1.0, 0.42, q.y, w.y), band(2.32, 2.4, q.y, w.y)), max(band(-1.0, r.x + 0.06, q.x, w.x), band(r.z - 0.06, bw + 1.0, q.x, w.x))); float th = (r.z - r.x) / 3.0, bx = mod(q.x - r.x + 0.03, th); bars = max(bars, clamp(0.06 / max(w.x, 0.06), 0.0, 1.0) * step(bx, max(0.06, w.x)));
        if (r3 < 0.6) { float sl = mix(0.8, smoothstep(0.0, 0.3, fract(q.y / 0.1)), clamp(1.2 - w.y * 14.0, 0.0, 1.0)); inner = mix(vec3(0.4, 0.4, 0.39), shut, step(0.35, r3)) * (0.55 + 0.45 * sl); rough = 0.5; metal = 0.3; }
        else { inner = mix(textureGrad(uRoom, uvR, gx * sc, gy * sc).rgb * 0.6, vec3(0.03, 0.028, 0.026), bars); em = textureGrad(uRoomE, uvR, gx * sc, gy * sc).rgb * uGlow.x * 0.35 * step(0.8, r3) * (1.0 - bars); rough = 0.1; }
      } else {
        bool lit = r1 < 0.3; float cell = lit ? 5.0 + floor(r2 * 3.0) : floor(r3 * 5.0); vec2 q2 = clamp(q + rd.xy / rd.z * 0.3, r.xy, r.zw), a2 = (q2 - r.xy) / sz, uvR = vec2((mod(cell, 4.0) + 0.02 + a2.x * 0.96) / 4.0, (1.0 - floor(cell / 4.0)) * 0.5 + 0.01 + a2.y * 0.48), sc = vec2(0.24, 0.48) / sz;
        inner = textureGrad(uRoom, uvR, gx * sc, gy * sc).rgb; if (lit) em = textureGrad(uRoomE, uvR, gx * sc, gy * sc).rgb * uGlow.x; rough = 0.07; metal = 0.3;
        float t = 0.065, fr = 1.0 - rect(r + vec4(t, t, -t, -t), q, w), n = kind == 4 ? 0.0 : style == 3 ? 3.0 : 2.0;
        if (n > 0.5) { float th = sz.x / n, bx = abs(mod(q.x - r.x + th * 0.5, th) - th * 0.5); fr = max(fr, clamp((0.045 - bx) / w.x + 0.5, 0.0, 1.0) * clamp(0.09 / w.x, 0.0, 1.0)); }
        if (style == 1) fr = max(fr, max(band(r.y + sz.y * 0.36, r.y + sz.y * 0.36 + 0.035, q.y, w.y), band(r.y + sz.y * 0.7, r.y + sz.y * 0.7 + 0.035, q.y, w.y)));
        float bl = kind == 4 ? 0.0 : style == 1 || style == 2 ? (r4 < 0.3 ? 1.0 : 0.0) : r4 < 0.72 ? ihash(bi + 31, bay, f) * 0.8 : 0.0, bz = band(r.w - sz.y * bl, r.w + 1.0, q.y, w.y) * step(0.01, bl);
        float sl = mix(0.8, 0.5 + 0.5 * smoothstep(0.0, 0.45, fract(q.y / 0.075)), clamp(1.2 - w.y * 20.0, 0.0, 1.0));
        inner = mix(inner, frame, fr); inner = mix(inner, shut * sl, bz); float solid = max(fr, bz); em *= 1.0 - solid; rough = mix(rough, 0.7, solid); metal *= 1.0 - solid;
        if (ground && cls >= 1) { float bar = clamp(0.02 / max(w.x, 0.02), 0.0, 1.0) * step(mod(p.x - r.x, 0.13), max(0.02, w.x)); inner *= 1.0 - bar; em *= 1.0 - bar; }   // iron bars
      }
      inner *= mix(0.5, 1.0, sunIn) * (1.0 - 0.35 * band(-0.2, 0.12, r.w - q.y, 0.1));
    }
  }
  // far away the balconies are painted: a slab, its shadow and a dark rail
  if (bal) {
    float far = smoothstep(${FADE[0].toFixed(1)}, ${FADE[1].toFixed(1)}, dist); vec4 b = vec4(max(0.05, r.x - 0.4), 0.0, min(bw - 0.05, r.z + 0.4), 1.0); bool sol = look ? (code & 16) != 0 : style == 0 && ihash(bi, 5, 5) < 0.4;
    float rail = rect(b, p, w) * far, under = rect(vec4(b.x, fH - 0.75, b.z, fH - 0.14), p, w) * far, slab = rect(vec4(b.x, fH - 0.14, b.z, fH), p, w) * far; vec3 rc = look && (code & 32) != 0 ? GLASS : sol ? wall * 1.05 : vec3(0.02); float ra = rail * (sol ? 1.0 : 0.5);
    col = mix(col, rc, ra); inner = mix(inner, rc, ra); em *= 1.0 - ra; col *= 1.0 - 0.45 * under; inner *= 1.0 - 0.45 * under; col = mix(col, trim, slab);
    if (look && (code & 64) != 0 && toldoAt(bi, bay, f)) { float a = rect(vec4(b.x, fH - 1.0, b.z, fH - 0.14), p, w) * far; col = mix(col, TOLDO[toldoOf(bi)] * mix(0.75, 1.0, step(fH - 0.85, p.y)), a); inner = mix(inner, TOLDO[toldoOf(bi)], a); em *= 1.0 - a; }
  }
  if (!ground && kind != 4) { float s = rect(vec4(r.x - 0.05, r.y - 1.4, r.z + 0.05, r.y), p, w); col *= 1.0 - 0.1 * s * smoothstep(0.35, 0.7, texture2D(uPlaster, wp * vec2(0.9, 0.06)).g); }
  gRough = mix(gRough, rough, hole); gMetal = metal * hole; gEmit = gEmit + em * hole; return mix(col, inner, hole);
}`;

const inject = (m, key, { vp = '', v = '', fp, map, more = (s) => s, uniforms }) => {
  const prev = m.onBeforeCompile, old = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); Object.assign(sh.uniforms, uniforms); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + vp).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + v); sh.fragmentShader = more(sh.fragmentShader.replace('#include <common>', '#include <common>\n' + fp).replace('#include <color_fragment>', map)); };
  m.customProgramCacheKey = () => key + (old.length < 40 ? old : ''); return m;
};

export function dressCity({ renderer, scene, city, tiles, mats, sets, tex, extra, sunDir, T, low }) {
  const styles = city.styles, gain = (n) => ({ value: sets[n].color || new THREE.Color(1, 1, 1) }), t = (n) => ({ value: sets[n].map });
  const table = buildBuildingTable(city.buildings, city.buildings.map((b) => ({ ...buildingLayout(b, styles[b.s || 0]), shutter: 0 })));
  const sun = { value: sunDir }, glow = { value: new THREE.Vector2(T.windows, T.shops) };
  const uniforms = { uTable: { value: table }, uLook: { value: lookTable(city.buildings.length) }, uPlaster: t('plaster'), uBrick: t('brick'), uStone: t('stone'), uRoof: { value: extra.roof }, uRoom: { value: tex.room.map }, uRoomE: { value: tex.room.emissiveMap }, uGPlaster: gain('plaster'), uGBrick: gain('brick'), uGStone: gain('stone'), uWalls: { value: WALLS }, uShut: { value: SHUTTERS }, uSunW: sun, uGlow: glow };
  const emit = (s) => s.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gEmit;'), Mat = low ? THREE.MeshLambertMaterial : THREE.MeshStandardMaterial;
  let facade;
  if (low) {
    const baked = bakeFacades(renderer, { pars: FRAG_COMMON + FRAG_FULL.replace('/*BAKE*/', 'wall = vec3(gWall);'), uniforms, aniso: 2 });
    facade = inject(new Mat(), 'wide-facade-low', { vp: LOW_VERT_PARS + HASH + LAYOUT, v: LOW_VERT(TABLE_W), fp: HASH + TOLDO_GLSL + LOW_FRAG(FADE_LOW), map: 'diffuseColor.rgb = facade(); gEmit += diffuseColor.rgb * uAmb;', uniforms: { ...uniforms, uUpper: { value: baked.upper }, uLower: { value: baked.lower }, uAmb: { value: T.amb } }, more: emit });
  } else facade = inject(new Mat({ roughness: 1, metalness: 1 }), 'wide-facade', {
    vp: VERT_PARS + LAYOUT, v: VERT, fp: FRAG_VARY + FRAG_COMMON + FRAG_FULL.replace('/*BAKE*/', ''), map: 'diffuseColor.rgb = facade();', uniforms,
    more: (s) => emit(s).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;').replace('#include <normal_fragment_maps>', 'if (gTurn) normal = normalize((viewMatrix * vec4(gNormal, 0.0)).xyz);'),
  });
  // ---- roads and pavements ----
  const wpos = 'vWPos = position;', macro = (n, uv) => `clamp(mix(1.0, texture2D(${n}, ${uv}).g / ${n === 'uAsphalt' ? '0.225' : '0.178'}, 0.7), 0.6, 1.4)`;
  const layer = (old, m) => { for (const k of ['polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'depthWrite']) m[k] = old[k]; return m; };
  const ground = { uAmb: { value: T.amb }, uAsphalt: t('asphalt'), uAsphaltN: { value: sets.asphalt.normalMap }, uPaving: t('paving'), uPavingN: { value: sets.paving.normalMap }, uGAsphalt: gain('asphalt'), uGPaving: gain('paving'), uGStone: gain('stone'), uStone: t('stone'), uGround: { value: tiles.ground }, uMosaic: { value: tiles.mosaic } };
  const GP = 'uniform highp sampler2DArray uGround; uniform sampler2D uAsphalt, uAsphaltN, uPaving, uPavingN, uStone, uMosaic; uniform vec3 uGAsphalt, uGPaving, uGStone; uniform float uAmb; varying vec3 vWPos; float gRough; vec3 gN;', relief = (n, uv) => (low ? 'vec3(0.0, 0.0, 1.0)' : `normalize(texture2D(${n}, ${uv}).xyz * 2.0 - 1.0)`);
  const surf = (s) => low ? s.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * uAmb;') : s.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;').replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gN.x, gN.z, -gN.y, 0.0)).xyz);');
  const PAVE = `vec3 paving(vec2 wp, float s) { gRough = 0.8; gN = ${relief('uPavingN', 'wp / s')}; return texture2D(uPaving, wp / s).rgb * uGPaving * ${macro('uPaving', 'wp / 21.0')}; }`;
  // the pale rosy slabs of the Explanada, laid in courses along the promenade
  const ex = city.plazas.find((p) => p.k === 'explanada') || { centre: [1e6, 0], axis: 0 }, expl = { uExplanada: { value: new THREE.Vector4(ex.centre[0], ex.centre[1], Math.cos(ex.axis), Math.sin(ex.axis)) } };
  const SLABS = `uniform vec4 uExplanada; vec3 slabs(vec2 wp, vec3 c) {
  vec2 d = wp - uExplanada.xy, q = vec2(d.x * uExplanada.z + d.y * uExplanada.w, -d.x * uExplanada.w + d.y * uExplanada.z); float k = (1.0 - smoothstep(262.0, 275.0, abs(q.x))) * (1.0 - smoothstep(27.0, 31.0, abs(q.y))); if (k <= 0.0) return c;
  float row = floor(q.y / 0.62); vec2 s = vec2(q.x / 1.25 + fract(row * 0.37) , q.y / 0.62), f = fract(s), w = fwidth(s); float joint = 1.0 - smoothstep(0.0, 1.0, min(min(f.x, 1.0 - f.x) * 1.25, min(f.y, 1.0 - f.y) * 0.62) / 0.014) ; joint *= clamp(1.3 - max(w.x, w.y) * 4.0, 0.0, 1.0);
  float t = fract(sin(dot(vec2(floor(s.x), row), vec2(12.9898, 78.233))) * 43758.5453); vec3 b = vec3(0.60, 0.50, 0.43) * (0.9 + 0.2 * t) * (0.55 + 0.45 * dot(c, vec3(1.0)) / max(dot(vec3(0.5), vec3(1.0)), 0.01)); return mix(c, b * (1.0 - 0.5 * joint), k); }`;
  const roads = inject(new Mat(low ? {} : { roughness: 1, envMapIntensity: 0.65 }), 'wide-roads', {
    vp: 'attribute vec4 aRoad; attribute float aTpl; varying vec4 vRoad; flat varying float vTpl; varying vec3 vWPos;', v: 'vRoad = aRoad; vTpl = aTpl; ' + wpos, uniforms: { ...ground, ...expl }, more: surf,
    fp: GP + ` varying vec4 vRoad; flat varying float vTpl; ${PAVE} ${SLABS}
vec3 road() {
  int tpl = int(vTpl + 0.5); vec2 wp = vWPos.xz; float a = abs(vRoad.y), hw = vRoad.z, w = max(fwidth(vRoad.y), 0.004);
  if (tpl == ${TPL.SIDEWALK}) {   // paving with a stone kerb; the kerb's dark road side gives it height
    vec3 c = slabs(wp, paving(wp, 2.4)); float kerb = clamp((a - hw) / w + 0.5, 0.0, 1.0) * clamp((hw + 0.24 - a) / w + 0.5, 0.0, 1.0); c = mix(c, texture2D(uStone, vRoad.xy / 2.0).rgb * uGStone * 1.2, kerb); return c * (1.0 - 0.3 * kerb * clamp((hw + 0.07 - a) / w + 0.5, 0.0, 1.0)); }
  if (tpl == ${TPL.PED}) return slabs(wp, paving(wp, 2.8) * vec3(1.12, 1.05, 0.98));
  if (tpl == ${TPL.COBBLE}) { gRough = 0.75; gN = vec3(0.0, 0.0, 1.0); return pow(texture(uGround, vec3(wp / 2.0, ${G.COBBLE}.0)).rgb, vec3(2.2)) * vec3(0.62, 0.55, 0.47) * ${macro('uPaving', 'wp / 13.0')}; }
  gN = ${relief('uAsphaltN', 'wp / 3.0')}; vec3 c = texture2D(uAsphalt, wp / 3.0).rgb * uGAsphalt * ${macro('uAsphalt', 'wp / 25.0')}; float wear = ${low ? '0.95' : 'texture2D(uAsphalt, wp / 1.3).g / 0.225'}; gRough = 0.78;
  c *= 1.0 - 0.18 * smoothstep(1.0, 0.0, abs(abs(vRoad.y) - hw * 0.5) / 0.55); c *= mix(1.0, 0.72, clamp((a - hw + 0.4) / 0.4, 0.0, 1.0) * step(0.5, hw));
  float mk = 0.0; if (tpl >= 1 && tpl <= 6) mk = texture(uGround, vec3(vRoad.x / ${MARK_PERIOD}.0, vRoad.y / vRoad.z * 0.5 + 0.5, ${G.M2W2 - 1}.0 + float(tpl))).a * vRoad.w; else if (tpl == ${TPL.ZEBRA}) mk = texture(uGround, vec3(vRoad.y, vRoad.x, ${G.ZEBRA}.0)).a;
  mk *= clamp(wear * 1.3 - 0.35, 0.0, 0.92); gRough = mix(gRough, 0.6, mk); return mix(c, vec3(0.72, 0.71, 0.66), mk);
}`, map: 'diffuseColor.rgb = road();' });
  const plazas = inject(new Mat(low ? {} : { roughness: 1, envMapIntensity: 0.8 }), 'wide-plazas', {
    vp: 'attribute float aKind; flat varying float vKind; varying vec3 vWPos;', v: 'vKind = aKind; ' + wpos, more: surf,
    uniforms: { ...ground, ...expl },
    fp: GP + ` flat varying float vKind; ${PAVE} ${SLABS}
vec3 plaza() { vec2 wp = vWPos.xz; vec3 c = slabs(wp, paving(wp, 2.8) * vec3(1.12, 1.05, 0.98));
  if (vKind > 0.5 && vKind < 1.5) { vec2 d = wp - uExplanada.xy, q = vec2(d.x * uExplanada.z + d.y * uExplanada.w, -d.x * uExplanada.w + d.y * uExplanada.z); c = pow(texture2D(uMosaic, q / vec2(${MOSAIC_ALONG}.0, ${MOSAIC_ACROSS}.0)).rgb, vec3(1.25)); c = mix(vec3(dot(c, vec3(0.33))), c, 0.75) * 0.72 + 0.03; c *= ${macro('uPaving', 'wp / 9.0')}; gRough = 0.36; gN = vec3(0.0, 0.0, 1.0); } return c; }`, map: 'diffuseColor.rgb = plaza();' });
  Object.assign(mats, { facade, roads, plazas });
  // ---- ground, parks, sea: the light materials with a photo in them ----
  const wide = { uGrass: { value: extra.grass }, uEarth: { value: extra.earth }, uRock: { value: extra.rock }, uPaving: t('paving'), uGPaving: gain('paving'), ...expl }, wv = 'varying vec3 vWPos; varying vec3 vWN;', wn = 'vWPos = position; vWN = normal;', gp = 'uniform sampler2D uGrass, uEarth, uRock, uPaving; uniform vec3 uGPaving; varying vec3 vWPos; varying vec3 vWN; ' + SLABS;
  // the beach of the Postiguet: sand along its shore line (city.json, sea), wet and dark at the water
  const SAND = `float bseg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; float t = dot(p - a, d) / dot(d, d); return t < 0.0 ? 1e3 : length(p - a - d * min(t, 1.0)); }
float park(vec2 p) { vec2 q = smoothstep(vec2(392.0, -470.0), vec2(404.0, -458.0), p) * (1.0 - smoothstep(vec2(600.0, -124.0), vec2(612.0, -112.0), p)); vec2 f = smoothstep(vec2(-672.0, -812.0), vec2(-660.0, -800.0), p) * (1.0 - smoothstep(vec2(-350.0, -470.0), vec2(-338.0, -458.0), p)); vec2 a = p - vec2(1145.8, -941.9), w = vec2(dot(a, vec2(0.7266, -0.687)), dot(a, vec2(0.687, 0.7266))); float m = smoothstep(-250.0, -235.0, w.x) * (1.0 - smoothstep(218.0, 226.0, w.x)) * smoothstep(-66.0, -58.0, w.y), g = smoothstep(100.0, 108.0, w.y) * step(1080.0, p.x) * step(p.y, -480.0); return max(max(q.x * q.y, f.x * f.y), max(m, g)); }   // the Ereta park and the hill of San Fernando, the slopes round Plaza Mar 2: earth, no paving
vec3 beach(vec2 p, vec3 c, float y) { if (p.x < 600.0 || p.y > 236.0) return c; float d = min(bseg(p, vec2(649.0, 212.0), vec2(848.0, -24.0)), bseg(p, vec2(840.0, -14.0), vec2(1016.0, -188.0))); if (d > 78.0) return c;
  float g = texture2D(uEarth, p / 2.7).g / 0.178, b = texture2D(uEarth, p / 31.0).g / 0.178; return mix(vec3(0.6, 0.5, 0.36) * (0.72 + 0.18 * g + 0.12 * b) * mix(0.55, 1.0, smoothstep(-0.75, 0.15, y)), c, smoothstep(76.0, 78.0, d)); }\n`;
  const earth = `vec2 wp = vWPos.xz; float big = texture2D(uEarth, wp / 47.0).g / 0.178, st = smoothstep(0.82, 0.62, normalize(vWN).y); vec3 e = texture2D(uEarth, wp / 5.0).rgb * vec3(1.0, 1.35, 1.9);`;
  // phones: the paved town needs two look-ups, only the slopes blend earth and rock
  const LOW_GROUND = `vec2 wp = vWPos.xz; vec4 gd = vec4(dFdx(wp), dFdy(wp)); vec3 gn = normalize(vWN); float big = texture2D(uEarth, wp / 47.0).g / 0.178, town = (1.0 - smoothstep(36.0, 52.0, vWPos.y)) * smoothstep(0.93, 0.965, gn.y) * (1.0 - park(wp)); vec3 gc = vec3(0.0);
if (town < 1.0) gc = mix(textureGrad(uEarth, wp / 5.0, gd.xy / 5.0, gd.zw / 5.0).rgb * vec3(1.0, 1.35, 1.9), textureGrad(uRock, vec2(wp.x + wp.y, vWPos.y * 1.3 + wp.x * 0.3) / 16.0, gd.xy / 16.0, gd.zw / 16.0).rgb * vec3(1.7, 2.2, 3.4), smoothstep(0.82, 0.62, gn.y)) * clamp(0.45 + 0.55 * big, 0.6, 1.25);
if (town > 0.0) gc = mix(gc, textureGrad(uPaving, wp / 3.4, gd.xy / 3.4, gd.zw / 3.4).rgb * uGPaving * vec3(1.3, 1.5, 1.8) * clamp(0.5 + 0.5 * big, 0.65, 1.2), town); diffuseColor.rgb = beach(wp, slabs(wp, gc), vWPos.y);`;
  let sea = null; const seen = new Set();
  scene.traverse((o) => {
    if (!o.isMesh) return; const n = o.name;
    if (/^(buildings |far-buildings)/.test(n)) o.material = facade; else if (/^roads /.test(n)) o.material = layer(o.material, roads); else if (/^plazas /.test(n)) o.material = layer(o.material, plazas);
    else if (n === 'balconies') o.visible = false; else if (/^curb skirts/.test(n)) { o.receiveShadow = true;   // lit like the ground they belong to, so the aprons do not stand out
      o.geometry.attributes.normal.array.fill(0); for (let i = 1; i < o.geometry.attributes.normal.array.length; i += 3) o.geometry.attributes.normal.array[i] = 1;
      if (!seen.has(o.material)) { seen.add(o.material); o.material.color.set(0xffffff); inject(o.material, 'wide-skirts', { vp: wv, v: wn, fp: gp, uniforms: wide, map: 'diffuseColor.rgb = vec3(0.4, 0.38, 0.35);', more: (s) => s.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;') }); o.material.needsUpdate = true; }
    } else if (n === 'walls') inject(o.material, 'wide-walls', { vp: wv, v: wn, fp: 'uniform sampler2D uPlaster; uniform vec3 uGPlaster; varying vec3 vWPos; varying vec3 vWN;', uniforms: { uPlaster: t('plaster'), uGPlaster: gain('plaster') },   // garden and retaining walls
      map: 'vec3 wa = abs(vWN); vec2 wp = wa.y > 0.7 ? vWPos.xz : vec2(wa.z > wa.x ? vWPos.x : vWPos.z, vWPos.y); diffuseColor.rgb *= texture2D(uPlaster, wp * 0.42).rgb * uGPlaster * 0.75 * clamp(mix(1.0, texture2D(uPlaster, vec2(wp.x * 0.07, wp.y * 0.11)).g / 0.373, 1.3), 0.5, 1.25);' });
    else if (n === 'sea') sea = o;
    else if (/^ground/.test(n) && !seen.has(o.material)) { seen.add(o.material); inject(o.material, 'wide-ground', { vp: wv, v: wn, fp: gp + SAND, uniforms: wide, map: low ? LOW_GROUND : `${earth} vec3 rk = texture2D(uRock, vec2(wp.x + wp.y, vWPos.y * 1.3 + wp.x * 0.3) / 16.0).rgb * vec3(1.7, 2.2, 3.4) * clamp(texture2D(uRock, vec2(wp.x - wp.y, vWPos.y) / 61.0).g / 0.085, 0.55, 1.5); vec3 gr = texture2D(uGrass, wp / 3.0).rgb * vec3(2.0, 3.4, 5.0); e = mix(e, gr, smoothstep(0.95, 1.3, big) * 0.5 * smoothstep(3.0, 20.0, vWPos.y)); e = mix(e, rk, st) * clamp(0.45 + 0.55 * big, 0.6, 1.25); float town = (1.0 - smoothstep(36.0, 52.0, vWPos.y)) * smoothstep(0.93, 0.965, normalize(vWN).y) * (1.0 - park(wp)); diffuseColor.rgb = mix(e, texture2D(uPaving, wp / 3.4).rgb * uGPaving * vec3(1.3, 1.5, 1.8) * clamp(0.5 + 0.5 * big, 0.65, 1.2), town); diffuseColor.rgb = beach(wp, slabs(wp, diffuseColor.rgb), vWPos.y);` }); o.material.needsUpdate = true; }
    else if (/^parks/.test(n) && !seen.has(o.material)) { seen.add(o.material); inject(o.material, 'wide-parks', { vp: wv, v: wn, fp: gp, uniforms: wide, map: `${earth} vec3 g = texture2D(uGrass, wp / 2.6).rgb * vec3(0.95, 3.7, 4.2) * clamp(0.4 + 0.6 * texture2D(uGrass, wp / 17.0).g / 0.048, 0.6, 1.5); diffuseColor.rgb = mix(g, e * 0.7, 0.6 * smoothstep(1.12, 1.4, big));` }); o.material.needsUpdate = true; }
  });
  const time = { value: 0 };
  if (sea) {   // small waves from the plaster relief, moving; the sky comes from the environment by the angle
    const old = sea.material; sea.material = inject(new Mat({ color: 0x0b4a42, depthWrite: true, ...(low ? {} : { roughness: 0.2, metalness: 0 }) }), 'wide-sea', { vp: 'varying vec3 vWPos;', v: wpos, fp: 'uniform sampler2D uWave; uniform float uTime; uniform vec3 uSkyLow; varying vec3 vWPos; vec3 gN;', uniforms: { uWave: { value: sets.plaster.normalMap }, uTime: time, uSkyLow: { value: new THREE.Color(T.sea) } },
      map: 'vec2 wp = vWPos.xz; vec2 wv = (texture2D(uWave, wp / 9.0 + vec2(uTime * 0.02, uTime * 0.013)).xy + texture2D(uWave, wp / 23.0 - vec2(uTime * 0.012, uTime * 0.017)).xy - 1.0) * 1.6; float far = length(vWPos - cameraPosition); wv *= clamp(60.0 / far, 0.12, 1.0); gN = normalize(vec3(wv.x, 1.0, wv.y)); vec3 V = normalize(cameraPosition - vWPos); float fr = pow(1.0 - max(dot(gN, V), 0.0), 4.0);',
      more: (s) => s.replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += uSkyLow * (0.12 + 0.75 * fr);') });
    if (!low) sea.material.envMapIntensity = 0; old.dispose();
  }
  return { tick: (dt) => { time.value += dt; } };
}
