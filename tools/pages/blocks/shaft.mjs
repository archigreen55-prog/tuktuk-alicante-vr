import { nb, sec, head } from './kit.mjs';
// the lift: the mountain cut open along the tunnel, one metre is one unit both ways; the ground is the height data of IGN every ten metres from the beach
const HILL = [[-130, 0], [-100, 0], [-90, 1], [-60, 2], [0, 3], [6, 12], [20, 14], [40, 20], [50, 31], [60, 39], [70, 48], [80, 55], [100, 68], [120, 82], [130, 89], [140, 99], [150, 108], [170, 120], [190, 134], [205, 147], [220, 151], [240, 148], [260, 147], [280, 153], [300, 159], [310, 159], [320, 155], [330, 149], [340, 140], [360, 132], [380, 126], [400, 123]];
export default {
  html(c, page, b) {
    const H = 190, y = (h) => H - 12 - h, ground = HILL.map(([d, h]) => `${d} ${y(h)}`).join('L');
    const svg = `<svg viewBox="-130 -22 530 ${H + 22}" role="img" aria-label="${nb(b.alt)}"><path class="sea" d="M-130 ${y(0)}H-92V${H}H-130z"/><path class="hill" d="M-130 ${H}L${ground}L400 ${H}z"/><path class="wall" d="M196 ${y(147)}v-7h9M286 ${y(154)}v-10h28v10"/><path class="bore" d="M0 ${y(4.5)}H205V${y(146)}"/><g class="cabin"><rect x="-4.5" y="-5" width="9" height="10" rx="1.5"/></g>`
      + `<g class="dim"><path d="M0 ${y(-7)}H205M0 ${y(-4)}v6M205 ${y(-4)}v6"/><path d="M216 ${y(4.5)}V${y(146)}M213 ${y(4.5)}h6M213 ${y(146)}h6"/></g></svg>`;
    const at = (x, h) => `left:${((x + 130) / 530 * 100).toFixed(1)}%;top:${((y(h) + 22) / (H + 22) * 100).toFixed(1)}%`;
    return sec('shaft', `${head(b)}<figure data-shaft data-say='${JSON.stringify(b.say).replace(/'/g, '&#39;')}'><div class="cut">${svg}<b class="t1" style="${at(102, -7)}">${nb(b.tunnel)}</b><b class="t2" style="${at(222, 72)}">${nb(b.rise)}</b><b class="t3" style="${at(300, 176)}">${nb(b.top)}</b><b class="t4" style="${at(-62, 4)}">${nb(b.beach)}</b></div><figcaption><button type="button" class="btn" data-ride hidden>${nb(b.ride)}</button><span data-out aria-live="polite">${nb(b.say[2])}</span></figcaption></figure><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.shaft{background:#eef4fa}
.shaft figure{margin-top:1.8rem}
.cut{position:relative}
.cut svg{display:block;width:100%;height:auto}
.cut .sea{fill:var(--azul)}
.cut .hill{fill:var(--piedra)}
.cut .wall{fill:none;stroke:var(--tinta);stroke-width:2.4}
.cut .bore{fill:none;stroke:var(--tinta);stroke-width:7;stroke-linejoin:miter}
.cut .cabin{fill:var(--sol);transform:translate(205px,36px)}
.cut .dim path{fill:none;stroke:var(--rojo);stroke-width:1.4}
.cut b{position:absolute;font-weight:800;line-height:1.15;white-space:nowrap;font-variant-numeric:lining-nums}
.cut .t1{transform:translate(-50%,22%)}
.cut .t3{transform:translate(-50%,-62%)}
.cut .t4{transform:translate(-50%,-120%)}
.shaft figcaption{display:flex;flex-wrap:wrap;align-items:center;gap:.8rem 1.2rem;margin-top:1.4rem;font-size:1.1875rem}
.shaft figcaption .btn[hidden]{display:none}
@media (max-width:759px){.cut{margin:0 -1.25rem}.cut b{font-size:1rem}.cut .t4{display:none}.cut .t1{transform:translate(-50%,34%)}}`,
  js: `const box = root.querySelector('[data-shaft]');
      if (box) {
        const btn = box.querySelector('[data-ride]'), out = box.querySelector('[data-out]'), cab = box.querySelector('.cabin'), say = JSON.parse(box.dataset.say); btn.hidden = false; let run = 0;
        const at = (x, y) => { cab.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }, end = () => { at(205, 36); out.textContent = say[2]; run = 0; };
        const ride = () => { if (still) return end(); cancelAnimationFrame(run); let t0 = 0, was = -1; const go = (t) => { t0 = t0 || t; const s = (t - t0) / 1000, ease = (k) => k * k * (3 - 2 * k), a = Math.min(1, s / 2.6), b = Math.min(1, Math.max(0, (s - 3) / 3.4)), k = b > 0 ? 1 : 0; if (k !== was) { was = k; out.textContent = say[k]; } at(205 * ease(a), 173.5 - 137.5 * ease(b)); if (b < 1) run = requestAnimationFrame(go); else end(); }; run = requestAnimationFrame(go); };
        btn.addEventListener('click', ride); if (!still && 'IntersectionObserver' in window) { const io = new IntersectionObserver((L) => { if (L.some((e) => e.isIntersecting)) { io.disconnect(); ride(); } }, { threshold: 0.6 }); io.observe(box.querySelector('.cut')); }
      }`,
};
