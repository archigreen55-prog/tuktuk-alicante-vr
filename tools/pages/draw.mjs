// The drawings of the pages, all of them SVG made by code: the floor plan of the basilica, the crown that comes down, the waves of the Explanada, the doors.
const f = (n) => +n.toFixed(1);
// a soft line through the points (Catmull-Rom)
export function soft(P, k = 6) {
  let d = `M${f(P[0][0])} ${f(P[0][1])}`;
  for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c; d += `C${f(b[0] + (c[0] - a[0]) / k)} ${f(b[1] + (c[1] - a[1]) / k)} ${f(c[0] - (e[0] - b[0]) / k)} ${f(c[1] - (e[1] - b[1]) / k)} ${f(c[0])} ${f(c[1])}`; }
  return d;
}

// ---- the plan: ten units are a metre, the altar is at the top. The sizes are those of the room in the game (src/city/real/basilica.js)
const A = 5.8, L = 6, V0 = 0.6, T = 0.9, C = 3.5, APSE = [[-5.8, 31.6], [-4.7, 34.4], [-1.9, 36.6], [1.9, 36.6], [4.7, 34.4], [5.8, 31.6]];
const X = (e) => f((e + 13) * 10), Y = (v) => f((38.4 - v) * 10), pt = ([e, v]) => `${X(e)} ${Y(v)}`;
const box = (e0, e1, v0, v1) => `M${pt([e0, v0])}L${pt([e1, v0])}L${pt([e1, v1])}L${pt([e0, v1])}Z`;
export function plan({ stops, others, t }) {
  const bays = [0, 1, 2, 3, 4].map((i) => V0 + L * (i + 0.5)); let floor = `M${pt([-A, 0])}L${pt([A, 0])}${[...APSE].reverse().map((p) => `L${pt(p)}`).join('')}Z` + box(-1.5, 1.5, -1.4, 0.2);
  for (const v of bays) for (const s of [-1, 1]) { const e = (a, b) => (s < 0 ? [-b, -a] : [a, b]); floor += box(...e(A - 0.1, A + T + 0.1), v - 2.1, v + 2.1) + box(...e(A + T, A + T + C), v - 2.6, v + 2.6); }
  floor += box(10.1, 11.3, 14.6, 16.6) + box(11.2, 16.2, 12.9, 18.3);
  let ribs = ''; for (const v of bays) ribs += `M${pt([-A, v - 3])}L${pt([A, v + 3])}M${pt([A, v - 3])}L${pt([-A, v + 3])}M${pt([-A, v + 3])}L${pt([A, v + 3])}`; ribs += `M${pt([-A, V0])}L${pt([A, V0])}`; for (const p of APSE) ribs += `M${pt([0, 31.8])}L${pt(p)}`;
  const way = soft([[0, -7.6], [0.2, -5.6], [4.2, -4.2], [8.4, -3.2], [4.6, -2.2], [0.4, -0.6], [-1.4, 2.4], [-3.7, 4.6], [-3.9, 9], [-3.9, 15], [-4, 20.5], [-3.4, 27], [0, 32.6], [3.4, 27.4], [4.6, 22.8], [8.6, 21.6], [4.9, 19.8], [4.6, 14.9], [7.4, 13.2], [4.7, 10.8], [4.1, 6.5], [3.9, 2.2]].map(([e, v]) => [X(e), Y(v)]), 5.2);
  const n = stops.map((s, i) => `<a href="#stop-${i + 1}" data-stop="${i + 1}" aria-label="${i + 1}. ${s.name.replace(/"/g, '')}"><circle class="b" cx="${X(s.at[0])}" cy="${Y(s.at[1])}" r="15.4" fill="#fff"/><circle class="r" cx="${X(s.at[0])}" cy="${Y(s.at[1])}" r="12.8" fill="#c6281e"/><text x="${X(s.at[0])}" y="${f(Y(s.at[1]) + 5.8)}">${i + 1}</text></a>`).join('');
  return `<svg viewBox="0 0 300 478" role="group" aria-label="${t.planAlt}"><path d="${floor}" fill="none" stroke="#10263c" stroke-width="17" stroke-linejoin="miter"/><path d="${floor}" fill="#fff"/><path d="${ribs}" fill="none" stroke="#d8c6ab" stroke-width="1.6"/>`
    + `<path d="${way}" fill="none" stroke="#c6281e" stroke-width="3.4" stroke-linecap="round" stroke-dasharray=".1 7"/>${others.map(([e, v]) => `<circle cx="${X(e)}" cy="${Y(v)}" r="3.1" fill="#10263c"/>`).join('')}`
    + `<g font-family="Alegreya Sans,system-ui,sans-serif" font-size="16" font-weight="800" text-anchor="middle"><g fill="#fff">${n}</g><text x="${X(0)}" y="${Y(-8.4) + 4}" fill="#10263c" font-size="14">${t.square}</text></g></svg>`;
}

// ---- the crown: on the left what he sees, on the right the wall cut open, with him walking up to it. page.js moves both by one number
const crownShape = '<path d="M-26 0L-33 -29L-17 -16L0 -37L17 -16L33 -29L26 0Q0 8 -26 0Z" fill="#ffc531"/><path d="M-27 -6Q0 2 27 -6" fill="none" stroke="#b97e08" stroke-width="3"/><g fill="#ffc531" stroke="#b97e08" stroke-width="1.5"><circle cx="-33" cy="-31" r="4.2"/><circle cx="0" cy="-40" r="4.8"/><circle cx="33" cy="-31" r="4.2"/></g>';
export function crownSee() {
  let shell = ''; for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12); shell += `M180 122L${f(180 - Math.cos(a) * 92)} ${f(112 - Math.sin(a) * 92)}`; }
  let rays = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 78 : 92; rays += `M${f(180 + Math.cos(a) * 52)} ${f(150 + Math.sin(a) * 52)}L${f(180 + Math.cos(a) * r)} ${f(150 + Math.sin(a) * r)}`; }
  let stones = ''; for (let y = 34; y < 330; y += 42) { stones += `M0 ${y}H360`; for (let x = (y / 42 | 0) % 2 ? 30 : 0; x < 360; x += 60) stones += `M${x} ${y}V${y + 42}`; }
  return `<svg class="see" viewBox="0 0 360 330" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="360" height="330" fill="#e6d2ae"/><path d="${stones}" stroke="#d6bf98" stroke-width="2" fill="none"/>`
    + '<path d="M58 330V112A122 122 0 0 1 302 112V330Z" fill="#f1e2c6"/><path d="M88 330V112A92 92 0 0 1 272 112V330Z" fill="#6d563b"/>' + `<path d="${shell}" stroke="#87704f" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M50 128H92M268 128H310" stroke="#cdb489" stroke-width="12"/>`
    + `<g data-rays opacity="0"><path d="${rays}" stroke="#ffc531" stroke-width="4" stroke-linecap="round"/></g>`
    + '<path d="M180 146C156 146 148 167 149 186C150 199 144 207 131 215C107 231 100 268 94 330H266C260 268 253 231 229 215C216 207 210 199 211 186C212 167 204 146 180 146Z" fill="#e3d6c0"/><path d="M131 215C118 226 112 262 110 330M229 215C242 226 248 262 250 330M149 214C139 246 137 290 134 330M211 214C221 246 223 290 226 330" stroke="#c4b397" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + '<path d="M180 154C163 154 157 169 158 184C159 200 168 210 180 210C192 210 201 200 202 184C203 169 197 154 180 154Z" fill="#b8a684"/><path d="M180 160C169 160 164 171 165 183C166 197 173 206 180 206C187 206 194 197 195 183C196 171 191 160 180 160Z" fill="#fbf6ec"/><path d="M170 181Q173 184 176 181M184 181Q187 184 190 181M180 184V191M176 197Q180 199 184 197" stroke="#a8946f" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    + '<path d="M160 214C150 246 148 290 146 330H214C212 290 210 246 200 214C188 223 172 223 160 214Z" fill="#fbf6ec"/><path d="M168 282C166 300 165 316 164 330M192 282C194 300 195 316 196 330M180 286V330" stroke="#d9ccb4" stroke-width="3" fill="none"/>'
    + '<path d="M142 268C150 249 164 247 176 255L178 274C166 286 148 287 142 268ZM218 268C210 249 196 247 184 255L182 274C194 286 212 287 218 268Z" fill="#efe5d2"/><path d="M171 268L177 231Q180 226 183 231L189 268Q180 277 171 268Z" fill="#fff"/><path d="M180 231V270" stroke="#c4b397" stroke-width="1.8"/>'
    + `<g data-crown transform="translate(180 70)">${crownShape}</g></svg>`;
}
export function crownWalk() {
  return '<svg class="cut" viewBox="0 0 468 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="468" height="330" fill="#0a64b4"/><path d="M372 0H468V330H372Z" fill="#e6d2ae"/><path d="M372 46H404Q418 46 418 62V168H372Z" fill="#6d563b"/><path d="M364 168H424V178H364ZM364 34H424V46H364Z" fill="#f1e2c6"/><path d="M372 226H390V300H372Z" fill="#5b3a2a"/><path d="M364 214H396V226H364Z" fill="#f1e2c6"/><rect y="300" width="468" height="30" fill="#decbb2"/>'
    + '<path d="M392 120C386 120 384 125 385 131C382 139 379 150 379 168H405C405 150 402 139 399 131C400 125 398 120 392 120Z" fill="#fbf6ec"/><g transform="translate(410 81) scale(.36)">' + crownShape + '</g>'
    + '<path data-ray d="M40 266L414 111" stroke="#fff" stroke-width="2.4" stroke-dasharray="7 6" fill="none"/><circle data-hit cx="414" cy="111" r="5" fill="#fff"/>'
    + '<g data-man transform="translate(40 300)"><path data-leg1 d="M0 -17L5 0" stroke="#10263c" stroke-width="5" stroke-linecap="round"/><path data-leg2 d="M0 -17L-5 0" stroke="#10263c" stroke-width="5" stroke-linecap="round"/><rect x="-6" y="-31" width="12" height="17" rx="5" fill="#ffc531"/><rect x="-10" y="-30" width="7" height="12" rx="3" fill="#c6281e"/><circle cx="1" cy="-37" r="6" fill="#f3c9a0"/><path d="M-5.4 -38A6.4 6.4 0 0 1 7.4 -38.6L-5 -37Z" fill="#10263c"/></g></svg>';
}

// ---- the paving of the Explanada: red, black and cream waves, one tile of a background
export function waves(from = '#fff') {
  const W = 290, H = 58, band = (y, h, c) => { const up = [], dn = []; for (let i = 0; i <= 24; i++) { const x = W * i / 24, s = Math.sin(i / 24 * Math.PI * 2) * 9; up.push(`${f(x)} ${f(y + s)}`); dn.unshift(`${f(x)} ${f(y + h + s)}`); } return `<path fill="${c}" d="M${up.join('L')}L${dn.join('L')}Z"/>`; };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${from}"/>${band(10, 60, '#f3e7d3')}${band(10, 11, '#b5291f')}${band(30, 11, '#22262b')}${band(50, 14, '#decbb2')}<rect y="56" width="${W}" height="2" fill="#decbb2"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%22/g, "'")}")`;
}

export const doorOpen = '<svg width="46" height="58" viewBox="0 0 46 58" aria-hidden="true"><path d="M3 58V20A17 17 0 0 1 37 20V58Z" fill="#ffc531"/><path d="M3 58V20C3 12 7 6 13 4L15 8V56Z" fill="#0a64b4"/><path d="M3 58V20A17 17 0 0 1 37 20V58" fill="none" stroke="#10263c" stroke-width="4"/><circle cx="11.5" cy="35" r="1.8" fill="#fff"/></svg>';
export const doorShut = '<svg width="46" height="58" viewBox="0 0 46 58" aria-hidden="true"><path d="M3 58V20A17 17 0 0 1 37 20V58Z" fill="#c6281e"/><path d="M20 4V58" stroke="#10263c" stroke-width="3"/><path d="M3 58V20A17 17 0 0 1 37 20V58" fill="none" stroke="#10263c" stroke-width="4"/><circle cx="15" cy="35" r="1.9" fill="#fff"/><circle cx="25" cy="35" r="1.9" fill="#fff"/></svg>';
