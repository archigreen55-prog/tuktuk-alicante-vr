// The first picture of the game (0.89.0): while the files come and the city is built, an avenue grows behind the logo: the mosaic of the Explanada, its palms, the castle,
// the houses along it. It is the very place where the tuk-tuk stands on the title, drawn with the camera of the live title (src/main.js, titleView), from the same map: at the
// end the headlamp of the logo flashes and the drawn avenue is the real one, palm by palm and wave by wave (src/ui/titleScreen.js).
// The logo itself and its place on the screen (window.__boot.stand) are in index.html: they stand before this file has come. Everything here moves by transform and opacity
// only, so it goes on growing while the main thread is busy with the city.
export const VIEW = { d: 8, eye: 1.45, lamp: 0.8 };   // m: from the camera to the headlamp, the height of the camera and of the headlamp
const PALM = 'M-9 0c2-141 13-215 17-286-2-1-4-2-5-4q-36 6-68 29-13 11-25 27 4-7 7-13-12 10-23 22 24-43 51-62 19-19 38-20 3 0 7 0-14-6-27-5-6 1-12 3-1 1-1 1 1 0 1 0-21 7-40 34 22-49 47-56 10-24 21-25 15 0 32 48c1 0 1 0 2 0q-6-57-11-57-2 0-5 19 3-37 7-37 4 0 10 75c0 0 0 0 0 0 1 0 1 0 1 0q11-64 20-64 5 1 10 22 9-7 17-7 21 1 39 49-17-28-35-29-9-1-18 5 1 0 1 1-1-1-1-1-10 5-20 18 17-13 33-12 32 2 60 61-36-48-78-40 42 5 77 77-43-55-96-63c-1 2-3 4-5 5 0 26-1 52-3 82-3 52-6 115-4 204z';
const HILL = 'M0 420l60-38 70-49 70-65 65-76 35-61 35-23h10v-36h17v-11h10v11h12v-32h8v10h7v-10h8v10h7v-10h8v10h7v-10h8v10h7v-10h8v27h34v-12h10v12h12v-12h10v17l67 4v-13h12v15h12v11l51 12 50 38 55 53 55 61 55 61 60 57 65 49z';
// Along the avenue, seen from the camera at the point [235.06, -0.65] of the promenade (data/city.json, plaza 'explanada'), m: how far to the right, how far away the nearest stands
const ROWS = [[4.85, 8.1], [-4.75, 9.2], [11.85, 10.9], [-9.45, 8.9]], STEP = 7;   // the four rows of palms
const HOUSES = [[200, 233, 32], [165, 179, 38], [142, 165, 44], [124, 136, 38], [114, 124, 14], [89, 114, 41], [60, 84, 26], [33, 60, 32], [6, 31, 29]], FRONT = 25.8;   // from, to, height; the fronts of the houses
const EDGE = [-10.4, 11.4], PHASE = 0.36, WAVE = (side) => 0.45 * Math.sin((-side - 0.65) / 6 * Math.PI * 2), BANDS = ['#2149e0', '#3763f5', '#1432b4', '#3763f5'];   // the mosaic: bands of 1 m, as in src/city/tiles.js

const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const cut = (n) => +n.toFixed(1), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// the parts of the drawing for a screen of w x h with the headlamp at (x, y), m pixels per metre there: [the share of the loading at which it appears, html]
function parts({ w, h, x, y, m }) {
  const { d: D, eye, lamp } = VIEW, sky = y - (eye - lamp) * m, at = (d) => m * D / d, X = (side, d) => x + side * at(d), Y = (up, d) => sky + (eye - up) * at(d), P = (side, up, d) => `${cut(X(side, d))} ${cut(Y(up, d))}`, out = [];
  const add = (when, cls, [a, b, c, d], body) => out.push([when, `<svg class="${cls}" style="left:${cut(a)}px;top:${cut(b)}px;width:${cut(c - a)}px;height:${cut(d - b)}px" viewBox="${[a, b, c - a, d - b].map(cut).join(' ')}">${body}</svg>`]);
  // the castle on its hill, over the end of the avenue
  { const W = h >= w ? w * 1.05 : Math.min(w * 0.62, h * 1.9), H = W * 0.42, a = x - W / 2, b = sky + 4 - H; add(0.34, 'up', [a, b, a + W, sky + 4], `<path fill="#3d69fa" transform="translate(${cut(a)} ${cut(b)}) scale(${(W / 1000).toFixed(4)})" d="${HILL}"/>`); }
  // the mosaic; beyond 34 m its bands are thinner than a pixel
  { const cam = PHASE + 244, first = Math.ceil(cam - 34), last = Math.floor(cam - eye * m * D / (h - sky) * 0.98) + 1, a = Math.max(EDGE[0], (0 - x) / at(3)), b = EDGE[1];
    let s = `<path fill="#1b42da" d="M0 ${cut(sky)}H${w}V${h}H0z"/><path fill="#2e59ee" d="M${P(EDGE[0], 0, 400)}L${P(b, 0, 400)}L${P(b, 0, 33)}L${P(EDGE[0], 0, 33)}z"/>`;
    for (let k = first; k <= last; k++) { const line = (n) => Array.from({ length: 41 }, (_, i) => { const far = cam - n, lo = Math.max(EDGE[0], -x / at(Math.max(far, 1)) - 1), hi = Math.min(b, (w - x) / at(Math.max(far, 1)) + 1), side = lo + (hi - lo) * i / 40; return P(side, 0, Math.max(0.6, far - WAVE(side))); }); s += `<path fill="${BANDS[((k % 4) + 4) % 4]}" d="M${line(k).join('L')}L${line(k + 1).reverse().join('L')}z"/>`; }
    add(0, 'floor', [0, sky, w, h], s); }
  // the houses on the right: a front with its windows, every third of them lit
  HOUSES.forEach(([from, to, H], i) => {
    const right = Math.min(X(FRONT, Math.max(from, 7)), w + 40), left = X(FRONT, to); if (left > w + 4) return;
    const near = FRONT * m * D / (right - x), floors = Math.round(H / 3.6), bays = Math.max(2, Math.round((to - from) / 3.4)), wide = (to - from) / bays, dark = [], lit = [];
    for (let r = 0; r < floors; r++) for (let n = 0; n < bays; n++) { const a = to - (n + 0.28) * wide, b = a - wide * 0.44, up = r * H / floors + (r ? 0.7 : 0), tall = r ? 2 : 2.7; if (b < near || Y(up, a) < 0) continue; ((r * 7 + n * 13 + i * 5) % 11 < 4 ? lit : dark).push(`M${P(FRONT, up, a)}L${P(FRONT, up, b)}L${P(FRONT, up + tall, b)}L${P(FRONT, up + tall, a)}z`); }
    add(0.4 + 0.42 * i / 8, 'up', [left, Math.max(-h * 0.3, Y(H, near)), right, Y(0, near)], `<path fill="${mix('#1c43dc', '#2f5cf5', clamp(from / 150))}" d="M${P(FRONT, 0, to)}L${P(FRONT, 0, near)}L${P(FRONT, H, near)}L${P(FRONT, H, to)}z"/><path fill="#1636bf" d="${dark.join('')}"/><path fill="#ffc229" d="${lit.join('')}"/>`);
  });
  // the palms: the far ones of all rows are one drawing
  const all = ROWS.flatMap(([side, d0], r) => Array.from({ length: 24 }, (_, k) => ({ side, d: d0 + STEP * k, r, k }))).filter((p) => Math.abs(X(p.side, p.d) - w / 2) < w / 2 + 3.2 * at(p.d)).sort((a, b) => b.d - a.d);
  const palm = ({ side, d, r, k }) => { const s = at(d) / 47 * (0.94 + ((k * 7 + r * 3) % 5) * 0.03), u = at(d), px = X(side, d), by = Y(0, d), c = mix(r > 1 ? '#1636be' : '#0f2a9c', '#2c57ee', Math.sqrt(clamp((d - 10) / 90)));
    return `<use href="#ts-palm" fill="${c}" transform="translate(${cut(px)} ${cut(by)}) scale(${((k + r) % 2 ? -s : s).toFixed(3)} ${s.toFixed(3)})"/>${d < 60 ? `<path fill="${c}" d="M${cut(px - u)} ${cut(by + 0.1 * u)}q${cut(-0.12 * u)} ${cut(-0.5 * u)} ${cut(0.3 * u)} ${cut(-0.62 * u)}q${cut(0.3 * u)} ${cut(-0.34 * u)} ${cut(0.68 * u)} ${cut(-0.26 * u)}q${cut(0.5 * u)} ${cut(-0.1 * u)} ${cut(0.72 * u)} ${cut(0.24 * u)}q${cut(0.42 * u)} ${cut(0.14 * u)} ${cut(0.3 * u)} ${cut(0.64 * u)}q${cut(-u)} ${cut(0.26 * u)} ${cut(-2 * u)} 0z"/>` : ''}`; };
  const far = all.filter((p) => p.d > 60), near = all.filter((p) => p.d <= 60);
  if (far.length) add(0.08, 'up', [0, sky - 8.5 * at(60), w, Y(0, 60)], far.map(palm).join(''));
  near.forEach((p, i) => { const u = at(p.d), px = X(p.side, p.d), by = Y(0, p.d); add(0.1 + 0.26 * i / near.length, 'up', [px - 3 * u, by - 8.6 * u, px + 3 * u, by + 0.3 * u], palm(p)); });
  return out;
}

// box: the element to draw into; stand(): the numbers of the screen for parts()
export function createPoster({ box, stand }) {
  let list = [], share = 0, drawn = '';
  function draw() {
    const S = stand(), key = [S.w, S.h].join(); if (key === drawn || !S.w) return; const first = !drawn; drawn = key; list = parts(S);
    box.innerHTML = `<svg width="0" height="0"><symbol id="ts-palm" overflow="visible"><path d="${PALM}"/></symbol></svg>` + list.map((p) => p[1]).join('');
    [...box.children].slice(1).forEach((e, i) => { list[i][2] = e; if (!first && list[i][0] <= share) e.classList.add('on', 'now'); });   // turned round: what stood there stands
    if (first) grow(share);
  }
  // everything up to this share of the loading; over: ms, the parts then come one after another (the main thread will be busy so long)
  function grow(to, over = 0) {
    if (to < share && drawn) return; const from = share; share = Math.max(share, to);
    const fresh = list.filter((p) => p[2] && p[0] <= share && !p[2].classList.contains('on'));
    fresh.forEach((p, i) => { p[2].style.transitionDelay = `${Math.round(over ? over * clamp((p[0] - from) / (share - from)) : Math.min(i * 70, 700))}ms`; p[2].classList.add('on'); });
  }
  draw(); addEventListener('resize', draw);
  return { grow, draw, drop() { removeEventListener('resize', draw); box.remove(); list = []; } };
}

// drawn as soon as this file is here, before the rest of the game: src/ui/titleScreen.js goes on with it
const boot = typeof window !== 'undefined' && window.__boot, box = boot && document.querySelector('#overlay .ts-art');
export const poster = box ? createPoster({ box, stand: boot.stand }) : null;
if (poster) { boot.grow = poster.grow; poster.grow(boot.share); }
