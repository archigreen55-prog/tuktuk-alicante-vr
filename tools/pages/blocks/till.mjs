import { nb, sec, head, esc, json } from './kit.mjs';
// The box office: count your group and see the price on a ticket. page.block.fares: [id, euros, how many at first]
export default {
  html(c, page, b) {
    const R = page.block.fares, sum = R.reduce((s, r) => s + r[1] * r[2], 0), n = R.reduce((s, r) => s + r[2], 0), eur = (v) => (c.lang === 'en' ? `€${v}` : `${v}\u00a0€`);
    return sec('till', `${head(b)}<div class="desk" data-till='${json({ fares: R.map((r) => r[1]), eur: eur('{v}'), one: b.one, many: b.many, few: b.few || b.many })}'><ul>${R.map(([id, v, k]) => `<li><span>${nb(b.fares[id])}<small>${eur(v)}</small></span><span class="step"><button type="button" data-d="-1" aria-label="${esc(b.less.replace('{p}', b.fares[id]))}"${k ? '' : ' disabled'}>−</button><output>${k}</output><button type="button" data-d="1" aria-label="${esc(b.plus.replace('{p}', b.fares[id]))}">+</button></span></li>`).join('')}</ul><div class="ticket"><p>${nb(b.place)}</p><p class="sum" data-sum aria-live="polite">${eur(sum)}</p><p data-n>${nb((n === 1 ? b.one : n < 5 && b.few ? b.few : b.many).replace('{n}', n))}</p><p class="stub">${nb(b.stub)}</p></div></div><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.till{background:#f4e3bd}
.desk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,26rem);gap:clamp(1.6rem,5vw,4.5rem);align-items:center;margin-top:1.8rem}
.desk li{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:.55rem 0;border-top:1px solid #c9ab6a}
.desk li:last-child{border-bottom:1px solid #c9ab6a}
.desk small{margin-left:.7rem;font-size:1.0625rem;font-weight:800;white-space:nowrap}
.step{flex:none;display:flex;align-items:center}
.step button{width:48px;height:48px;border:2px solid var(--tinta);border-radius:0;background:#fff;color:var(--tinta);font:inherit;font-weight:900;font-size:1.5rem;line-height:1;cursor:pointer}
.step button:disabled{opacity:.35;cursor:default}
.step output{min-width:2.8rem;text-align:center;font-weight:900;font-size:1.375rem;font-variant-numeric:tabular-nums lining-nums}
.ticket{position:relative;padding:1.8rem 2.2rem 1.5rem;background:var(--rojo);color:#fff;-webkit-mask:radial-gradient(circle at 0 8px,transparent 7px,#000 7.5px) 0 0/51% 22px repeat-y,radial-gradient(circle at 100% 8px,transparent 7px,#000 7.5px) 100% 0/51% 22px repeat-y;mask:radial-gradient(circle at 0 8px,transparent 7px,#000 7.5px) 0 0/51% 22px repeat-y,radial-gradient(circle at 100% 8px,transparent 7px,#000 7.5px) 100% 0/51% 22px repeat-y}
.ticket .sum{font-weight:900;font-size:clamp(4rem,8vw,6rem);line-height:1;letter-spacing:-.02em;font-variant-numeric:lining-nums tabular-nums}
.ticket .stub{margin-top:1.1rem;padding-top:.9rem;border-top:3px dashed rgba(255,255,255,.75);font-size:1.0625rem}
@media (max-width:759px){.desk{grid-template-columns:minmax(0,1fr)}}`,
  js: `const box = root.querySelector('[data-till]');
      if (box) {
        const D = JSON.parse(box.dataset.till), L = [...box.querySelectorAll('li')], sum = box.querySelector('[data-sum]'), num = box.querySelector('[data-n]');
        const count = () => { let s = 0, n = 0; L.forEach((li, i) => { const k = +li.querySelector('output').value; s += k * D.fares[i]; n += k; li.querySelector('button').disabled = !k; }); sum.textContent = D.eur.replace('{v}', s); num.textContent = (n === 1 ? D.one : n < 5 && n ? D.few : D.many).replace('{n}', n); };
        for (const b of box.querySelectorAll('button')) b.addEventListener('click', () => { const o = b.parentNode.querySelector('output'); o.value = Math.max(0, Math.min(40, +o.value + +b.dataset.d)); count(); });
      }`,
};
