import { nb, sec, head, esc, json } from './kit.mjs';
// Things to find in a street: every one is drawn, tap it when you have found it. The page remembers (only in this browser).
// page.block: { key: name for the memory, items: ['ladybird' | 'snail' | 'fly' | 'butterfly' | 'tall' | 'house' | 'slide' | 'hop', …] }; words: names { mushroom, house, slide, hop }, count, done, found, open, again
const BASE = 142, pad = '<path d="M10 142c2-7 60-7 60 0s-60 7-60 0z" fill="#4f8478"/>';
const cap = (y, w, h, red = '#c8202b') => `<path d="M${40 - w} ${y}C${40 - w} ${y - h * 1.25} ${40 + w} ${y - h * 1.25} ${40 + w} ${y}c0 5-${w * 2} 5-${w * 2} 0z" fill="${red}"/><path d="M${40 - w} ${y}c4-5 ${w * 2 - 8}-5 ${w * 2} 0 0 5-${w * 2} 5-${w * 2} 0z" fill="#c9ba86"/><g fill="#fff"><ellipse cx="${40 - w * 0.5}" cy="${y - h * 0.42}" rx="${w * 0.15}" ry="${h * 0.12}"/><ellipse cx="${40 + w * 0.08}" cy="${y - h * 0.66}" rx="${w * 0.16}" ry="${h * 0.11}"/><ellipse cx="${40 + w * 0.56}" cy="${y - h * 0.36}" rx="${w * 0.13}" ry="${h * 0.13}"/><ellipse cx="${40 + w * 0.05}" cy="${y - h * 0.28}" rx="${w * 0.12}" ry="${h * 0.09}"/></g>`;
const tall = (y, on = '') => `${pad}<path d="M32 ${BASE}c2-30 3-${BASE - y - 34} 2-${BASE - y}h12c-1 ${BASE - y - 30} 1 ${BASE - y - 30} 3 ${BASE - y}z" fill="#efe2b4"/><path d="M32 ${BASE}c1-12 2-24 2-36h12c0 12 1 24 3 36z" fill="#9a6238"/>${cap(y + 3, 33, 27)}${on}`;
const D = {
  tall: tall(48),
  ladybird: tall(56, '<ellipse cx="22" cy="31" rx="13" ry="10" fill="#7c1522" transform="rotate(-24 22 31)"/><circle cx="11" cy="36" r="5" fill="#17171b"/><g fill="#17171b"><circle cx="20" cy="26" r="2.4"/><circle cx="27" cy="29" r="2.4"/><circle cx="21" cy="34" r="2.4"/></g>'),
  snail: tall(50, '<path d="M30 25c10 4 24 3 32-4l3 4c-8 7-24 8-35 4z" fill="#b9b08c"/><circle cx="44" cy="15" r="10" fill="#8f9a97"/><path d="M44 15m-5 0a5 5 0 1 1 5 5M62 22l3-8M65 24l6-6" fill="none" stroke="#5d4a36" stroke-width="2.2" stroke-linecap="round"/>'),
  fly: tall(62, '<ellipse cx="41" cy="33" rx="11" ry="7.5" fill="#17171b"/><circle cx="54" cy="31" r="5.5" fill="#17171b"/><path d="M40 29C34 18 24 16 18 20c4 7 12 10 22 9zM43 28c-1-11 5-18 12-19 0 8-4 15-12 19z" fill="#aeb9c4"/><circle cx="56" cy="29" r="1.8" fill="#fff"/>'),
  butterfly: tall(54, '<path d="M40 27C30 8 16 8 17 18c1 8 13 10 23 9zM40 27C50 8 64 8 63 18c-1 8-13 10-23 9z" fill="#e3a93a"/><path d="M40 27c-10 0-15 4-12 8s9 1 12-8zM40 27c10 0 15 4 12 8s-9 1-12-8z" fill="#d2762c"/><path d="M40 16v18" stroke="#17171b" stroke-width="3" stroke-linecap="round"/>'),
  house: `<path d="M20 ${BASE}c0-22 3-34 4-42h32c1 8 4 20 4 42z" fill="#efe2b4"/><path d="M33 ${BASE}v-20a7 7 0 0 1 14 0v20z" fill="#6b3f22"/><path d="M24 112h7v9h-7zM50 112h7v9h-7z" fill="#2d4d66"/><path d="M14 ${BASE}l4-14 3 12 4-10 2 12M54 ${BASE}l3-11 4 10 3-13 3 14z" fill="#4c8a33"/>${cap(102, 36, 34)}`,
  slide: `${pad}<path d="M20 58v82M34 58v82M20 74h14M20 90h14M20 106h14M20 122h14" fill="none" stroke="#17171b" stroke-width="3.4" stroke-linecap="round"/><path d="M18 58h18c6 0 9 5 11 12 5 22 9 50 20 58 2 2 5 2 7 2v8c-6 0-10-1-14-4-13-11-16-38-21-58-1-4-2-6-5-6H18z" fill="#f2b32c"/><path d="M16 42c0-6 22-6 22 0v14H16z" fill="#c8202b"/>`,
  hop: '<g fill="#fff" stroke="#17171b" stroke-width="2.4"><path d="M30 122h20v18H30zM30 104h20v18H30zM20 86h20v18H20zM40 86h20v18H40zM30 68h20v18H30zM20 50h20v18H20zM40 50h20v18H40z"/><path d="M20 50a20 18 0 0 1 40 0z" fill="#ffc531"/></g>',
};
const NAME = { house: 'house', slide: 'slide', hop: 'hop' };
export default {
  html(c, page, b) {
    const q = page.block, n = q.items.length, seen = {};
    const things = q.items.map((k, i) => { const w = NAME[k] || 'mushroom', no = seen[w] = (seen[w] || 0) + 1, many = q.items.filter((x) => (NAME[x] || 'mushroom') === w).length; return `<li><button type="button" data-i="${i}" aria-pressed="false"><svg viewBox="0 0 80 150" role="img" aria-label="${esc(b.names[w])}${many > 1 ? ' ' + no : ''}">${D[k]}</svg></button></li>`; }).join('');
    return sec('hunt', `${head(b)}</div><div class="brick" data-hunt='${json({ key: q.key, count: b.count, done: b.done, n })}'><div class="w"><p class="tally" hidden></p><ol class="finds">${things}</ol><p class="back"><button type="button" class="again" hidden>${esc(b.again)}</button></p></div></div><div class="w"><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.hunt{padding-bottom:clamp(3rem,7vw,5rem)}
.brick{margin-top:2.2rem;padding:1.6rem 0 1.4rem;background-color:#e9c873;background-image:radial-gradient(ellipse 210px 90px at 12% 74%,#7fa99b 98%,transparent),radial-gradient(ellipse 260px 100px at 47% 40%,#7fa99b 98%,transparent),radial-gradient(ellipse 200px 80px at 86% 82%,#7fa99b 98%,transparent)}
.brick .tally{min-height:3rem;font-size:1.75rem;font-weight:900;line-height:1.15;color:var(--tinta)}
.finds{display:grid;grid-template-columns:repeat(15,minmax(0,1fr));gap:0;list-style:none}
.finds button{display:block;width:100%;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.finds svg{display:block;width:100%;height:auto;overflow:visible}
.finds button:focus-visible{outline:4px solid #0a64b4;outline-offset:-2px}
.play .finds svg{filter:brightness(0);opacity:.3;transition:transform .25s}
.play .finds [aria-pressed=true] svg{filter:none;opacity:1;animation:pop .45s cubic-bezier(.3,1.7,.5,1)}
@keyframes pop{0%{transform:scale(.72)}100%{transform:none}}
.finds svg{transform-origin:50% 95%}
.brick .back{min-height:52px;margin-top:.6rem}.brick .again{min-height:48px;padding:.4rem 1.2rem;border:2px solid var(--tinta);border-radius:0;background:transparent;color:var(--tinta);font:inherit;font-weight:800;cursor:pointer}
.pg .brick [hidden]{display:none}
@media (max-width:1000px){.finds{grid-template-columns:repeat(5,minmax(0,1fr));gap:.4rem .2rem}.brick{background-image:radial-gradient(ellipse 130px 70px at 12% 34%,#7fa99b 98%,transparent),radial-gradient(ellipse 150px 74px at 92% 58%,#7fa99b 98%,transparent),radial-gradient(ellipse 150px 74px at 24% 90%,#7fa99b 98%,transparent)}}
@media (min-width:560px) and (max-width:1000px){.finds{max-width:620px}}
@media (prefers-reduced-motion:reduce){.play .finds [aria-pressed=true] svg{animation:none}}`,
  js: `const box = root.querySelector('[data-hunt]');
      if (box) {
        const D = JSON.parse(box.dataset.hunt), all = [...box.querySelectorAll('.finds button')], tally = box.querySelector('.tally'), again = box.querySelector('.again'), K = 'alicantuk.' + D.key; let got = [];
        try { got = JSON.parse(localStorage.getItem(K) || '[]').filter((i) => i >= 0 && i < D.n); } catch (e) { /* a private window: the page simply forgets */ }
        const show = () => { all.forEach((b, i) => b.setAttribute('aria-pressed', got.includes(i))); tally.textContent = got.length === D.n ? D.done : D.count.replace('{a}', got.length).replace('{b}', D.n); again.hidden = !got.length; try { localStorage.setItem(K, JSON.stringify(got)); } catch (e) { /* the same */ } };
        all.forEach((b, i) => b.addEventListener('click', () => { got = got.includes(i) ? got.filter((x) => x !== i) : [...got, i]; show(); })); again.addEventListener('click', () => { got = []; show(); });
        tally.hidden = false; tally.setAttribute('aria-live', 'polite'); box.classList.add('play'); show();
      }`,
};
