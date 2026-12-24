import { nb, sec, head, esc } from './kit.mjs';
// Two hills cut from west to east at one scale, their feet on the level of the sea; a button puts one in front of the other.
// page.block: { step: metres between the heights, big: { h: [heights], top }, small: { h, top } } from the national height data
const K = 1.5;   // drawing units in a metre
const hill = (H, step, x0, base) => `M${x0} ${base}${H.map((h, i) => `L${(x0 + i * step * K).toFixed(0)} ${(base - h * K).toFixed(0)}`).join('')}L${(x0 + (H.length - 1) * step * K).toFixed(0)} ${base}z`;
// the walls on the summit: a few plain blocks, placed by eye
const walls = (x, y, big) => (big ? `M${x - 62} ${y + 26}v-24h8v-7h12v7h16v-14h10v-10h30v10h14v8h20v-6h12v6h10v20z` : `M${x - 70} ${y + 12}v-16h34v-6h72v6h30v16z`);
export default {
  html(c, page, b) {
    const q = page.block, base = 330, wA = (q.big.h.length - 1) * q.step * K, wB = (q.small.h.length - 1) * q.step * K, gap = 90, W = Math.round(wA + wB + gap), at = (S, x0) => { const i = S.h.indexOf(Math.max(...S.h)); return [x0 + i * q.step * K, base - S.h[i] * K]; };
    const A = at(q.big, wB + gap), B = at(q.small, 0), shift = Math.round(A[0] - B[0]), lab = (cls, p, t, m) => `<text class="${cls}" x="${p[0].toFixed(0)}" y="${(p[1] - (cls === 'big' ? 38 : 30)).toFixed(0)}" text-anchor="middle"><tspan dy="-1.05em">${esc(t)}</tspan><tspan class="m" x="${p[0].toFixed(0)}" dy="1.05em">${esc(m)}</tspan></text>`;
    return sec('pair', `${head(b)}<div class="hills" data-pair style="--go:${(shift / W * 100).toFixed(2)}%"><svg viewBox="0 -110 ${W} 460" role="img" aria-label="${esc(b.alt)}"><g class="one"><path class="a" d="${hill(q.big.h, q.step, wB + gap, base)}"/><path class="wall" d="${walls(A[0], A[1], true)}"/>${lab('big', A, b.big, b.metres.replace('{n}', q.big.top))}</g><rect class="sea" x="0" y="${base}" width="${W}" height="20"/><g class="two" style="--x:${shift}px"><path class="b" d="${hill(q.small.h, q.step, 0, base)}"/><path class="wall" d="${walls(B[0], B[1], false)}"/>${lab('small', B, b.small, b.metres.replace('{n}', q.small.top))}</g></svg><button type="button" aria-pressed="false" data-on="${esc(b.back)}" data-off="${esc(b.press)}">${esc(b.press)}</button></div>`
      + `<table class="versus"><thead><tr><td></td><th scope="col">${nb(b.small)}</th><th scope="col">${nb(b.big)}</th></tr></thead><tbody>${b.rows.map(([k, x, y]) => `<tr><th scope="row">${nb(k)}</th><td>${nb(x)}</td><td>${nb(y)}</td></tr>`).join('')}</tbody></table><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.pair{background:#cfe6f7}
.hills{margin-top:1.4rem}
.hills svg{display:block;width:100%;height:auto;overflow:visible}
.hills .a{fill:#b08d5f}.hills .b{fill:#8a6a43}.hills .wall{fill:#f1dcb4;stroke:var(--tinta);stroke-width:2}
.hills .sea{fill:var(--azul)}
.hills text{font-weight:900;font-size:27px;fill:var(--tinta)}.hills .m{font-weight:700;font-size:23px}
.hills .two{transition:transform 1.4s cubic-bezier(.5,0,.2,1)}.hills .two text{transition:opacity .4s}
.hills.on .two{transform:translateX(var(--x))}.hills.on .two text{opacity:0}
.hills button{display:none;margin-top:1.1rem;padding:.7rem 1.2rem;min-height:48px;border:2px solid var(--tinta);border-radius:0;background:#fff;color:var(--tinta);font:inherit;font-weight:800;cursor:pointer}
.hills.live button{display:inline-block}
.versus{width:100%;margin-top:2rem;border-collapse:collapse;text-align:left}
.versus th,.versus td{padding:.65rem 1.2rem .65rem 0;border-top:1px solid #8fb7d6;vertical-align:top;width:37%}
.versus tbody th{width:26%;font-weight:400}.versus td{font-weight:800}.versus thead th{font-weight:900;font-size:1.25rem;line-height:1.2;border-top:0}.versus thead td{border-top:0}
.versus tbody tr:last-child>*{border-bottom:1px solid #8fb7d6}
@media (prefers-reduced-motion:reduce){.hills .two{transition:none}}
@media (max-width:699px){.hills{margin-inline:-1rem}.hills button{margin-inline:1rem}.hills text{font-size:74px}.hills .m{font-size:70px}
.versus,.versus thead,.versus tbody{display:block}.versus tr{display:grid;grid-template-columns:1fr 1fr;gap:.15rem 1rem;padding:.65rem 0;border-top:1px solid #8fb7d6}.versus thead tr{border-top:0}.versus thead td{display:none}.versus tbody th{grid-column:1/-1;width:auto}.versus th,.versus td{width:auto;padding:0;border:0!important}.versus tbody th{font-size:1.0625rem}}`,
  js: `const box = root.querySelector('[data-pair]');
      if (box) { box.classList.add('live'); const b = box.querySelector('button'); b.addEventListener('click', () => { const on = box.classList.toggle('on'); b.setAttribute('aria-pressed', on); b.textContent = on ? b.dataset.on : b.dataset.off; }); }`,
};
