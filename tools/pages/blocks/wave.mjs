import { nb, sec, head, esc, json } from './kit.mjs';
// The beach through the year: the sea is as high as it is warm (from 0 °C, averages of ten years), a ball floats at the chosen month, the strips below say when dogs may come, when lifeguards are there and when there is help into the water.
// page.block: { sea: twelve numbers, strips: [[from, to] in months, 0 = 1 January, 12 = the end of the year, …] }
const W = 1200, H = 300, TOP = 30, y = (t) => +(H - t * H / TOP).toFixed(1), x = (m) => (m + 0.5) * 100, L = { es: 'es', en: 'en-GB', de: 'de', uk: 'uk' };
const curve = (T) => { const P = [[-50, y(T[11])], ...T.map((t, m) => [x(m), y(t)]), [1250, y(T[0])]], c = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], d = P[i + 1], e = P[i + 2] || d; c.push(`C${(b[0] + (d[0] - a[0]) / 6).toFixed(0)} ${(b[1] + (d[1] - a[1]) / 6).toFixed(1)} ${(d[0] - (e[0] - b[0]) / 6).toFixed(0)} ${(d[1] - (e[1] - b[1]) / 6).toFixed(1)} ${d[0]} ${d[1]}`); } return `M${P[0][0]} ${P[0][1]}${c.join('')}`; };
export default {
  html(c, page, b) {
    const T = page.block.sea, month = (m, how) => new Date(Date.UTC(2027, m, 15)).toLocaleDateString(L[c.lang], { month: how, timeZone: 'UTC' }).replace('.', ''), feel = (t) => b.feel[t < 16 ? 0 : t < 20.5 ? 1 : t < 24 ? 2 : 3], C = curve(T);
    const say = T.map((t, m) => `${b.about.replace('{t}', Math.round(t))} ${feel(t)} ${b.months[m] || ''}`.trim());
    return sec('wave', `${head(b)}<div class="year12" data-wave='${json({ say, y: T.map((t) => +(100 - t * 100 / TOP).toFixed(1)) })}'><div class="water"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="deep" d="${C}V${H}H-50z"/><path class="foam" d="${C}"/></svg><div class="ball" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fff"/><path fill="#c6281e" d="M20 2a18 18 0 0 1 13 6Q24 10 20 20 19 10 13 4a18 18 0 0 1 7-2z"/><path fill="#ffc531" d="M38 20a18 18 0 0 1-6 13Q30 24 20 20q9 0 17-5z"/><path fill="#0a64b4" d="M14 37A18 18 0 0 1 3 26q9 1 17-6-5 8-6 17z"/><circle cx="20" cy="20" r="18" fill="none" stroke="#10263c" stroke-width="1.5"/></svg></div>`
      + `${T.map((t, m) => `<button type="button" data-m="${m}" aria-pressed="false" aria-label="${esc(`${month(m, 'long')}, ${Math.round(t)} °C`)}"><b style="bottom:calc(var(--h) * ${(t / TOP).toFixed(3)} + 50px)">${Math.round(t)}°</b><span><i>${esc(month(m, 'short'))}</i><i>${esc(month(m, 'narrow'))}</i></span></button>`).join('')}</div>`
      + `<dl class="strips">${page.block.strips.map((Q, i) => `<div><dt>${nb(b.strips[i])}</dt><dd aria-hidden="true">${Q.map(([a, z]) => `<i style="left:${(a / 12 * 100).toFixed(1)}%;width:${((z - a) / 12 * 100).toFixed(1)}%"></i>`).join('')}</dd></div>`).join('')}</dl></div><p class="tell" data-tell aria-live="polite">${nb(b.start)}</p><details class="words"><summary>${nb(b.all)}</summary><dl class="rows">${say.map((s, m) => `<div><dt>${esc(month(m, 'long'))}</dt><dd>${nb(s)}</dd></div>`).join('')}</dl></details><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.wave{background:#dbeefb}
.year12{margin-top:1.8rem}
.water{position:relative;display:grid;--h:296px;grid-template-columns:repeat(12,minmax(0,1fr));height:calc(var(--h) + 44px)}
.water>svg{position:absolute;left:0;right:0;bottom:44px;width:100%;height:var(--h)}
.water .deep{fill:var(--azul)}.water .foam{fill:none;stroke:#fff;stroke-width:5;vector-effect:non-scaling-stroke}
.water button{position:relative;padding:0;border:0;background:none;color:var(--tinta);font:inherit;cursor:pointer}
.water button b{position:absolute;left:0;right:0;font-weight:900;font-size:1.25rem;line-height:1}
.water button span{position:absolute;left:3px;right:3px;bottom:0;height:40px;display:grid;place-items:center;font-weight:800}
.water button i{font-style:normal}.water button i+i{display:none}
.water button[aria-pressed=true] span{background:var(--tinta);color:#fff}
.water button[aria-pressed=true] b{visibility:hidden}
.ball{position:absolute;z-index:1;left:0;bottom:44px;width:100%;height:var(--h);pointer-events:none}
.ball svg{position:absolute;width:44px;height:44px;margin:-30px 0 0 -22px;left:var(--x,50%);top:var(--y,50%);transition:left .7s cubic-bezier(.4,0,.2,1),top .7s cubic-bezier(.4,0,.2,1)}
.strips{margin-top:1rem}
.strips>div{margin-top:.7rem}
.strips dt{font-weight:800}
.strips dd{position:relative;height:12px;margin-top:.25rem;background:#bcdcf2}
.strips i{position:absolute;top:0;bottom:0;background:var(--tinta)}
.wave .tell{margin-top:1.4rem!important;max-width:60ch;min-height:4.2em;font-size:1.3125rem;line-height:1.38}
.words .rows dt::first-letter{text-transform:uppercase}
.wave .words .rows>div{display:grid;grid-template-columns:8rem 1fr}.wave .words .rows dd{max-width:none;text-align:left;font-weight:400}
@media (prefers-reduced-motion:reduce){.ball svg{transition:none}}
@media (max-width:699px){.year12{margin-inline:-.6rem}.water{--h:236px}.water button b{font-size:1.0625rem}.water button i{display:none}.water button i+i{display:inline}.water button span{left:1px;right:1px}.ball svg{width:34px;height:34px;margin:-24px 0 0 -17px}.wave .tell{min-height:7em;font-size:1.1875rem}.wave .words .rows>div{grid-template-columns:6.2rem 1fr;gap:.6rem}}`,
  js: `const box = root.querySelector('[data-wave]');
      if (box) {
        const D = JSON.parse(box.dataset.wave), B = [...box.querySelectorAll('button')], ball = box.querySelector('.ball svg'), tell = root.querySelector('[data-tell]');
        const show = (m) => { B.forEach((b, i) => b.setAttribute('aria-pressed', i === m)); ball.style.setProperty('--x', (m + 0.5) / 12 * 100 + '%'); ball.style.setProperty('--y', D.y[m] + '%'); tell.textContent = D.say[m]; };
        B.forEach((b, i) => b.addEventListener('click', () => show(i))); show(new Date().getMonth());
      }`,
};
