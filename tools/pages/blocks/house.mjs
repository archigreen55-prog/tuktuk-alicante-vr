import { nb, sec, head, esc } from './kit.mjs';
// A theatre seen from its stage: every seat is a light. The curtain opens by a button; a name from the ticket lights its own seats.
// page.block: { seats: { patio, platea, club, palco, corrido, anfi, prosc } } (how many); words: zones[id] = [name in English, where, note], open, close, all
const F = 640, EYE = 3, MID = 318, CZ = 18.5, R0 = 6.5, P = (x, h, d) => [500 + F * x / d, MID - F * (h - EYE) / d, d];
// a point of the horseshoe: a half circle at the back, two straight sides towards the stage; u from -1 (left end) to 1, near: how close the ends come, o: how far outside the front row
const shoe = (u, near, o = 0) => { const S = CZ - near, A = Math.PI * R0 / 2, s = Math.abs(u) * (S + A), q = R0 + o, k = Math.sign(u); if (s > A) return [k * q, CZ - (s - A)]; const t = s / R0; return [k * Math.sin(t) * q, CZ + Math.cos(t) * q]; };
const row = (n, h, near, u0, u1, o = 0) => Array.from({ length: n }, (_, k) => { const [x, d] = shoe(u0 + (u1 - u0) * (k + 0.5) / n, near, o); return P(x, h, d); });
const tier = (n, rows, h, near, u0, u1, back = 0.75, up = 0.34) => Array.from({ length: rows }, (_, r) => row(Math.floor(n / rows) + (r < n % rows ? 1 : 0), h + r * up, near, u0, u1, r * back)).flat();
const both = (n, rows, h, near, u0, u1, back = 0.6, up = 0.12) => [...tier(n / 2, rows, h, near, -u1, -u0, back, up), ...tier(n / 2, rows, h, near, u0, u1, back, up)];
const patio = (n) => { const out = [], per = 22, rows = Math.round(n / per); for (let r = 0; r < rows; r++) { const d = 7.6 + r * 0.8, w = 4.3 + 0.9 * Math.min(1, r / 6) - 1.9 * Math.max(0, (r - 13) / 6) ** 1.4; for (let k = 0; k < per; k++) { const x = (k / (per - 1) * 2 - 1) * w; out.push(P(x + Math.sign(x) * 0.42, 0.55 + r * 0.045, d)); } } return out; };
const ZONE = {
  patio, platea: (n) => both(n, 1, 1.55, 10, 0.55, 0.98), club: (n) => tier(n, 3, 3.95, 10, -0.5, 0.5), palco: (n) => both(n, 2, 3.95, 10, 0.55, 0.98),
  corrido: (n) => tier(n, 2, 5.65, 10, -0.98, 0.98), anfi: (n) => tier(n, 4, 7.15, 12.6, -0.98, 0.98, 0.7, 0.36), prosc: (n) => [-1, 1].flatMap((s) => [1.55, 3.95, 5.65].slice(0, n / 4).flatMap((h) => [8.55, 9.2].map((d) => P(s * 6.3, h, d)))),
};
const dots = (list) => { const by = new Map(); for (const [x, y, d] of list) { const w = (Math.round(Math.min(17, F * 0.225 / d) * 2) / 2).toFixed(1); by.set(w, (by.get(w) || '') + `M${x.toFixed(0)} ${y.toFixed(0)}h0`); } return [...by].map(([w, p]) => `<path stroke-width="${w}" d="${p}"/>`).join(''); };
const rail = (h, near) => { const at = (y) => Array.from({ length: 41 }, (_, i) => { const [x, d] = shoe(i / 20 - 1, near, -0.15), p = P(x, y, d); return `${p[0].toFixed(0)} ${p[1].toFixed(0)}`; }); return `<path d="M${at(h - 0.1).join('L')}L${at(h - 0.95).reverse().join('L')}z"/>`; };
export default {
  html(c, page, b) {
    const q = page.block.seats, ids = Object.keys(q), total = ids.reduce((s, k) => s + q[k], 0);
    const lamp = `<g class="lamp"><path d="M500 0V92M448 98q52 52 104 0M462 84q38 34 76 0" fill="none"/>${[[-52, 96], [52, 96], [-28, 112], [28, 112], [0, 120], [-38, 80], [38, 80], [-18, 94], [18, 94], [0, 74]].map(([x, y]) => `<circle cx="${500 + x}" cy="${y}" r="6"/>`).join('')}</g>`;
    return sec('house', `${head(b)}<div class="inside"><div class="hall" data-house><svg viewBox="0 0 1000 600" role="img" aria-label="${esc(b.alt)}"><g class="rails">${rail(7.15, 11.8)}${rail(5.65, 9.8)}${rail(3.95, 9.8)}</g>${lamp}${ids.map((k) => `<g class="seats" data-z="${k}">${dots(ZONE[k](q[k]))}</g>`).join('')}<path class="edge" d="M0 584q500-30 1000 0v16H0z"/></svg><i class="cur l"></i><i class="cur r"></i><svg class="valance" viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1000V30${'q-50 62-100 0'.repeat(10)}z"/></svg><button type="button" class="pull" hidden>${esc(b.open)}</button></div>`
      + `<ul class="zones">${ids.map((k) => `<li><button type="button" data-z="${k}" aria-pressed="false"><b lang="es">${esc(b.zones[k][0])}</b><span>${nb(b.zones[k][1])}</span><em>${q[k]}</em></button></li>`).join('')}<li class="sum"><b>${esc(b.all)}</b><em>${total}</em></li></ul></div><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.house{background:#2a0a10;color:#fff}
.house .fine{color:#ecd3cd}
.inside{margin-top:2.2rem}
.hall{position:relative;overflow:hidden;background:#3d1018}
.hall svg{display:block;width:100%;height:auto}
.hall .rails path{fill:#8f6a35}.hall .edge{fill:#160508}
.hall .lamp circle{fill:#fff3cf}.hall .lamp path{stroke:#e9c873;stroke-width:3}
.seats path{fill:none;stroke:#ffd777;stroke-linecap:round}
.seats{transition:opacity .35s}.hall.pick .seats{opacity:.16}.hall.pick .seats.on{opacity:1}
.hall .cur{display:none;position:absolute;top:0;bottom:0;width:51%;background:repeating-linear-gradient(90deg,#7d0f1c 0 14px,#a5182a 14px 26px,#c42436 26px 34px,#93131f 34px 48px);transition:transform 1.7s cubic-bezier(.6,0,.25,1)}
.hall .cur.l{left:0;transform-origin:0 0;transform:scaleX(.09)}.hall .cur.r{right:0;transform-origin:100% 0;transform:scaleX(.09)}
.hall .valance{display:none;position:absolute;left:0;top:0;width:100%;height:10.6%}.hall .valance path{fill:#a5182a}
.hall.ready .cur,.hall.ready .valance{display:block}
.hall.shut .cur{transform:none}
.hall .pull{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);min-height:56px;padding:.6rem 1.6rem;border:0;border-radius:0;background:var(--sol);color:var(--tinta);font:inherit;font-weight:800;font-size:1.25rem;white-space:nowrap;cursor:pointer}
.pg .hall [hidden]{display:none}
.hall.ready:not(.shut) .seats{animation:lit .9s both}.hall.ready .seats:nth-of-type(4){animation-delay:.5s}
.hall.ready .seats[data-z=platea]{animation-delay:.9s}.hall.ready .seats[data-z=club],.hall.ready .seats[data-z=palco]{animation-delay:1.1s}.hall.ready .seats[data-z=corrido]{animation-delay:1.4s}.hall.ready .seats[data-z=anfi]{animation-delay:1.7s}.hall.ready .seats[data-z=prosc]{animation-delay:2s}
.hall.ready.done .seats{animation:none}
@keyframes lit{from{opacity:0}}
.zones{list-style:none}
.zones button,.zones .sum{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 1rem;align-items:baseline;width:100%;min-height:56px;padding:.6rem;border:0;border-bottom:1px solid #75454a;border-radius:0;background:none;color:#fff;font:inherit;text-align:left;cursor:pointer}
.zones .sum{cursor:default;border-bottom:0}.zones button span{grid-column:1;grid-row:2}.zones em{grid-column:2;grid-row:1}
.zones b{font-weight:800;font-size:1.1875rem}.zones em{font-style:normal;font-weight:900;font-size:1.25rem;color:#ffd777;font-variant-numeric:tabular-nums lining-nums}
.zones button[aria-pressed=true]{background:#6b1d28}
.zones button:focus-visible{outline:3px solid #ffd777;outline-offset:-3px}
@media (max-width:699px){.hall{position:sticky;top:0;z-index:2;margin-inline:calc(50% - 50vw)}}
@media (min-width:1000px){.inside{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:0 2.4rem;align-items:center}}
@media (prefers-reduced-motion:reduce){.hall .cur{transition:none}.hall.ready .seats{animation:none!important}}`,
  js: `const box = root.querySelector('[data-house]');
      if (box) {
        const b = box.querySelector('.pull'), S = [...box.querySelectorAll('.seats')], Z = [...box.closest('.house').querySelectorAll('.zones button')], open = () => { if (!box.classList.contains('shut')) return; box.classList.remove('shut'); b.hidden = true; setTimeout(() => box.classList.add('done'), 3400); };
        box.classList.add('ready', 'shut'); b.hidden = false; b.addEventListener('click', open);
        Z.forEach((z) => z.addEventListener('click', () => { open(); const on = z.getAttribute('aria-pressed') !== 'true'; Z.forEach((x) => x.setAttribute('aria-pressed', on && x === z)); box.classList.toggle('pick', on); if (on) box.classList.add('done'); S.forEach((s) => s.classList.toggle('on', on && s.dataset.z === z.dataset.z)); }));
      }`,
};
