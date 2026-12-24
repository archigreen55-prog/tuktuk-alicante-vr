import { nb, sec, head, esc } from './kit.mjs';
// One photo that comes closer: the picture stays, the text goes by, and each piece of text brings its own detail up. page.block: { src, w, h, big: the wider file, credit: [name, licence, url], pins: { id: [x, y, scale] } in parts of the picture, more: { id: key of a second photo } }
export default {
  html(c, page, b) {
    const q = page.block, ids = Object.keys(q.pins), more = Object.entries(q.more || {}).map(([id, key]) => [id, c.photo(key)]), who = ([a, l, u]) => `<a href="${u}">${esc(a)}</a>, ${esc(l)}`;
    return sec('zoom', `${head(b)}<div class="look" data-zoom><figure><div class="lens"><img src="${c.img}${q.src}.webp"${q.big ? ` srcset="${c.img}${q.src}.webp ${q.w}w, ${c.img}${q.src}-${q.big}.webp ${q.big}w" sizes="(min-width:760px) 1100px, 200vw"` : ''} width="${q.w}" height="${q.h}" alt="${esc(b.alt)}" loading="lazy" decoding="async">${ids.map((id, i) => `<a href="#look-${i + 1}" data-pin="${i}" style="left:${(q.pins[id][0] * 100).toFixed(1)}%;top:${(q.pins[id][1] * 100).toFixed(1)}%" aria-label="${esc(`${i + 1}. ${b.parts[id][0]}`)}">${i + 1}</a>`).join('')}</div></figure><ol>${ids.map((id, i) => `<li id="look-${i + 1}" data-to="${q.pins[id].join(' ')}"><h3><span class="num">${i + 1}</span>${nb(b.parts[id][0])}</h3><p>${nb(b.parts[id][1])}</p>${more.filter((m) => m[0] === id).map((m) => `<img src="${m[1].src}" width="640" height="480" alt="${esc(b.parts[id][0])}" loading="lazy" decoding="async">`).join('')}</li>`).join('')}</ol></div><p class="fine">${nb(b.note)} ${who(q.credit)}.${more.length ? ` ${nb(b.more)} ${more.map((m) => who([m[1].credit.author, m[1].credit.license, m[1].credit.sourceUrl])).join('; ')}.` : ''}</p>`);
  },
  css: `.pg .zoom{background:#e6f0f8;overflow:clip}
.look{display:grid;grid-template-columns:minmax(0,30rem) minmax(0,1fr);gap:clamp(2rem,6vw,5rem);margin-top:2rem}
.look figure{position:sticky;top:1.25rem;align-self:start;overflow:hidden;background:#9cc3e6}
.lens{position:relative;transform-origin:0 0;transition:transform .9s cubic-bezier(.4,0,.2,1)}
.lens img{width:100%;height:auto}
.pg .lens a{position:absolute;display:grid;place-items:center;width:2.1rem;height:2.1rem;margin:-1.05rem;border-radius:50%;border:2px solid #fff;background:var(--rojo);color:#fff;font-weight:900;font-size:1.1875rem;line-height:1;text-decoration:none;transition:transform .9s cubic-bezier(.4,0,.2,1),opacity .4s}
.look.near .lens a{opacity:0;pointer-events:none}
.look li{padding:1.4rem 0 1.6rem;border-top:1px solid #b9cbdb;scroll-margin-top:30vh}
.look li:last-child{border-bottom:1px solid #b9cbdb}
.look h3{display:flex;gap:.6rem;align-items:flex-start;margin-bottom:.4rem}
.look li p{max-width:46ch}
.look li>img{width:min(100%,20rem);height:auto;aspect-ratio:4/3;object-fit:cover;margin-top:.9rem}
.look li.on .num{background:var(--sol);color:var(--tinta)}
@media (prefers-reduced-motion:reduce){.lens,.pg .lens a{transition:none}}
@media (min-width:760px){.look ol{padding:12vh 0}.look li{min-height:11.5rem}}
@media (max-width:759px){.look{display:block;margin-inline:-1.25rem}.look figure{position:sticky;top:0;z-index:2;height:46vh;min-height:300px;box-shadow:0 6px 14px rgba(16,38,60,.16)}.lens{width:min(100%,60vh);margin-inline:auto}.look figure{display:block}.look ol{padding:1rem 1.25rem 30vh}.look li{min-height:44vh;scroll-margin-top:50vh}.look li:last-child{min-height:0}}`,
  js: `const box = root.querySelector('[data-zoom]');
      if (box) {
        const fig = box.querySelector('figure'), lens = box.querySelector('.lens'), L = [...box.querySelectorAll('li')]; let on = -2;
        const go = (i) => { if (i === on) return; on = i; L.forEach((li, k) => li.classList.toggle('on', k === i)); box.classList.toggle('near', i >= 0); const W = fig.clientWidth, H = fig.clientHeight, w = lens.offsetWidth, h = lens.offsetHeight, l = lens.offsetLeft;
          if (i < 0) { const k = Math.min(1, H / h); lens.style.transform = k < 1 ? 'translate(' + (w * (1 - k) / 2) + 'px,0) scale(' + k + ')' : 'none'; return; }
          const [x, y, s] = L[i].dataset.to.split(' ').map(Number), min = (v, a, b) => Math.max(a, Math.min(b, v)); lens.style.transform = 'translate(' + min(W / 2 - l - x * w * s, W - l - w * s, -l) + 'px,' + min(H / 2 - y * h * s, H - h * s, 0) + 'px) scale(' + s + ')'; };
        const pick = () => { const r = box.getBoundingClientRect(), phone = getComputedStyle(box).display === 'block', line = phone ? innerHeight * 0.66 : innerHeight * 0.45; if (r.top > innerHeight || r.bottom < 0) return; let i = -1; L.forEach((li, k) => { if (li.getBoundingClientRect().top < line) i = k; }); go(i); };
        addEventListener('scroll', pick, { passive: true }); addEventListener('resize', () => { on = -2; pick(); }); const im = box.querySelector('img'); if (!im.complete) im.addEventListener('load', () => { on = -2; pick(); }); go(-1); pick();
      }`,
};
