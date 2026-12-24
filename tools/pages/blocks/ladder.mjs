import { nb, sec, head, json } from './kit.mjs';
// Town Hall: a ladder of heights counted from the zero of Spain. The rungs are in order, not to scale (the note says so); tap one and the sea rises to it.
// page.block.rungs: [id, metres, id of a place with a page], from the top down; `at` is the rung of the mark itself
export default {
  html(c, page, b) {
    const R = page.block.rungs, at = R.findIndex((r) => r[0] === page.block.at), step = R[at][1], num = (h) => h.toLocaleString(c.lang === 'en' ? 'en-GB' : c.lang === 'es' ? 'es-ES' : c.lang, { useGrouping: 'always', minimumFractionDigits: h === step ? 3 : 0 });
    const say = (r) => (r[1] ? (r[0] === page.block.at ? b.mark : b.say.replace('{h}', num(r[1])).replace('{p}', b.to[r[0]]).replace('{n}', num(Math.round(r[1] / step)))) : b.zero);
    return sec('ladder', `<div class="cols"><div>${head(b)}<p class="big" aria-hidden="true" data-big>${num(step)} m</p><p class="tell" data-tell aria-live="polite">${nb(b.mark)}</p><p class="fine">${nb(b.note)}</p></div><div class="rungs" data-ladder='${json({ at, h: R.map((r) => `${num(r[1])} m`), say: R.map(say) })}' style="--n:${R.length}"><div class="sea" aria-hidden="true"><svg viewBox="0 0 240 12" preserveAspectRatio="none"><path d="M0 12V6q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0v6z"/></svg></div><ol>${R.map((r, i) => `<li${i > at ? ' class="wet"' : ''}><button type="button" data-i="${i}" aria-pressed="${i === at}"><span>${nb(b.names[r[0]])}</span><b>${num(r[1])}\u00a0m</b></button></li>`).join('')}</ol></div></div>`);
  },
  css: `.ladder{background:#e6f0f8}
.ladder .cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,34rem);gap:clamp(2rem,6vw,5rem);align-items:center}
.ladder .big{margin-top:1.8rem;font-weight:900;font-size:clamp(3rem,6.4vw,5.4rem);line-height:1;letter-spacing:-.02em;font-variant-numeric:lining-nums tabular-nums}
.ladder .tell{margin-top:.5rem;max-width:34ch;min-height:5.6em;font-size:1.3125rem;line-height:1.35}
.rungs{--row:50px;position:relative;padding:0 14px;border:solid #b98d57;border-width:0 9px;overflow:hidden}
.rungs li{height:var(--row);border-bottom:5px solid #b98d57}
.rungs button{display:flex;justify-content:space-between;align-items:center;gap:1rem;width:100%;height:100%;padding:0 .7rem;border:0;background:none;color:var(--tinta);font:inherit;line-height:1.1;text-align:left;cursor:pointer;position:relative;z-index:2}
.rungs b{flex:none;font-weight:900;font-variant-numeric:lining-nums tabular-nums}
.rungs button[aria-pressed=true]{background:var(--sol)}
.rungs .wet button{color:#fff}.rungs .wet button[aria-pressed=true]{color:var(--tinta)}
.rungs ol{position:relative;z-index:1}
.rungs .sea{position:absolute;z-index:0;left:0;right:0;bottom:0;height:calc(var(--row)*var(--up,2));background:var(--azul);transition:height .9s cubic-bezier(.4,0,.2,1)}
.rungs .sea svg{position:absolute;left:0;bottom:calc(100% - 1px);width:100%;height:12px;fill:var(--azul)}
@media (prefers-reduced-motion:reduce){.rungs .sea{transition:none}}
@media (max-width:759px){.ladder .cols{grid-template-columns:minmax(0,1fr);gap:1.6rem}.ladder .cols>div:first-child{display:contents}.ladder h2{order:0}.ladder .intro{order:1;margin-top:-.6rem!important}.ladder .big{order:2;margin-top:0;font-size:3.2rem}.ladder .tell{order:3;margin-top:-1.2rem;min-height:4.2em;font-size:1.1875rem}.rungs{order:4;--row:47px;padding:0 6px}.ladder .fine{order:5;margin-top:0}}`,
  js: `const box = root.querySelector('[data-ladder]');
      if (box) {
        const D = JSON.parse(box.dataset.ladder), L = [...box.querySelectorAll('li')], n = L.length, big = root.querySelector('[data-big]'), tell = root.querySelector('[data-tell]');
        const go = (i) => { box.style.setProperty('--up', n - 1 - i); L.forEach((li, k) => { li.classList.toggle('wet', k > i); li.firstElementChild.setAttribute('aria-pressed', k === i); }); big.textContent = D.h[i]; tell.textContent = D.say[i]; };
        L.forEach((li, i) => li.firstElementChild.addEventListener('click', () => go(i))); go(D.at);
      }`,
};
