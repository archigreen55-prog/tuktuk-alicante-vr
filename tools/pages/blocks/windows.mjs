import { nb, sec, head, esc } from './kit.mjs';
// Casa Carbonell: a window for every day of the year, twelve bays, one for each month; the reader's birthday lights its window
const dome = (k) => `<svg class="${k}" viewBox="0 0 80 100" aria-hidden="true"><path class="t" d="M39 0h2v14h-2z"/><path class="g" d="M34 22a6 8 0 0 1 12 0v6H34z"/><path class="g" d="M10 62a30 36 0 0 1 60 0z"/><path class="r" d="M40 26v36M26 31a34 60 0 0 0-5 31M54 31a34 60 0 0 1 5 31"/><path class="w" d="M6 62h68v7H6zM12 69h56v31H12z"/><path class="d" d="M20 100V84a5 5 0 0 1 10 0v16zM35 100V84a5 5 0 0 1 10 0v16zM50 100V84a5 5 0 0 1 10 0v16z"/></svg>`;
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], L = { es: 'es', en: 'en-GB', de: 'de', uk: 'uk' };
export default {
  html(c, page, b) {
    const month = (m, how) => new Date(Date.UTC(2027, m, 15)).toLocaleDateString(L[c.lang], { month: how, timeZone: 'UTC' });
    const bay = (n, m) => `<li><span class="bay" aria-hidden="true">${Array.from({ length: n }, (_, d) => `<i data-w="${m + 1}-${d + 1}"></i>`).join('')}</span><b>${esc(month(m, 'short').replace('.', ''))}</b></li>`;
    return sec('windows', `${head(b)}<div class="pick"><label>${nb(b.day)}<select data-day>${Array.from({ length: 31 }, (_, d) => `<option>${d + 1}</option>`).join('')}</select></label><label>${nb(b.month)}<select data-month>${DAYS.map((_, m) => `<option value="${m + 1}">${esc(month(m, 'long'))}</option>`).join('')}</select></label><output data-out aria-live="polite">${nb(b.start)}</output></div><div class="palace"><div class="roof">${dome('a')}${dome('b')}${dome('b c')}${dome('a d')}</div><ol data-windows='${JSON.stringify({ say: b.say, leap: b.leap, lang: L[c.lang] }).replace(/'/g, '&#39;')}'>${DAYS.map(bay).join('')}</ol><div class="arcade" aria-hidden="true"></div></div><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.windows{background:#dbeaf7}
.pick{display:flex;flex-wrap:wrap;align-items:end;gap:.8rem 1rem;margin-top:1.6rem}
.pick label{font-weight:800}
.pick select{display:block;min-height:48px;margin-top:.3rem;padding:0 2.2rem 0 .9rem;border:2px solid var(--tinta);border-radius:0;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%2310263c' stroke-width='2'/%3E%3C/svg%3E") no-repeat right .8rem center;color:var(--tinta);font:inherit;font-weight:400;appearance:none}
.pick output{flex:1 1 16rem;align-self:center;font-size:1.25rem;line-height:1.35}
.palace{margin-top:2.4rem}
.palace .roof{position:relative;height:104px}
.palace .roof svg{position:absolute;bottom:0;transform:translateX(-50%)}
.palace .b{width:86px;left:27%}.palace .b.c{left:73%}
.palace .a{width:44px;left:2.6%}.palace .a.d{left:97.4%}
.palace .g{fill:#aebcc3}.palace .t{fill:#8a999f}.palace .r{fill:none;stroke:#93a3ab;stroke-width:1.6}.palace .w{fill:#fff}.palace .roof .d{fill:#4e6474}
.palace ol{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:0 6px;padding:14px 12px 0;background:#f7f4ec;border-top:9px solid #fff;box-shadow:0 -2px 0 #d8cfbc}
.palace li{display:flex;flex-direction:column;text-align:center}
.palace li b{display:block;margin-top:auto;padding:.5rem 0 .55rem;font-weight:800;font-size:1rem}
.palace .arcade{height:58px;border-top:6px solid #fff;background:#b08d68 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='58'%3E%3Cpath d='M12 58V25a16 16 0 0 1 32 0v33z' fill='%233d4a52'/%3E%3Cpath d='M8 58V25a20 20 0 0 1 40 0v33' fill='none' stroke='%23c9aa86' stroke-width='3'/%3E%3C/svg%3E") repeat-x center bottom}
.bay{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px 4px}
.bay i{aspect-ratio:9/15;background:#4e6474;border-radius:2px;box-shadow:0 0 0 1.5px #fff,0 3px 0 1.5px #d8cfbc}
.bay i.on{background:var(--sol);box-shadow:0 0 0 3px var(--tinta),0 0 26px 9px rgba(255,197,49,.85);position:relative;z-index:2}
@media (max-width:899px){.palace ol{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 16px}.bay{grid-template-columns:repeat(7,minmax(0,1fr));gap:6px 4px}.palace .roof{height:72px}.palace .b{width:60px}.palace .a{width:32px;left:4.6%}.palace .a.d{left:95.4%}.palace .arcade{height:46px;background-size:auto 46px}}`,
  js: `const box = root.querySelector('[data-windows]');
      if (box) {
        const D = JSON.parse(box.dataset.windows), day = root.querySelector('[data-day]'), mon = root.querySelector('[data-month]'), out = root.querySelector('.pick [data-out]'), now = new Date();
        const show = (said) => { let d = +day.value, m = +mon.value; const leap = m === 2 && d === 29, max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; if (d > max) { d = max; day.value = d; } for (const e of box.querySelectorAll('.on')) e.classList.remove('on'); const w = box.querySelector('[data-w="' + (leap ? '2-28' : m + '-' + d) + '"]'); w.classList.add('on'); if (!said) return; let n = d; for (let i = 0; i < m - 1; i++) n += [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][i]; out.textContent = leap ? D.leap : D.say.replace('{d}', new Date(Date.UTC(2027, m - 1, d)).toLocaleDateString(D.lang, { day: 'numeric', month: 'long', timeZone: 'UTC' })).replace('{n}', n); };
        day.value = now.getDate(); mon.value = now.getMonth() + 1; show(false); for (const s of [day, mon]) s.addEventListener('change', () => show(true));
      }`,
};
