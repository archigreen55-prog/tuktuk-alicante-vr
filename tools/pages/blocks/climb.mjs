import { nb, sec, head } from './kit.mjs';
// a walk uphill seen from the side: the ground is the height data of IGN along the streets, stretched upwards `ex` times (the note says so); the slider walks it
const UP = 2.4, TOP = 74;
export default {
  html(c, page, b) {
    const { line, marks, steps } = page.block, L = line.at(-1)[0], H = TOP * UP, y = (h) => +(H - h * UP).toFixed(1), at = (m) => { let i = line.findIndex((p) => p[0] >= m); if (i < 1) return line[0][1]; const [a, p] = line[i - 1], [d, q] = line[i]; return p + (q - p) * (m - a) / (d - a); };
    // the stretch with steps is drawn as steps
    const way = []; for (const [m, h] of line) { if (steps && m > steps[0] && m < steps[1]) continue; way.push([m, y(h)]); if (steps && m <= steps[0] && line[line.findIndex((p) => p[0] === m) + 1][0] > steps[0]) for (let i = 0, n = 13; i < n; i++) { const a = steps[0] + (steps[1] - steps[0]) * i / n, z = steps[0] + (steps[1] - steps[0]) * (i + 1) / n; way.push([a, y(at(a))], [a, y(at(z))], [z, y(at(z))]); } }
    const p = way.map((q) => q.join(' ')).join('L'), house = (m, w, h, door) => `<path class="h" d="M${m} ${y(at(m + w / 2)) + 3}v${-h}h${w}v${h}z"/><path class="${door ? 'k' : 'b'}" d="M${m + w * 0.36} ${y(at(m + w / 2)) + 1}v-7h${w * 0.3}v7z"/>`;
    const town = `<path class="h" d="M2 ${y(3)}v-30h6v-13h7v13h16v-13h7v13h6v30z"/><path class="b" d="M20 ${y(3)}v-9h6v9z"/><path class="roof" d="M8 ${y(3) - 43}l3.500-6 3.500 6zM31 ${y(3) - 43}l3.500-6 3.500 6z"/>`, chapel = `<path class="h" d="M458 ${y(59.6)}v-20h5v-5h14v5h5v20z"/><path class="k" d="M467 ${y(60)}v-9h6v9z"/><path class="cross" d="M470 ${y(60) - 34}v10M466.500 ${y(60) - 30.500}h7"/>`.replace(/\.500/g, '.5');
    const X = (m) => `left:${((m + 14) / (L + 28) * 100).toFixed(1)}%`;
    return sec('climb', `${head(b)}<figure data-climb='${JSON.stringify({ line, say: b.say }).replace(/'/g, '&#39;')}'><div class="side"><div class="in"><svg viewBox="-14 0 ${L + 28} ${H + 12}" role="img" aria-label="${nb(b.alt)}">${town.replace(/\.500/g, '.5')}${house(262, 17, 17)}${house(281, 15, 22, 1)}${house(300, 18, 19)}${house(352, 13, 25)}${house(367, 14, 31, 1)}${house(383, 13, 27)}${house(398, 14, 33)}${house(414, 13, 40, 1)}${house(429, 13, 36)}${chapel}<path class="ground" d="M-14 ${y(0) + 12}V${y(3)}L${p}V${y(0) + 12}z"/><path class="path" d="M${p}"/><circle class="me" cx="${L}" cy="${y(line.at(-1)[1])}" r="5.500"/></svg>`.replace('5.500', '5.5')
      + `${marks.map(([m, dy], i) => `<b class="m${i}${i === marks.length - 1 ? ' end' : ''}" style="${X(m)};top:${((y(at(m)) - (dy || 0)) / (H + 12) * 100).toFixed(1)}%"><span>${nb(b.marks[i])}</span>${Math.round(at(m))}\u00a0m</b>`).join('')}</div></div><figcaption><label for="walk-${c.lang}">${nb(b.step)}</label><input id="walk-${c.lang}" type="range" min="0" max="${L}" value="${L}"><output for="walk-${c.lang}">${nb(b.say.replace('{m}', L).replace('{h}', Math.round(line.at(-1)[1])))}</output></figcaption></figure><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.climb{background:#e6f0f8}
.climb figure{margin-top:1.4rem}
.side{padding-bottom:3.4rem}.side .in{position:relative}
.side svg{display:block;width:100%;height:auto}
.side .ground{fill:var(--piedra)}
.side .path{fill:none;stroke:var(--rojo);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}
.side .h{fill:#fff;stroke:#b9c9d6;stroke-width:.6}.side .b{fill:var(--azul)}.side .k{fill:#c98a2b}.side .roof{fill:var(--azul)}.side .cross{fill:none;stroke:var(--tinta);stroke-width:1.3}
.side .me{fill:var(--sol);stroke:var(--tinta);stroke-width:1.8}
.side b{position:absolute;transform:translateX(-50%);margin-top:.7rem;font-weight:900;font-size:1.1875rem;line-height:1.15;text-align:center;white-space:nowrap}
.side b span{display:block;font-weight:400;font-size:1rem}
.side b.m0{transform:none}.side b.end{transform:translateX(-100%)}
.climb figcaption{display:grid;grid-template-columns:auto minmax(8rem,22rem) 1fr;align-items:center;gap:.4rem 1rem;margin-top:.6rem;font-size:1.125rem}
.climb label{font-weight:800}.climb input{width:100%;min-height:44px;accent-color:var(--rojo)}
@media (max-width:759px){.side{margin:0 -.6rem;padding-bottom:3.6rem}.side b{margin-top:.45rem;font-size:1.0625rem}.side b span{font-size:.9375rem}.side b.m1{margin-top:1.5rem}.side b.m2{display:none}.side .path{stroke-width:4}.side .me{r:8px}.climb figcaption{grid-template-columns:auto minmax(0,1fr)}.climb output{grid-column:1/-1}}`,
  js: `const box = root.querySelector('[data-climb]');
      if (box) {
        const D = JSON.parse(box.dataset.climb), me = box.querySelector('.me'), slide = box.querySelector('input'), out = box.querySelector('output'), H = ${TOP * UP}, L = D.line;
        const go = () => { const m = +slide.value; let i = L.findIndex((p) => p[0] >= m); const h = i < 1 ? L[0][1] : L[i - 1][1] + (L[i][1] - L[i - 1][1]) * (m - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); me.setAttribute('cx', m); me.setAttribute('cy', H - h * ${UP}); out.textContent = D.say.replace('{m}', m).replace('{h}', Math.round(h)); };
        slide.addEventListener('input', go);
        if (!still && 'IntersectionObserver' in window) { let stop = false; for (const e of ['pointerdown', 'keydown']) slide.addEventListener(e, () => { stop = true; }); const io = new IntersectionObserver((E) => { if (!E.some((e) => e.isIntersecting)) return; io.disconnect(); let t0 = 0; const run = (t) => { if (stop) return; t0 = t0 || t; const k = Math.min(1, (t - t0) / 5200); slide.value = Math.round(+slide.max * k); go(); if (k < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }, { threshold: 0.6 }); io.observe(box.querySelector('.side')); }
      }`,
};
