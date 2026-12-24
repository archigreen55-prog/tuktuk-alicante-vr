import { nb, sec, head, esc, json } from './kit.mjs';
// The market: a stall through the year. What lies in the six crates each month is taken from the calendar of the sellers of the city markets (Venmercal and the council, 2023);
// of its long lists we draw what is grown here and looks different from month to month. Without a script the whole year is there in words.
const YEAR = [
  ['orange', 'mandarin', 'lemon', 'avocado', 'artichoke', 'bean'], ['orange', 'mandarin', 'lemon', 'strawberry', 'artichoke', 'bean'], ['orange', 'lemon', 'strawberry', 'avocado', 'artichoke', 'asparagus'],
  ['strawberry', 'apricot', 'cherry', 'lemon', 'asparagus', 'bean'], ['loquat', 'cherry', 'apricot', 'plum', 'strawberry', 'bean'], ['breva', 'cherry', 'peach', 'plum', 'watermelon', 'melon'],
  ['peach', 'plum', 'apricot', 'melon', 'watermelon', 'grape'], ['fig', 'grape', 'melon', 'watermelon', 'peach', 'plum'], ['fig', 'pomegranate', 'grape', 'melon', 'quince', 'persimmon'],
  ['pomegranate', 'grape', 'persimmon', 'quince', 'custard', 'mandarin'], ['pomegranate', 'persimmon', 'custard', 'grape', 'mandarin', 'artichoke'], ['grape', 'mandarin', 'orange', 'persimmon', 'lemon', 'artichoke'],
];
const leaf = '<path fill="#5f8a34" d="M20 8c2-6 8-7 12-6-1 5-6 8-12 6z"/>', shine = '<path fill="#fff" opacity=".35" d="M10 17a10 10 0 0 1 8-7 14 14 0 0 0-8 7z"/>', stem = (d) => `<path fill="none" stroke="#6b4a2a" stroke-width="2.2" stroke-linecap="round" d="${d}"/>`;
const F = {   // every fruit in a box of 40 by 40
  orange: `<circle cx="20" cy="22" r="16" fill="#ef8a1d"/><path fill="none" stroke="#c96a0c" stroke-width="1.6" d="M17 9l3 3 3-3M20 12v-4"/>${leaf}${shine}`,
  mandarin: `<ellipse cx="20" cy="24" rx="17" ry="13" fill="#f4711c"/><path fill="#d95a0c" d="M14 13q6 4 12 0-6-3-12 0z"/>${leaf.replace('M20 8', 'M20 12')}<path fill="#fff" opacity=".35" d="M8 21a10 8 0 0 1 8-6 14 12 0 0 0-8 6z"/>`,
  lemon: `<path fill="#f3cf2b" d="M3 24q1-4 5-5 5-9 14-8 9 1 12 8 4 1 4 4t-4 4q-4 8-13 8-9 0-13-7-5 0-5-4z"/><path fill="#fff" opacity=".4" d="M12 19a10 8 0 0 1 9-5 13 11 0 0 0-9 5z"/>`,
  avocado: `<path fill="#466a2c" d="M20 3c6 0 7 6 9 12 3 8 4 22-9 22S8 23 11 15c2-6 3-12 9-12z"/><path fill="#8db05a" opacity=".55" d="M15 13c1-4 2-7 5-7-2 4-3 9-6 14z"/>`,
  strawberry: `<path fill="#d8232a" d="M20 37C10 31 5 22 7 15c2-6 9-6 13-3 4-3 11-3 13 3 2 7-3 16-13 22z"/><path fill="#5f8a34" d="M20 13c-5 3-9 1-11-2 3-1 5-2 7-1l-1-5 5 4 5-4-1 5c2-1 4 0 7 1-2 3-6 5-11 2z"/><path stroke="#ffe08a" stroke-width="2" stroke-linecap="round" d="M14 20v.1M20 19v.1M26 20v.1M17 26v.1M23 26v.1M20 31v.1"/>`,
  artichoke: `<path fill="#7f9c4c" d="M20 3c9 5 15 13 14 21-1 8-7 12-14 12S7 32 6 24C5 16 11 8 20 3z"/><path fill="none" stroke="#4e6b2c" stroke-width="1.6" stroke-linejoin="round" d="M20 3c-5 6-6 12 0 18 6-6 5-12 0-18M9 13c0 8 4 13 11 17 7-4 11-9 11-17M6 23c4 6 8 9 14 13 6-4 10-7 14-13"/><path fill="#8a5a9a" opacity=".55" d="M20 3c-3 4-4 7-3 10h6c1-3 0-6-3-10z"/>`,
  bean: `<path fill="#6f9c3c" d="M4 9c6 0 9 4 14 8s10 5 18 13c-3 5-9 5-15 1S9 23 4 9z"/><path fill="none" stroke="#4b7526" stroke-width="1.6" d="M5 10c4 11 9 15 16 20 5 3 10 4 14 1"/><path fill="#a4c76a" d="M11 15a3 3 0 1 0 .1 0zM19 21a3 3 0 1 0 .1 0zM27 26a3 3 0 1 0 .1 0z"/>`,
  asparagus: `<path fill="#7da448" d="M9 37V14c0-6 2-9 4-11 2 2 4 5 4 11v23zM23 37V17c0-6 2-9 4-11 2 2 4 5 4 11v20z"/><path fill="#55762c" d="M13 3c-2 2-4 5-4 10l4-3 4 3c0-5-2-8-4-10zM27 6c-2 2-4 5-4 10l4-3 4 3c0-5-2-8-4-10zM11 21l2-3 2 3zM11 29l2-3 2 3zM25 23l2-3 2 3zM25 31l2-3 2 3z"/>`,
  loquat: `<ellipse cx="20" cy="22" rx="13" ry="16" fill="#eea338"/><path fill="#7a5226" d="M20 9l-4-3 2 5-4 1h12l-4-1 2-5z"/><path fill="#b8741d" opacity=".5" d="M27 26a2 2 0 1 0 .1 0zM15 30a1.600 1.600 0 1 0 .1 0z"/><path fill="#fff" opacity=".35" d="M11 20a10 10 0 0 1 5-8 16 16 0 0 0-5 8z"/>`,
  cherry: `${stem('M13 24C15 14 19 8 26 4M28 26c0-9-1-15-2-22')}<circle cx="12" cy="28" r="9" fill="#a5132a"/><circle cx="28" cy="29" r="9" fill="#c01c34"/><path fill="#fff" opacity=".45" d="M7 26a5 5 0 0 1 4-4 7 7 0 0 0-4 4zM23 27a5 5 0 0 1 4-4 7 7 0 0 0-4 4z"/>`,
  apricot: `<circle cx="20" cy="22" r="14" fill="#f2a24a"/><path fill="#e0672f" opacity=".45" d="M30 13a14 14 0 0 1-8 23q9-9 8-23z"/><path fill="none" stroke="#c97a28" stroke-width="1.6" d="M20 8q-7 13 0 28"/>${stem('M20 9V4')}`,
  peach: `<circle cx="20" cy="22" r="16" fill="#f3b27a"/><path fill="#d94f4a" opacity=".55" d="M20 6a16 16 0 0 1 9 29Q33 16 20 6z"/><path fill="none" stroke="#c4704a" stroke-width="1.6" d="M20 7q-8 14 0 31"/>${leaf}`,
  plum: `<ellipse cx="20" cy="22" rx="13" ry="15" fill="#5b2a5e"/><path fill="none" stroke="#3c173f" stroke-width="1.600" d="M20 7q7 14 0 30"/><path fill="#b9a5cf" opacity=".5" d="M10 20a10 10 0 0 1 6-9 18 18 0 0 0-6 9z"/>${stem('M20 8V3')}`,
  melon: `<ellipse cx="20" cy="22" rx="19" ry="14" fill="#5f7f33"/><path fill="none" stroke="#c6cf7e" stroke-width="1.500" stroke-dasharray="4 3" d="M4 16q16-9 32 0M2 22h36M4 28q16 9 32 0"/><path fill="#d9d39a" d="M38 20l2 2-2 2z"/>`,
  watermelon: `<path fill="#2f6b34" d="M2 12h36a18 18 0 0 1-36 0z"/><path fill="#e8efc8" d="M4.500 12h31a15.500 15.500 0 0 1-31 0z"/><path fill="#dd3a3f" d="M7 12h26a13 13 0 0 1-26 0z"/><path stroke="#2a1713" stroke-width="2.200" stroke-linecap="round" d="M14 16v.1M20 19v.1M26 16v.1M17 21v.1M23 21v.1"/>`,
  fig: `<path fill="#4c2a55" d="M20 3c2 6 5 8 9 13 6 8 2 21-9 21S5 24 11 16c4-5 7-7 9-13z"/><path fill="none" stroke="#8b6a98" stroke-width="1.300" d="M20 8c-4 8-7 16-4 27M20 8c4 8 7 16 4 27M20 8v28"/>`,
  grape: `${stem('M20 10V3h5')}${[[11, 13], [20, 12], [29, 13], [7, 20], [15.5, 20], [24.5, 20], [33, 20], [11, 27], [20, 27], [29, 27], [15.5, 33], [24.5, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.200" fill="#b9bf4f" stroke="#8b9433" stroke-width=".8"/>`).join('')}`,
  pomegranate: `<path fill="#c23a35" d="M20 8c10 0 16 6 16 14s-7 15-16 15S4 30 4 22 10 8 20 8z"/><path fill="#8f2424" d="M15 10l-2-7 4 3 3-4 3 4 4-3-2 7z"/><path fill="#f0a08a" opacity=".5" d="M9 21a11 11 0 0 1 7-8 16 16 0 0 0-7 8z"/>`,
  persimmon: `<path fill="#ec6a1f" d="M20 11c12 0 17 4 17 12S30 37 20 37 3 31 3 23s5-12 17-12z"/><path fill="#6d7f3a" d="M20 15c-5 2-9 0-11-3 4 0 6-1 8-3 0-2 1-4 3-5 2 1 3 3 3 5 2 2 4 3 8 3-2 3-6 5-11 3z"/><path fill="#fff" opacity=".3" d="M7 23a10 8 0 0 1 5-6 14 12 0 0 0-5 6z"/>`,
  quince: `<path fill="#e3c23c" d="M20 6c5 0 6 4 8 7 6 4 8 9 6 15-2 7-8 9-14 9S8 35 6 28c-2-6 0-11 6-15 2-3 3-7 8-7z"/><path fill="none" stroke="#b7932a" stroke-width="1.400" d="M13 15q-5 8-2 17M27 15q5 8 2 17"/>${stem('M20 7V3')}`,
  custard: `<path fill="#9dba6a" d="M20 6c10 0 15 6 14 14-1 9-7 17-14 17S7 29 6 20C5 12 10 6 20 6z"/><path fill="none" stroke="#6f8f42" stroke-width="1.500" d="M8 15q3 5 6 0 3 5 6 0 3 5 6 0 3 5 6 0M7 22q3.500 5 6.500 0 3 5 6.500 0 3 5 6.500 0 3 5 6.500 0M10 29q3 5 6 0 2.500 5 5 0 2.500 5 6 0"/>${stem('M20 7V3')}`,
};
F.breva = F.fig;   // the fig tree gives twice: brevas in June, figs from August
const PILE = [[12, 7, -14], [44, 2, 8], [76, 3, -6], [106, 8, 16], [-3, 29, 10], [28, 25, -10], [59, 24, 4], [90, 26, 14], [117, 30, -8], [12, 48, 6], [44, 46, -12], [76, 46, 10], [106, 49, -4]];
const L = { es: 'es', en: 'en-GB', de: 'de', uk: 'uk' }, small = (s) => s.replace(/(\d\.\d)00\b/g, '$1');
export default {
  html(c, page, b) {
    const month = (m, how) => new Date(Date.UTC(2027, m, 15)).toLocaleDateString(L[c.lang], { month: how, timeZone: 'UTC' }).replace('.', '');
    const crate = (k) => `<li data-crate><svg viewBox="0 0 154 116" aria-hidden="true"><path class="in" d="M2 60h150v40H2z"/>${PILE.map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r} 20 20)"><use href="#f-${k}" width="40" height="40" style="--i:${i}"/></g>`).join('')}<path class="wood" d="M0 74h154v40H0z"/><path class="gap" d="M0 87h154M0 101h154M9 74v40M145 74v40"/></svg><b>${nb(b.names[k])}</b></li>`;
    return sec('stall', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${small(Object.entries(F).map(([k, d]) => `<symbol id="f-${k}" viewBox="0 0 40 40">${d}</symbol>`).join(''))}</svg>${head(b)}<div class="year" role="group" aria-label="${esc(b.pick)}">${YEAR.map((_, m) => `<button type="button" data-m="${m}" aria-label="${esc(month(m, 'long'))}" aria-pressed="${m === 0}">${esc(month(m, 'short'))}</button>`).join('')}</div><div class="shop"><div class="awning" aria-hidden="true"></div><ul data-stall='${json({ year: YEAR, names: b.names })}' aria-live="polite">${YEAR[0].map(crate).join('')}</ul></div><details class="words"><summary>${nb(b.all)}</summary><dl class="rows">${YEAR.map((K, m) => `<div><dt>${esc(month(m, 'long'))}</dt><dd>${esc(K.map((k) => (c.lang === 'de' ? b.names[k] : b.names[k].toLowerCase())).join(', '))}</dd></div>`).join('')}</dl></details><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.stall{background:#e6f0f8}
.year{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin-top:1.6rem;max-width:920px}
.year button{min-height:48px;padding:0;border:2px solid var(--tinta);border-radius:0;background:#fff;color:var(--tinta);font:inherit;font-weight:800;cursor:pointer}
.year button[aria-pressed=true]{background:var(--tinta);color:#fff}
.shop{max-width:920px;margin-top:2rem}
.awning{height:74px;background:repeating-linear-gradient(90deg,var(--azul) 0 46px,#fff 46px 92px);-webkit-mask:radial-gradient(circle at 23px 51px,#000 23px,transparent 23.5px) 0 0/46px 100%,linear-gradient(#000 0 0) 0 0/100% 51px no-repeat;mask:radial-gradient(circle at 23px 51px,#000 23px,transparent 23.5px) 0 0/46px 100%,linear-gradient(#000 0 0) 0 0/100% 51px no-repeat;filter:drop-shadow(0 3px 0 rgba(16,38,60,.18))}
.shop ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.8rem 1.6rem;padding:1.4rem 1.6rem 2rem;background:var(--piedra)}
.shop li{text-align:center}
.shop svg{width:100%;height:auto;overflow:visible}
.shop .in{fill:#8a6236}.shop .wood{fill:#c99a5b}.shop .gap{fill:none;stroke:#8a6236;stroke-width:2.4}
.shop b{display:inline-block;margin-top:-.55rem;position:relative;padding:.3rem .8rem .35rem;background:var(--sol);font-weight:900;font-size:1.1875rem;line-height:1.15}
.pg .words{margin-top:1.3rem;max-width:920px}
.words .rows dt::first-letter{text-transform:uppercase}
.words .rows>div{display:grid;grid-template-columns:9rem 1fr}
.words .rows dd{max-width:none;text-align:left;font-weight:400}
@media (prefers-reduced-motion:no-preference){.shop .new use{animation:drop .42s cubic-bezier(.2,.8,.3,1) backwards;animation-delay:calc((13 - var(--i))*16ms)}@keyframes drop{from{transform:translateY(-34px);opacity:0}}}
@media (max-width:699px){.year{grid-template-columns:repeat(6,minmax(0,1fr))}.shop{margin-inline:-.6rem}.awning{height:58px;background:repeating-linear-gradient(90deg,var(--azul) 0 32px,#fff 32px 64px);-webkit-mask:radial-gradient(circle at 16px 42px,#000 16px,transparent 16.5px) 0 0/32px 100%,linear-gradient(#000 0 0) 0 0/100% 42px no-repeat;mask:radial-gradient(circle at 16px 42px,#000 16px,transparent 16.5px) 0 0/32px 100%,linear-gradient(#000 0 0) 0 0/100% 42px no-repeat}.shop ul{gap:1.3rem .7rem;padding:1rem .7rem 1.4rem}.shop b{padding:.2rem .45rem .25rem;font-size:1.0625rem}.words .rows>div{grid-template-columns:6.5rem 1fr;gap:.6rem}}`,
  js: `const box = root.querySelector('[data-stall]');
      if (box) {
        const D = JSON.parse(box.dataset.stall), B = [...root.querySelectorAll('.year button')], C = [...box.querySelectorAll('[data-crate]')];
        const show = (m) => { for (const b of B) b.setAttribute('aria-pressed', +b.dataset.m === m); C.forEach((li, i) => { const k = D.year[m][i]; li.classList.remove('new'); for (const u of li.querySelectorAll('use')) u.setAttribute('href', '#f-' + k); li.querySelector('b').textContent = D.names[k]; if (!still) { void li.offsetWidth; li.classList.add('new'); } }); };
        for (const b of B) b.addEventListener('click', () => show(+b.dataset.m)); show(new Date().getMonth());
      }`,
};
