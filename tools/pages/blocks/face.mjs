import { nb, sec, head, esc } from './kit.mjs';
// A face in a rock. First the bare photo: does the visitor see him? A button draws the turban, the profile and the eye over it. Then a map of the places from which no house hides him.
// page.block: { src, w, h, credit: [name, licence, url], lines: { top, face, rim, eye } (points in the photo), tags: four places for the names of the parts [side, x, y],
//   map: { src, w, h, rock: [x, y], spots: { a: [x, y] … } } } (metres from the left upper corner of the map). words: parts[4], show, hide, map: { title, intro, alt, face, spots[[name, text]], ship }
const soft = (P) => { let d = `M${P[0]}`; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(i - 1, 0)], b = P[i], c = P[i + 1], e = P[Math.min(i + 2, P.length - 1)], f = (n) => Math.round(n * 10) / 10; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${c}`; } return d; };
const pct = (n, all) => (n / all * 100).toFixed(1) + '%';
export default {
  html(c, page, b) {
    const q = page.block, m = q.map, L = q.lines, d = [`M${L.top.join('L')}${soft(L.face).replace(/^M[^C]*/, '')}`, soft(L.rim), soft(L.eye)], [who, lic, url] = q.credit;
    const tag = ([side, x, y], i) => `<span class="${side}" style="${side === 'l' ? `right:${pct(q.w - x, q.w)}` : `left:${pct(x, q.w)}`};top:${pct(y, q.h)}">${esc(b.parts[i])}</span>`;
    return sec('face', `<div class="ask">${head(b)}<button type="button" class="btn" aria-pressed="false" data-on="${esc(b.hide)}" data-off="${esc(b.show)}">${esc(b.show)}</button></div>`
      + `<figure class="giant" data-face><div><img src="${c.img}${q.src}.webp" srcset="${c.img}${q.src}-640.webp 640w, ${c.img}${q.src}.webp ${q.w}w" sizes="(min-width:900px) 62vw, 100vw" width="${q.w}" height="${q.h}" alt="${esc(b.alt)}" loading="lazy" decoding="async"><svg viewBox="0 0 ${q.w} ${q.h}" aria-hidden="true">${['under', 'over'].map((k) => `<g class="${k}">${d.map((p) => `<path pathLength="1" d="${p}"/>`).join('')}</g>`).join('')}</svg>${q.tags.map(tag).join('')}</div><figcaption><a href="${url}">${esc(who)}</a>, ${esc(lic)}</figcaption></figure>`)
      + `<section class="sec from"><div class="w"><div class="where"><h2>${nb(b.map.title)}</h2><p>${nb(b.map.intro)}</p><ol>${b.map.spots.map(([n, t], i) => `<li><b class="at">${'ABC'[i]}</b><div><h3>${nb(n)}</h3><p>${nb(t)}</p></div></li>`).join('')}</ol><p>${nb(b.map.ship)}</p></div>`
      + `<figure class="chart"><img src="${c.img}${m.src}.webp" srcset="${c.img}${m.src}-700.webp 700w, ${c.img}${m.src}.webp 1400w" sizes="(min-width:900px) 520px, 94vw" width="${m.w}" height="${m.h}" alt="${esc(b.map.alt)}" loading="lazy" decoding="async"><svg viewBox="0 0 ${m.w} ${m.h}" aria-hidden="true"><path d="${Object.values(m.spots).map((p) => `M${p}L${m.rock}`).join('')}"/><circle cx="${m.rock[0]}" cy="${m.rock[1]}" r="9"/></svg><em style="left:${pct(m.rock[0], m.w)};top:${pct(m.rock[1], m.h)}">${esc(b.map.face)}</em>${Object.values(m.spots).map((p, i) => `<b class="at" style="left:${pct(p[0], m.w)};top:${pct(p[1], m.h)}">${'ABC'[i]}</b>`).join('')}</figure></div></section>`;
  },
  css: `.face{background:#6b9abf;padding-bottom:0;overflow:hidden}
.face .intro{color:var(--tinta)}
.face .btn{margin-top:1.4rem;border-radius:8px;min-width:13rem}
.face:not(.live) .btn{display:none}
.giant{position:relative;margin:1.2rem calc(50% - 50vw) 0}
.giant div{position:relative}
.giant img{display:block;width:100%;height:auto;-webkit-mask:linear-gradient(#0000,#000 16%);mask:linear-gradient(#0000,#000 16%)}
.giant svg{position:absolute;inset:0;width:100%;height:100%}
.giant path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1}
.giant .under path{stroke:#10263c66;stroke-width:16}.giant .over path{stroke:var(--sol);stroke-width:9}
.giant span{position:absolute;transform:translateY(-50%);padding:.12rem .45rem .18rem;background:var(--sol);color:var(--tinta);font-weight:900;font-size:1rem;line-height:1.2;white-space:nowrap}
.giant figcaption{position:absolute;right:0;bottom:0;padding:.2rem .6rem;background:#10263ccc;color:#fff;font-size:1rem}.giant figcaption a{color:inherit}
.face.live .giant path{stroke-dashoffset:1}.face.live .giant span,.face.live .giant svg{opacity:0;transition:opacity .25s}
.face.live.on .giant svg,.face.live.on .giant span{opacity:1}
.face.live.on .giant path{stroke-dashoffset:0;transition:stroke-dashoffset 3.1s cubic-bezier(.45,.05,.55,.95)}
.face.live.on .giant path:nth-child(2){transition-duration:.9s;transition-delay:3s}.face.live.on .giant path:nth-child(3){transition-duration:.35s;transition-delay:3.9s}
.face.live.on .giant span:nth-of-type(1){transition-delay:.9s}.face.live.on .giant span:nth-of-type(2){transition-delay:2.3s}.face.live.on .giant span:nth-of-type(3){transition-delay:2.7s}.face.live.on .giant span:nth-of-type(4){transition-delay:3s}
.from .where p{margin-top:.8rem;max-width:52ch}
.from ol{list-style:none;margin-top:1.5rem}
.from li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 .9rem;padding:.9rem 0;border-top:1px solid var(--linea)}
.from li p{margin-top:.25rem}.from h3{font-size:1.375rem}
.at{display:grid;place-items:center;width:32px;height:32px;border:2.5px solid #fff;border-radius:50%;background:var(--rojo);color:#fff;font-weight:900;font-size:1.0625rem;line-height:1}
.chart{position:relative;margin-top:1.8rem}
.chart img{display:block;width:100%;height:auto}
.chart svg{position:absolute;inset:0;width:100%;height:100%}
.chart path{fill:none;stroke:var(--rojo);stroke-width:2.5;stroke-dasharray:7 6}.chart circle{fill:var(--rojo);stroke:#fff;stroke-width:3}
.chart .at{position:absolute;margin:-16px 0 0 -16px}
.chart em{position:absolute;transform:translate(-50%,calc(-100% - 12px));padding:.12rem .5rem .18rem;background:var(--tinta);color:#fff;font-style:normal;font-weight:800;font-size:1rem;white-space:nowrap}
@media (min-width:900px){.face .w{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,8fr);gap:0 2rem;align-items:center}.giant{margin:calc(var(--gap)*-.6) calc(50% - 50vw) 0 0;margin-right:min(0px,calc((1180px - 100vw)/2))}.ask{padding-bottom:var(--gap)}
.from .w{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,520px);gap:0 4rem;align-items:center}.chart{margin-top:0}
.giant img{-webkit-mask:linear-gradient(#0000,#000 16%),linear-gradient(90deg,#0000,#000 15%);-webkit-mask-composite:source-in;mask:linear-gradient(#0000,#000 16%),linear-gradient(90deg,#0000,#000 15%);mask-composite:intersect}}
@media (prefers-reduced-motion:reduce){.face.live.on .giant *{transition:none!important}}`,
  js: `const box=root.querySelector('.face');if(box){const go=box.querySelector('button');box.classList.add('live');go.onclick=()=>{const on=box.classList.toggle('on');go.setAttribute('aria-pressed',on);go.textContent=on?go.dataset.on:go.dataset.off;const r=box.querySelector('.giant').getBoundingClientRect();if(on&&(r.bottom>innerHeight+60||r.top<0))box.querySelector('.giant').scrollIntoView({block:r.height>innerHeight?'start':'end',behavior:still?'auto':'smooth'})}}`,
};
