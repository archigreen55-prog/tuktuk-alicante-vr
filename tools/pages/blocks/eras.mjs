import { nb, sec, head, esc, json } from './kit.mjs';
// Time laid out as a corridor of 100 metres: every exhibit hangs where its age puts it, and the crowded end is drawn again larger. The button walks a visitor through it.
// page.block: { span: years of the whole corridor, near: years of its enlarged end, items: [[years ago, picture]] }; words: items [[name, when, text]]
const ICON = {   // signs, not portraits of the exhibits; d: what is dark on them
  axe: ['M32 5c10 11 16 23 16 34 0 12-7 20-16 20s-16-8-16-20C16 28 22 16 32 5z', 'M32 14l-5 13 6 8-7 9 6 8M40 27l-7 8 7 8'],
  skull: ['M32 7C17 7 9 16 9 29c0 8 4 12 8 15v11h8v-5h4v5h6v-5h4v5h8V44c4-3 8-7 8-15C55 16 47 7 32 7z', 'M23 27a5 5 0 1 0 .01 0zM41 27a5 5 0 1 0 .01 0zM32 38v4'],
  pot: ['M21 10h22l-3 9c10 4 15 11 15 20 0 12-10 19-23 19S9 51 9 39c0-9 5-16 15-20z', 'M22 23c6 2 14 2 20 0M13 32c12 4 26 4 38 0M12 40c13 4 27 4 40 0'],
  sheet: ['M7 15l48-5 3 41-48 5z', 'M12 20l39-4M14 51l39-4M19 41c-4-3-3-9 3-9h9c1-6 3-10 8-10 3 0 5 2 5 4l5 2-5 2c0 4-2 5-3 8-1 5-5 6-11 6-5 0-9-1-11-3z'],
  lady: ['M32 3C20 3 13 12 13 24v21C7 47 3 52 2 61h60c-1-9-5-14-11-16V24C51 12 44 3 32 3z', 'M32 13c-7 0-11 5-11 13v7c0 7 4 12 11 13M32 13l4 6-5 6 5 7-5 6 3 8M25 27h3M28 38h2M17 50c9 6 21 6 30 0M19 56c8 4 18 4 26 0'],
  hand: ['M28 3h8l1 10 9-2-3 8h-6v3c8 0 12 4 12 11 0 8-5 12-12 12v15c0 3-10 3-10 0V45c-7 0-11-4-11-12 0-7 4-11 11-11v-3h-6l-3-8 9 2z', 'M17 29h29M16 35h30M19 41h26'],
  lamp: ['M31 3h2v9c12 2 19 11 20 24H11c1-13 8-22 20-24zM8 39h48v6H8zM15 48h34l-4 9H19z', 'M22 28h.1M29 24h.1M36 24h.1M43 28h.1M26 32h.1M33 31h.1M40 32h.1'],
  fan: ['M4 34C10 17 20 9 32 9s22 8 28 25L35 55h-6z', 'M32 50L10 32M32 50L17 21M32 50L26 14M32 50L38 14M32 50L47 21M32 50L54 32'],
};
const icon = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true"><path class="f" d="${ICON[k][0]}"/><path class="d" d="${ICON[k][1]}"/></svg>`;
export default {
  html(c, page, b) {
    const q = page.block, sep = { en: ',', es: '.', de: '.', uk: '\u00a0' }[c.lang], num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, sep), at = (y) => (100 - y / q.span * 100).toFixed(2), near = (y) => (100 - y / q.near * 100).toFixed(1), first = 100 - q.near / q.span * 100;
    const dots = q.items.map(([y], i) => `<i data-i="${i}" style="left:${at(y)}%"></i>`).join(''), late = q.items.map(([y], i) => (y <= q.near ? `<i data-i="${i}" style="left:${near(y)}%">${i + 1}</i>` : '')).join('');
    return sec('eras', `${head(b)}<div class="walkway" data-eras='${json({ span: q.span, near: q.near, y: q.items.map((r) => r[0]), sep, ago: b.ago, now: b.now, empty: b.empty, again: b.again, names: b.items.map((r) => r[0]) })}'><div role="img" aria-label="${esc(b.alt)}"><div class="rail">${dots}<b class="me" hidden></b><span class="end" style="left:${first}%"></span></div><p class="scale"><span>${nb(b.ago.replace('{n}', num(q.span)))}</span><span>${nb(b.half)}</span><span>${nb(b.now)}</span></p><svg class="wedge" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true"><path d="M${first * 10} 0H1000V80H0z"/></svg><div class="rail near">${late}<b class="me" hidden></b></div><p class="scale"><span>${nb(b.near[0])}</span><span>${nb(b.near[1])}</span><span>${nb(b.near[2])}</span></p></div><p class="count" hidden><b data-ago></b> <span data-what></span></p><p><button type="button" hidden>${esc(b.walk)}</button></p></div>`
      + `<ol class="things">${q.items.map(([, k], i) => `<li data-i="${i}">${icon(k)}<div><h3><span>${i + 1}</span> ${nb(b.items[i][0])}</h3><p class="when">${nb(b.items[i][1])}</p><p>${nb(b.items[i][2])}</p></div></li>`).join('')}</ol><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.eras{background:#2b1a12;color:#fff}
.eras .fine{color:#e6d5c5}
.walkway{margin-top:2.4rem}
.rail{position:relative;height:64px;background:#4a3224;border-bottom:6px solid #8a6547}
.rail i{position:absolute;bottom:0;width:4px;height:44px;margin-left:-2px;background:#ffc531;font-style:normal}
.rail .end{position:absolute;top:0;bottom:-6px;right:0;border-left:2px solid #fff;background:rgba(255,197,49,.28)}
.rail .me{position:absolute;bottom:0;left:0;width:18px;height:50px;margin-left:-9px;background:no-repeat center/contain url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 50'%3E%3Cpath fill='%23fff' d='M9 0a5 5 0 1 1 0 10A5 5 0 1 1 9 0zM4 12h10v18h-1v20H9.8V33H8.2v17H5V30H4z'/%3E%3C/svg%3E")}
.rail .me[hidden]{display:none}
.rail.near{height:76px;background:#6a4a30}
.rail.near i{height:58px;width:28px;margin-left:-14px;padding-top:2px;background:#ffc531;color:#2b1a12;font-weight:900;font-size:1.125rem;line-height:1.3;text-align:center;clip-path:polygon(0 0,100% 0,100% 28px,58% 40px,58% 100%,42% 100%,42% 40px,0 28px)}
.wedge{display:block;width:100%;height:54px}.wedge path{fill:rgba(255,197,49,.2)}
.scale{display:flex;justify-content:space-between;gap:1rem;margin-top:.35rem;font-size:1.0625rem}
.count{min-height:3.4rem;margin-top:1rem;font-size:1.25rem;line-height:1.3}.count b{display:block;font-weight:900;font-size:1.75rem;font-variant-numeric:tabular-nums lining-nums}
.walkway button:disabled{opacity:.35}.walkway button{margin-top:.9rem;min-height:52px;padding:.55rem 1.4rem;border:2px solid #ffc531;border-radius:0;background:transparent;color:#fff;font:inherit;font-weight:800;cursor:pointer}
.things{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2.2rem 1.8rem;margin-top:2.6rem;list-style:none}
.things svg{display:block;width:84px;height:84px;margin-bottom:.7rem}.things .f{fill:#f0c67d}.things .d{fill:none;stroke:#2b1a12;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.things h3{font-size:1.3125rem;line-height:1.2}.things h3 span{color:#ffc531}.things .when{margin:.2rem 0 .45rem;font-weight:800;color:#ffdc8a}
.eras.go .things li,.eras.go .rail i{opacity:.22}.eras.go .things li.lit,.eras.go .rail i.lit{opacity:1}.things li,.rail i{transition:opacity .35s}
@media (max-width:1000px){.things{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:699px){.things{grid-template-columns:minmax(0,1fr);gap:1.6rem}.things li{display:grid;grid-template-columns:64px minmax(0,1fr);gap:1rem}.things svg{width:64px;height:64px}.scale{font-size:1rem;gap:.5rem}.scale span:nth-child(2){text-align:center}.scale span:nth-child(3){text-align:right}}`,
  js: `const box = root.querySelector('[data-eras]');
      if (box && !still) {
        const D = JSON.parse(box.dataset.eras), S = box.closest('.eras'), b = box.querySelector('button'), out = box.querySelector('.count'), ago = out.querySelector('[data-ago]'), what = out.querySelector('[data-what]'), [m1, m2] = box.querySelectorAll('.me'), all = S.querySelectorAll('[data-i]'); let t0 = 0, run = 0;
        const FAR = 7000, NEAR = 11000, num = (n) => String(n).replace(/\\B(?=(\\d{3})+$)/g, D.sep); b.hidden = false;
        const draw = (y) => {   // y: years ago
          m1.style.left = 100 - y / D.span * 100 + '%'; m2.hidden = y > D.near; m2.style.left = 100 - y / D.near * 100 + '%'; let last = -1; D.y.forEach((v, i) => { if (v >= y) last = i; }); all.forEach((e) => e.classList.toggle('lit', +e.dataset.i <= last));
          ago.textContent = y < 20 ? D.now : D.ago.replace('{n}', num(y > D.near ? Math.round(y / 500) * 500 : Math.round(y / 10) * 10)); what.textContent = last < 1 ? D.empty : D.names[last];
        };
        const step = (t) => { if (!run) return; const p = t - t0; draw(p < FAR ? D.span - (D.span - D.near) * p / FAR : Math.max(0, D.near * (1 - (p - FAR) / NEAR))); if (p < FAR + NEAR) requestAnimationFrame(step); else { run = 0; b.disabled = false; } };
        b.addEventListener('click', () => { S.classList.add('go'); out.hidden = m1.hidden = false; b.disabled = true; b.textContent = D.again; run = 1; t0 = performance.now(); requestAnimationFrame(step); });
      }`,
};
