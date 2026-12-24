import { nb, sec, esc } from './kit.mjs';
// A street folded flat: the houses lie to the left and to the right of it, as wide as on the map and with as many floors, and a tuk-tuk drives down it while the page is scrolled. The houses it has passed light their windows.
// page.block, all in metres from the top of the street: { long, water, left, right: [[from, to, from the middle of the street, floors, colour, { floor, band, tower }]], trees: [from, to], figs: [[metre, offset, crown]], marks: { stop: [metre, offset, side, [metre, offset] of a monument with a line to its number] }, turns: [[side, metre, offset, place]] }
// words: { title, intro, alt, old, new, turns: { place: name }, end, note }
const W = 248, X = 120, T = 8, SEA = 26, BACK = [16, 38, 60], WALL = [0xf3e6cf, 0xe9d3b0, 0xdcb78f, 0xf5efe6, 0xe8c3a8, 0xd9a47e, 0xefdcc0, 0xc98f6b, 0xf1d9d0, 0xe3cfa3, 0xb9553c];   // the walls of the game and one of red brick
const dusk = (c) => '#' + [16, 8, 0].map((s, i) => Math.round(((c >> s) & 255) * 0.78 + BACK[i] * 0.22).toString(16).padStart(2, '0')).join('');
const pc = (v, of) => (v / of * 100).toFixed(2) + '%';
// a tile of windows: 5 along the street, 6 floors; the lit tiles leave some of them dark
const some = (seed) => (i) => ((i * 7919 + seed * 104729) % 997) / 997;
const tile = (id, fill, keep, long) => `<pattern id="st-${id}" width="18" height="15" patternUnits="userSpaceOnUse"><path fill="${fill}" d="${Array.from({ length: 30 }, (_, k) => (keep(k) ? `M${(k % 6) * 3 + 0.8} ${Math.floor(k / 6) * 3 + (long ? 0.15 : 0.75)}h1.6v${long ? 2.7 : 1.5}h-1.6z` : '')).join('')}"/></pattern>`;
const house = (side) => ([a, z, off, n, col, o = {}], i) => {
  const wide = z - a - 0.5, fl = o.floor || 3, h = 4 + (n - 1) * fl + 0.9, rows = Math.max(1, Math.floor((wide - 0.4) / 3)), k = o.band ? 'b' : 'w', win = (id, cls) => `<rect${cls} width="${(n - 1) * 3}" height="${rows * 3}" fill="url(#st-${id})"/>`;
  return `<g class="h" data-a="${a}" transform="translate(${X + side * off} ${a + T})${side < 0 ? 'scale(-1 1)' : ''}"><path fill="${dusk(WALL[col])}" d="M0 0h${h.toFixed(1)}v${wide}H0z${o.tower ? `M${h.toFixed(1)} ${o.tower[0]}h${o.tower[2]}v${o.tower[1]}h-${o.tower[2]}z` : ''}"/><g transform="translate(4 ${((wide - rows * 3) / 2).toFixed(2)})${fl === 3 ? '' : `scale(${fl / 3} 1)`}">${win(k, '')}${win(k + (1 + (i * 5 + (side > 0 ? 2 : 0)) % 4), ' class="l"')}</g><path class="shop" d="M1.7 .9V${(wide - 0.9).toFixed(1)}"/><path class="l shop" d="M1.7 .9V${(wide - 0.9).toFixed(1)}"/></g>`;
};
const TUK = '<svg viewBox="0 0 26 48" aria-hidden="true"><path d="M8 38C8 44 10 47.4 13 47.4S18 44 18 38z" fill="#ffc531"/><rect x="2.6" y="30" width="3.6" height="8" rx="1.8" fill="#10263c"/><rect x="19.8" y="30" width="3.6" height="8" rx="1.8" fill="#10263c"/><path d="M3.4 3.6Q13-.6 22.6 3.6V36Q13 40 3.4 36z" fill="#ffc531"/><path d="M4.6 8Q13 5.6 21.4 8V33.6Q13 36.4 4.6 33.6z" fill="#12804a"/><path d="M8.8 7.6V34.6M13 7V35.2M17.2 7.6V34.6" stroke="#0d6238" stroke-width="1" fill="none"/><circle cx="13" cy="44.6" r="1.6" fill="#fff"/><path d="M5.4 3.9h3M17.6 3.9h3" stroke="#e2392c" stroke-width="1.8" stroke-linecap="round"/></svg>';

export default {
  html(c, page, b) {
    const q = page.block, L = q.long, H = T + q.water + SEA, y = (m) => pc(m + T, H), x = (off) => pc(X + off, W), t = page.t, name = (id) => (t.own && t.own[id] ? t.own[id][0] : t.labels[id]);
    const lit = [3, 11, 23, 5].map(some), defs = `<defs>${tile('w', '#22344b', () => true)}${tile('b', '#22344b', () => true, true)}${lit.map((f, i) => tile(`w${i + 1}`, '#ffd978', (k) => f(k) < 0.62) + tile(`b${i + 1}`, '#ffd978', (k) => f(k) < 0.62, true)).join('')}`
      + `<radialGradient id="st-glow"><stop stop-color="#ffe29a" stop-opacity=".62"/><stop offset="1" stop-color="#ffe29a" stop-opacity="0"/></radialGradient><pattern id="st-wave" width="14.4" height="9" patternUnits="userSpaceOnUse"><rect width="14.4" height="9" fill="#efe0c8"/>${[[1.5, '#c6281e'], [6, '#22262b']].map(([v, col]) => `<path fill="none" stroke="${col}" stroke-width="1.7" d="M0 ${v}q3.6-2.8 7.2 0t7.2 0"/>`).join('')}</pattern>`
      + `<pattern id="st-palm" width="7" height="7" patternUnits="userSpaceOnUse"><path stroke="#1f7a45" stroke-width=".8" stroke-linecap="round" d="M3.5 1.5v4M1.5 3.5h4M2.1 2.1l2.8 2.8M4.9 2.1L2.1 4.9"/><circle cx="3.5" cy="3.5" r=".7" fill="#0f5a30"/></pattern></defs>`;
    const trees = []; for (let m = q.trees[0]; m < q.trees[1]; m += 9.5) for (const s of [-1, 1]) if (!q.gaps.some(([a, z]) => m > a - 1 && m < z + 1)) trees.push(`M${X + s * 7.2} ${(m + T).toFixed(1)}h0`);
    const lamps = []; for (let m = 6; m < L; m += 19) for (const s of [-1, 1]) lamps.push(`<g class="lamp" data-a="${m}"><circle class="l" cx="${X + s * 5.4}" cy="${m + T}" r="5.6" fill="url(#st-glow)"/><circle cx="${X + s * 5.4}" cy="${m + T}" r=".8"/></g>`);
    const boats = [[34, 9, -20], [58, 13, 12], [84, 8, 4], [150, 11, -12], [182, 14, 18], [214, 9, -6]].map(([bx, by, r]) => `<g data-a="${L}" transform="translate(${bx} ${T + q.water + by})rotate(${r})"><path d="M-5 0Q-4-2.2 2-2 5-1.6 7 0 5 1.6 2 2-4 2.2-5 0z" fill="#dfe8f0"/><circle class="l" cx="-1" r="1.1" fill="#ffd978"/></g>`).join('');
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.alt)}">${defs}<path fill="#22364f" d="M${X - 10} 0h20v${T + L + 6}h-20z"/><path fill="#0b1829" d="M${X - 5} 0h10v${T + L + 6}h-10z"/><path stroke="#5b6d82" stroke-width=".5" stroke-dasharray="3 4" d="M${X} 0v${T + L}"/>`
      + `${q.turns.map(([s, m, off]) => `<path class="way" d="M${X + s * 6} ${m + T}H${X + s * off}"/>`).join('')}${q.left.map(house(-1)).join('')}${q.right.map(house(1)).join('')}${Object.values(q.marks).filter((k) => k[3]).map(([m, off, s, at]) => `<path class="way on" d="M${X + s * at[1]} ${at[0] + T}L${X + s * off} ${m + T}"/><path fill="#fff" d="M${X + s * at[1] - 3} ${at[0] + T - 3}h6v2h-2v2h-2v2h-2z"/>`).join('')}<path stroke="#1d6b43" stroke-width="5.2" stroke-linecap="round" fill="none" d="${trees.join('')}"/>${lamps.join('')}`
      + `${q.figs.map(([m, off, r]) => `<g><circle cx="${X + off}" cy="${m + T}" r="${r / 2}" fill="#17603a"/><circle cx="${X + off - r * 0.1}" cy="${m + T - r * 0.1}" r="${r * 0.3}" fill="#23794b"/></g>`).join('')}`
      + `<g data-a="${L - 4}" class="paving"><path fill="url(#st-wave)" d="M-1008 ${T + L + 5}h2264v32h-2264z"/>${[557, 563.5, 571, 577.5].map((m, i) => `<g transform="translate(${i % 2 * 3.5} ${T + m - 3.5})"><path fill="url(#st-palm)" d="M-1008 0h2264v7h-2264z"/></g>`).join('')}</g><path fill="#0b1829" d="M-1008 ${T + 584}h2264v14h-2264z"/><path stroke="#5b6d82" stroke-width=".5" stroke-dasharray="3 4" d="M-1008 ${T + 591}h2264"/>`
      + `<path fill="#0a4a86" d="M-1008 ${T + q.water}h2264v400h-2264z"/><path stroke="#efe0c8" stroke-width="1.6" d="M-1008 ${T + q.water}h2264"/>${boats}</svg>`;
    const mark = (id) => { const [m, off, s = 1] = q.marks[id], n = page.stops.indexOf(id) + 1; return `<li${s < 0 ? ' class="l"' : ''} style="${s < 0 ? `right:${pc(W - X + off, W)}` : `left:${x(off)};max-width:${pc(W - X - off + 5, W)}`};top:${y(m)}"><a href="#stop-${n}"><i>${n}</i><span>${esc(name(id))}</span></a></li>`; };
    const turn = ([s, m, off, id]) => { const u = c.has(id) && c.page(id, c.lang), w = `<span>${nb(b.turns[id])}</span>`; return `<li class="${s < 0 ? 'l' : 'r'}" style="${s < 0 ? `right:${pc(W - X + off + 1.5, W)}` : `left:${x(off + 1.5)}`};top:${y(m)}">${u ? `<a href="${u}">${w}</a>` : w}</li>`; };
    return sec('strip', `<div class="down"><div class="say"><h2>${nb(b.title)}</h2><p class="intro">${nb(b.intro)}</p></div><div class="street" data-street data-long="${L}" data-top="${T}" data-all="${H}" data-end="${esc(b.end)}">${svg}<p class="half l" style="right:${pc(W - X + q.halves[0][1], W)};top:${y(q.halves[0][0])}">${esc(b.old)}</p><p class="half" style="left:${x(q.halves[1][1])};top:${y(q.halves[1][0])}">${esc(b.new)}</p><ul class="turns">${q.turns.map(turn).join('')}</ul><ol class="marks">${Object.keys(q.marks).map(mark).join('')}</ol><div class="lane" style="top:${y(0)};bottom:${pc(H - T - L, H)}"><div class="tt" aria-hidden="true">${TUK}<b>${L}\u00a0m</b></div></div></div><p class="fine">${nb(b.note)}</p></div>`);
  },
  css: `.strip{padding-bottom:0;overflow:clip;background:var(--tinta);color:#fff}
.strip .fine{position:relative;z-index:1;margin-top:0;padding:.6rem 0 2.2rem;color:#fff}
.pg .strip .street a{color:#fff;text-decoration:none}
.street{position:relative;margin:4.4rem calc(50% - 50vw) 0}
.street>svg{width:100%;height:auto;overflow:visible}
.street .shop{fill:none;stroke:#22344b;stroke-width:2.3;stroke-dasharray:4.2 .9}.street .l.shop{stroke:#fff0c2}
.street .way{stroke:#9fb2c6;stroke-width:.7;stroke-dasharray:1.6 1.6}.street .way.on{stroke:#fff;stroke-dasharray:none}
.lamp circle:last-child{fill:#ffe9a8}
.street .l{transition:opacity .5s}.street .h{transition:opacity .7s}
.street.ready [data-a]:not(.on) .l{opacity:0}.street.ready .h:not(.on),.street.ready .paving:not(.on){opacity:.5}
.street .half,.street li{position:absolute;transform:translateY(-50%)}
.street .half{max-width:7rem;font-weight:900;font-size:1.65rem;line-height:.98;color:#9db4cb}.street .half.l{text-align:right}
.marks a{position:relative;display:flex;gap:.35rem;align-items:center;min-height:30px;font-weight:800;font-size:1.0625rem;line-height:1.02}
.marks i{flex:none;display:grid;place-items:center;width:27px;height:27px;border-radius:50%;border:2px solid #fff;background:var(--rojo);font-style:normal;font-weight:900;font-size:1rem;line-height:1}
.marks .l a{flex-direction:row-reverse}
.marks a:hover span,.turns a:hover span{text-decoration:underline}
.turns li{max-width:40%;font-weight:700;font-size:1rem;line-height:1.02;color:#dbe6f0}.turns .l{text-align:right}
.turns .l span::before{content:"← "}.turns .r span::after{content:"\\a0→"}
.turns a{display:flex;align-items:center;min-height:30px}
.lane{position:absolute;left:${pc(X, W)};width:26px;margin:-24px 0 -24px -13px}
.tt{position:sticky;top:44vh;width:26px;height:48px}
.tt svg{width:26px;height:48px;filter:drop-shadow(0 0 5px #0008);transition:transform .35s}.tt.up svg{transform:rotate(180deg)}
.tt b{position:absolute;left:50%;bottom:calc(100% + 5px);transform:translateX(-50%);padding:.1rem .5rem .16rem;background:var(--sol);color:var(--tinta);font-weight:900;font-size:1.1875rem;line-height:1.15;white-space:nowrap;font-variant-numeric:tabular-nums lining-nums}
@media (min-width:900px){.down{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,620px);grid-template-rows:1fr auto;gap:0 clamp(2rem,5vw,5rem)}
.street{grid-column:2;grid-row:1/3;margin:0}.down .say{position:sticky;top:3rem;align-self:start}.down{padding-bottom:3rem}.down .fine{align-self:end;padding:0}
.street .half{font-size:2.05rem;max-width:9rem}.marks a{font-size:1.1875rem}.turns li{font-size:1.0625rem}}
@media (max-width:379px){.marks a{font-size:.9375rem;gap:.25rem}}
@media (prefers-reduced-motion:reduce){.tt svg,.street .l,.street .h{transition:none}}`,
  js: `const street = root.querySelector('[data-street]');
      if (street) {
        const tt = street.querySelector('.tt'), num = tt.querySelector('b'), L = +street.dataset.long, all = +street.dataset.all, T = +street.dataset.top, lit = [...street.querySelectorAll('[data-a]')].map((e) => [+e.dataset.a, e]); let was = 0, busy = false;
        const go = () => { busy = false; const r = street.getBoundingClientRect(), q = tt.getBoundingClientRect(), m = Math.max(0, Math.min(L, (q.top + q.height / 2 - r.top) / r.height * all - T)); if (r.top > innerHeight || r.bottom < 0) return; num.textContent = m > L - 3 ? street.dataset.end : Math.round(L - m) + '\\u00a0m'; if (Math.abs(m - was) > 1.5) { tt.classList.toggle('up', m < was); was = m; } if (m > 0) lit.forEach(([a, e]) => { if (a <= m + 2) e.classList.add('on'); }); };
        street.classList.add('ready'); addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(go); } }, { passive: true }); addEventListener('resize', go); go();
      }`,
};
