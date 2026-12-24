import { nb, sec, head, esc } from './kit.mjs';
// Casa Carbonell: a window for every day of the year, twelve bays, one for each month; the reader's birthday lights its window
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], L = { es: 'es', en: 'en-GB', de: 'de', uk: 'uk' };
export default {
  html(c, page, b) {
    const month = (m, how) => new Date(Date.UTC(2027, m, 15)).toLocaleDateString(L[c.lang], { month: how, timeZone: 'UTC' });
    const bay = (n, m) => `<li><span class="bay" aria-hidden="true">${Array.from({ length: n }, (_, d) => `<i data-w="${m + 1}-${d + 1}"></i>`).join('')}</span><b>${esc(month(m, 'short').replace('.', ''))}</b></li>`;
    return sec('windows', `${head(b)}<div class="pick"><label>${nb(b.day)}<select data-day>${Array.from({ length: 31 }, (_, d) => `<option>${d + 1}</option>`).join('')}</select></label><label>${nb(b.month)}<select data-month>${DAYS.map((_, m) => `<option value="${m + 1}">${esc(month(m, 'long'))}</option>`).join('')}</select></label><output data-out aria-live="polite">${nb(b.start)}</output></div><div class="palace"><div class="roof" aria-hidden="true"><i></i><i></i></div><ol data-windows='${JSON.stringify({ say: b.say, leap: b.leap, lang: L[c.lang] }).replace(/'/g, '&#39;')}'>${DAYS.map(bay).join('')}</ol></div><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.windows{background:#dbeaf7}
.pick{display:flex;flex-wrap:wrap;align-items:end;gap:.8rem 1rem;margin-top:1.6rem}
.pick label{font-weight:800}
.pick select{display:block;min-height:48px;margin-top:.3rem;padding:0 2.2rem 0 .9rem;border:2px solid var(--tinta);border-radius:0;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%2310263c' stroke-width='2'/%3E%3C/svg%3E") no-repeat right .8rem center;color:var(--tinta);font:inherit;font-weight:400;appearance:none}
.pick output{flex:1 1 16rem;align-self:center;font-size:1.25rem;line-height:1.35}
.palace{margin-top:2rem}
.palace .roof{display:flex;justify-content:space-between;height:46px;padding:0 5%}
.palace .roof i{width:64px;height:46px;background:#c9d6df;border-radius:50% 50% 0 0/85% 85% 0 0;box-shadow:inset 0 -8px 0 #f7f4ec}
.palace ol{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:0 6px;padding:14px 12px 0;background:#f7f4ec;border-top:9px solid #fff;box-shadow:0 10px 0 #cfc6b3}
.palace li{text-align:center}
.palace li b{display:block;padding:.45rem 0 .5rem;font-weight:800;font-size:1rem}
.bay{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px 4px}
.bay i{aspect-ratio:9/15;background:#4e6474;border-radius:2px;box-shadow:0 0 0 1.5px #fff,0 3px 0 1.5px #d8cfbc}
.bay i.on{background:var(--sol);box-shadow:0 0 0 3px var(--tinta),0 0 26px 9px rgba(255,197,49,.85);position:relative;z-index:2}
@media (max-width:899px){.palace ol{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 16px}.bay{grid-template-columns:repeat(7,minmax(0,1fr));gap:6px 4px}.palace .roof{height:32px}.palace .roof i{width:48px;height:32px}}`,
  js: `const box = root.querySelector('[data-windows]');
      if (box) {
        const D = JSON.parse(box.dataset.windows), day = root.querySelector('[data-day]'), mon = root.querySelector('[data-month]'), out = root.querySelector('.pick [data-out]'), now = new Date();
        const show = (said) => { let d = +day.value, m = +mon.value; const leap = m === 2 && d === 29, max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; if (d > max) { d = max; day.value = d; } for (const e of box.querySelectorAll('.on')) e.classList.remove('on'); const w = box.querySelector('[data-w="' + (leap ? '2-28' : m + '-' + d) + '"]'); w.classList.add('on'); if (!said) return; let n = d; for (let i = 0; i < m - 1; i++) n += [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][i]; out.textContent = leap ? D.leap : D.say.replace('{d}', new Date(Date.UTC(2027, m - 1, d)).toLocaleDateString(D.lang, { day: 'numeric', month: 'long', timeZone: 'UTC' })).replace('{n}', n); };
        day.value = now.getDate(); mon.value = now.getMonth() + 1; show(false); for (const s of [day, mon]) s.addEventListener('change', () => show(true));
      }`,
};
