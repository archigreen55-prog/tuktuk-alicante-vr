import { nb, sec, head, esc, hm, json } from './kit.mjs';
// San Nicolás: when the door is open and for whom. A row a day from 8:00 to 21:00: stone = open for prayer, free; azure = the central nave with a ticket; the thin line = cloister and chapels with a ticket; a candle = Mass.
// page.block.seasons: { from, to, pray, mass, visit, nave }, each with three kinds of day: weekdays, Saturday, Sunday. The same function draws the rows here and in the page.
const A = 480, Z = 1260;
const row = (S, d, k, X) => { const bar = (c, [a, b]) => '<i class="' + c + '" style="left:' + X(a) + '%;width:' + (X(b) - X(a)).toFixed(2) + '%"></i>'; return S.pray[k].map((q) => bar('pray', q)).join('') + bar('visit', S.visit[k]) + bar('nave', [Math.max(S.nave[0], S.visit[k][0]), Math.min(S.nave[1], S.visit[k][1])]) + S.mass[k].map((m) => '<svg style="left:' + X(m) + '%" viewBox="0 0 12 30"><path class="fl" d="M6 0c3 4 4 6 4 8.500a4 4 0 0 1-8 0C2 6 4 4 6 0z"/><path class="wx" d="M3 14h6v16H3z"/></svg>').join(''); };
const X = (m) => +((m - 480) / 7.8).toFixed(2), kind = (i) => (i < 5 ? 0 : i - 4);
export default {
  html(c, page, b) {
    const S = page.block.seasons, list = new Intl.ListFormat(c.lang === 'uk' ? 'uk' : c.lang, { type: 'conjunction' }), span = ([a, z]) => `${hm(a)}–${hm(z)}`, D = (i, how) => new Date(Date.UTC(2027, 0, 4 + i)).toLocaleDateString(c.lang, { weekday: how, timeZone: 'UTC' }).replace('.', '');
    const say = (s, k) => b.say.replace('{f}', list.format(s.pray[k].map(span))).replace('{v}', span(s.visit[k])).replace('{n}', span([Math.max(s.nave[0], s.visit[k][0]), s.nave[1]])).replace('{m}', list.format(s.mass[k].map(hm)));
    const days = Array.from({ length: 7 }, (_, i) => `<li><button type="button" data-d="${i}" aria-pressed="false"><b><span>${esc(D(i, 'long'))}</span><span aria-hidden="true">${esc(D(i, 'short'))}</span></b><span class="track" data-track>${row(S[0], i, kind(i), X)}</span></button></li>`).join('');
    const hours = [8, 10, 12, 14, 16, 18, 20].map((h) => `<span style="left:${X(h * 60)}%">${h}:00</span>`).join('');
    return sec('candles', `${head(b)}<div class="season" role="group" aria-label="${esc(b.when)}">${S.map((s, i) => `<button type="button" data-s="${i}" aria-pressed="${!i}">${nb(b.seasons[i])}</button>`).join('')}</div><ul class="key"><li><i class="pray"></i>${nb(b.key[0])}</li><li><i class="nave"></i>${nb(b.key[1])}</li><li><i class="visit"></i>${nb(b.key[2])}</li><li><svg viewBox="0 0 12 30" aria-hidden="true"><path class="fl" d="M6 0c3 4 4 6 4 8.5a4 4 0 0 1-8 0C2 6 4 4 6 0z"/><path class="wx" d="M3 14h6v16H3z"/></svg>${nb(b.key[3])}</li></ul><div class="axis" aria-hidden="true"><div>${hours}</div></div><ol data-candles='${json({ S, say: b.say, lang: c.lang })}'>${days}</ol><p class="said" data-said aria-live="polite">${nb(b.tap)}</p><details class="words"><summary>${nb(b.all)}</summary>${S.map((s, i) => `<h3>${nb(b.seasons[i])}</h3><dl>${[0, 1, 2].map((k) => `<dt>${nb(b.days[k])}</dt><dd>${nb(say(s, k))}</dd>`).join('')}</dl>`).join('')}</details><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.candles{background:var(--tinta);color:#fff}
.candles .intro{color:#dfe8f2}
.season{display:flex;flex-wrap:wrap;gap:8px;margin-top:1.6rem}
.season button{min-height:48px;padding:.3rem 1rem;border:2px solid #fff;border-radius:0;background:none;color:#fff;font:inherit;font-weight:800;line-height:1.15;cursor:pointer}
.season button[aria-pressed=true]{background:#fff;color:var(--tinta)}
.key{display:flex;flex-wrap:wrap;gap:.5rem 1.8rem;margin-top:1.4rem!important;font-size:1.0625rem}
.key li{display:flex;align-items:center;gap:.6rem}
.key i{position:static;display:block;width:30px;flex:none}.key svg{width:11px;height:27px;flex:none}
.candles i.pray,.candles i.nave{height:18px;border-radius:4px}.candles i.pray{background:var(--piedra)}.candles i.nave{background:#58a9ec}.candles i.visit{height:4px;border-radius:2px;background:#58a9ec}
.candles .fl{fill:var(--sol)}.candles .wx{fill:#fff}
.axis,.candles ol button{display:grid;grid-template-columns:8.5rem minmax(0,1fr);width:100%}
.axis{margin-top:1.8rem;font-size:1rem;color:#c3d0de}.axis div{grid-column:2;position:relative;height:1.7rem}.axis span{position:absolute;transform:translateX(-50%)}.axis span:first-child{transform:none}
.candles ol button{align-items:center;min-height:62px;padding:0;border:0;border-top:1px solid #33475e;background:none;color:#fff;font:inherit;text-align:left;cursor:pointer}
.candles ol li:last-child button{border-bottom:1px solid #33475e}
.candles ol b{font-weight:800}.candles ol b span+span{display:none}
.candles ol button[aria-pressed=true]{background:#1c3650}.candles ol button[aria-pressed=true] b{color:var(--sol);padding-left:.7rem}
.track{position:relative;height:62px;background:repeating-linear-gradient(90deg,#24394f 0 1px,transparent 1px 15.3846%)}
.track i{position:absolute}.track i.pray,.track i.nave{bottom:12px}.track i.visit{bottom:5px}
.track svg{position:absolute;bottom:28px;width:11px;height:27px;margin-left:-5.5px}
.track u{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--rojo);box-shadow:0 0 0 1px #fff}
.said{min-height:4.4em;margin-top:1.1rem!important;max-width:62ch;font-size:1.25rem;line-height:1.4}
.pg .candles .fine{color:#c3d0de}.pg .candles summary{color:#fff}
.candles .words h3{margin-top:1.2rem;font-size:1.25rem}.candles .words dt{margin-top:.5rem;font-weight:800}.candles .words dd{max-width:70ch}
@media (max-width:699px){.season{display:grid;grid-template-columns:1fr 1fr}.season button{padding:.3rem .4rem}.key{display:grid;gap:.45rem}.axis,.candles ol button{grid-template-columns:2.6rem minmax(0,1fr)}.candles ol button[aria-pressed=true] b{padding-left:.35rem}.candles ol b span{display:none}.candles ol b span+span{display:inline}.axis span:nth-child(even){display:none}.track svg{width:8px;height:22px;margin-left:-4px}.said{font-size:1.1875rem;min-height:7em}}`.replace('8.500', '8.5'),
  js: `const box = root.querySelector('[data-candles]');
      if (box) {
        const D = JSON.parse(box.dataset.candles), S = D.S, B = [...root.querySelectorAll('.season button')], R = [...box.querySelectorAll('button')], said = root.querySelector('[data-said]'), now = new Date(), day = (now.getDay() + 6) % 7, min = now.getHours() * 60 + now.getMinutes();
        const X = (m) => +((m - 480) / 7.8).toFixed(2), kind = (i) => (i < 5 ? 0 : i - 4), row = ${row.toString().replace('8.500', '8.5')}, hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), span = (q) => hm(q[0]) + '–' + hm(q[1]), list = (L) => ('ListFormat' in Intl ? new Intl.ListFormat(D.lang, { type: 'conjunction' }).format(L) : L.join(', '));
        const md = String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0'), today = Math.max(0, S.findIndex((s) => (s.from < s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to))); let s = today, d = day;
        const draw = () => { B.forEach((b, i) => b.setAttribute('aria-pressed', i === s)); R.forEach((r, i) => { r.setAttribute('aria-pressed', i === d); r.querySelector('[data-track]').innerHTML = row(S[s], i, kind(i), X) + (s === today && i === day && min > 480 && min < 1260 ? '<u style="left:' + X(min) + '%"></u>' : ''); }); const k = kind(d), q = S[s], name = R[d].querySelector('b span').textContent; said.textContent = name.charAt(0).toUpperCase() + name.slice(1) + ': ' + D.say.replace('{f}', list(q.pray[k].map(span))).replace('{v}', span(q.visit[k])).replace('{n}', span([Math.max(q.nave[0], q.visit[k][0]), q.nave[1]])).replace('{m}', list(q.mass[k].map(hm))); };
        B.forEach((b, i) => b.addEventListener('click', () => { s = i; draw(); })); R.forEach((r, i) => r.addEventListener('click', () => { d = i; draw(); })); draw();
      }`,
};
