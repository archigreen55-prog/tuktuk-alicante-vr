import { esc, nb, sec, head, hm } from './kit.mjs';
// the castle: hours by season as bars over the day, the row of today is lit, the days it stays shut
export default {
  html(c, page, b) {
    const { from, to, rows, last, shut } = page.block, x = (m) => ((m - from) / (to - from) * 100).toFixed(2) + '%', ticks = []; for (let m = Math.ceil(from / 120) * 120; m <= to; m += 120) ticks.push(m);
    return sec('seasons', `${head(b)}<p class="today" data-today hidden></p><div class="bars" data-seasons='${esc(JSON.stringify({ rows, last, shut, say: b.say }))}'><div class="axis" aria-hidden="true">${ticks.map((m) => `<i style="left:${x(m)}">${m / 60}</i>`).join('')}</div><ul>${rows.map(([a, z, o, e], i) => `<li data-row="${i}"><b>${nb(b.rows[i])}</b><span class="track" aria-hidden="true">${ticks.map((m) => `<i style="left:${x(m)}"></i>`).join('')}<em style="left:${x(o)};width:${((e - o) / (to - from) * 100).toFixed(2)}%"></em></span><span class="say"><strong>${hm(o)}–${hm(e)}</strong> ${nb(b.last(hm(e - last)))}</span></li>`).join('')}</ul></div><p class="shut"><b>${nb(b.shutTitle)}</b> ${nb(b.shut)}</p>`);
  },
  css: `.seasons{background:#eef4fa}


.bars{position:relative;margin-top:1.6rem;--lab:15rem;--say:15.5rem}
.bars .axis{position:relative;height:1.5rem;margin:0 var(--say) 0 var(--lab);font-size:1rem;color:#38495c}
.bars .axis i{position:absolute;transform:translateX(-50%);font-style:normal;font-variant-numeric:lining-nums tabular-nums}
.bars li{display:grid;grid-template-columns:var(--lab) minmax(0,1fr) var(--say);align-items:center;min-height:3.1rem;border-top:1px solid #c3d3e3}
.bars li b{font-weight:800}
.bars .track{position:relative;height:100%;min-height:3.1rem}
.bars .track i{position:absolute;top:0;bottom:0;width:1px;background:#d5e1ed}
.bars .track em{position:absolute;top:50%;height:16px;margin-top:-8px;background:var(--azul);border-radius:4px}
.bars .say{padding-left:1.2rem;font-size:1.0625rem}
.bars .say strong{font-weight:800;margin-right:.3rem;font-variant-numeric:lining-nums tabular-nums}
.bars li.now em{background:var(--rojo)}
.bars li{position:relative}
.bars li.now::before{content:"";position:absolute;left:-1.05rem;top:50%;width:.62rem;height:.62rem;margin-top:-.31rem;border-radius:50%;background:var(--rojo)}
.seasons .shut{margin-top:1.4rem;max-width:66ch}
.seasons .shut b{font-weight:800}
@media (max-width:759px){.bars{--lab:0rem;--say:0rem}.bars li{grid-template-columns:minmax(0,1fr);padding:.6rem 0 .7rem}.bars li.now::before{top:1.35rem;left:-.95rem}.bars .track{min-height:1.5rem;order:3;margin-top:.2rem}.bars .track em{height:14px;margin-top:-7px}.bars .say{padding:0}}`,
  js: `const box = root.querySelector('[data-seasons]');
    if (box) {
      const D = JSON.parse(box.dataset.seasons), out = root.querySelector('[data-today]'), P = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
      const md = P.month + '-' + P.day, now = +P.hour * 60 + +P.minute, i = D.rows.findIndex(([a, z]) => (a <= z ? md >= a && md <= z : md >= a || md <= z)), r = D.rows[i], hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
      if (r) { box.querySelector('[data-row="' + i + '"]').classList.add('now'); const s = D.shut.includes(md) ? D.say.shut : now < r[2] ? D.say.before : now < r[3] - D.last ? D.say.open : D.say.after; out.textContent = s.replace('{a}', hm(r[2])).replace('{b}', hm(r[3])).replace('{c}', hm(r[3] - D.last)); out.hidden = false; }
    }`,
};
