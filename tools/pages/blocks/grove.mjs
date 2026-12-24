import { nb, sec, head, esc, json } from './kit.mjs';
// Measured trees: a plan of the park with every crown at its place and size; a tap shows the tree from the side, with buses parked in its shade and people round its trunk.
// page.block: { ground: outline of the park, trees: [along, across, height, trunk (round, or null), crown, years, 'm' | 'n' | 'g'] }, everything in metres
const U = 20, G = 23.2, W = 46, BUS = 12, ARMS = 1.7, FLOOR = 3;   // the side view: units in a metre, where the ground is, how wide it is; what the comparisons take as true
const low = (t) => ({ m: 0.2, n: 0.24, g: 0.2 }[t[6]]) * t[2];
const move = (t) => { const w = (t[3] || 2.4) / Math.PI, b = low(t); return { crown: `translate(${(W / 2) * U}px,${((G - b) * U).toFixed(0)}px) scale(${(t[4] * U).toFixed(1)},${((t[2] - b) * U).toFixed(1)})`, trunk: `translate(${(W / 2) * U}px,${G * U}px) scale(${(w * U).toFixed(1)},${(t[2] * 0.62 * U).toFixed(1)})`, roots: `translate(${(W / 2) * U}px,${G * U}px) scale(${(t[4] * U).toFixed(1)},${(b * 1.25 * U).toFixed(1)})` }; };
// crowns of one metre: ellipses [x, y, half width, half height, tone]; y goes up from the lowest leaves
const LEAF = {
  m: [[-0.36, 0.28, 0.14, 0.24, 0], [0.36, 0.27, 0.14, 0.24, 0], [-0.22, 0.42, 0.22, 0.34, 0], [0.22, 0.42, 0.22, 0.34, 0], [0, 0.56, 0.27, 0.44, 0], [0, 0.3, 0.38, 0.26, 0], [-0.25, 0.5, 0.15, 0.2, 1], [0.12, 0.68, 0.18, 0.22, 1], [-0.08, 0.78, 0.13, 0.15, 1], [0.3, 0.42, 0.12, 0.17, 1], [-0.38, 0.33, 0.08, 0.13, 1], [-0.16, 0.16, 0.2, 0.09, 2], [0.2, 0.15, 0.18, 0.09, 2]],
  n: [[-0.32, 0.38, 0.18, 0.32, 0], [0.32, 0.38, 0.18, 0.32, 0], [0, 0.5, 0.36, 0.5, 0], [0, 0.26, 0.4, 0.24, 0], [-0.2, 0.62, 0.15, 0.2, 1], [0.16, 0.7, 0.16, 0.2, 1], [0.32, 0.46, 0.1, 0.18, 1], [-0.34, 0.42, 0.09, 0.16, 1], [0, 0.13, 0.27, 0.08, 2]],
  g: [[0, 0.2, 0.5, 0.17, 0], [-0.04, 0.4, 0.4, 0.17, 0], [0.03, 0.58, 0.31, 0.17, 0], [-0.02, 0.76, 0.21, 0.16, 0], [0, 0.9, 0.12, 0.1, 0], [-0.22, 0.24, 0.2, 0.09, 1], [0.16, 0.44, 0.18, 0.09, 1], [-0.08, 0.63, 0.15, 0.08, 1], [0.05, 0.82, 0.09, 0.07, 1], [0.1, 0.1, 0.3, 0.05, 2]],
};
const leaves = (k) => `<g data-leaf="${k}">${LEAF[k].map(([x, y, a, b, c]) => `<ellipse class="l${c}" cx="${x}" cy="${-y}" rx="${a}" ry="${b}"/>`).join('')}</g>`;
const bus = (i) => { const x = i * BUS * U, q = (a, b, w, h, c) => `<rect class="${c}" x="${x + a}" y="${b}" width="${w}" height="${h}"/>`; return `<g data-bus="${i}">${q(5, 0, 230, 52, 'body')}${[0, 1, 2, 3, 4].map((j) => q(14 + j * 42, 8, 36, 20, 'pane')).join('')}<circle cx="${x + 52}" cy="53" r="10"/><circle cx="${x + 186}" cy="53" r="10"/></g>`; };
const man = (x) => `<path d="M${x} 0a5 5 0 1 1 .01 0zM${x - 6} 4h12v15h-3v15h-2.4v-13h-1.2v13h-2.4v-15h-3z"/>`;
const plural = (n, S) => (typeof S === 'string' ? S : n === 1 ? S[0] : n < 5 && S[2] ? S[1] : S[S.length - 1]).replace('{n}', n);
export default {
  html(c, page, b) {
    const T = page.block.trees, m = (v) => `${String(v).replace('.', c.lang === 'en' ? '.' : ',')}\u00a0${c.lang === 'uk' ? 'м' : 'm'}`, t = T[0], P = move(t);
    const say = (q) => ({ name: b.kinds[q[6]], crown: m(q[4]), bus: plural(Math.floor(q[4] / BUS), b.bus), trunk: q[3] ? m(q[3]) : '–', hand: q[3] ? plural(Math.ceil(q[3] / ARMS), b.hand) : b.nohand, high: m(q[2]), floor: plural(Math.floor(q[2] / FLOOR), b.floor), age: b.years.replace('{n}', q[5]), n: Math.floor(q[4] / BUS), h: q[3] ? Math.ceil(q[3] / ARMS) : 0, ...(({ crown, trunk, roots }) => ({ crown0: crown, trunk0: trunk, roots }))(move(q)), k: q[6], w: q[4] }), A = T.map(say), a = A[0];
    const plan = `<svg class="map" viewBox="-172 -32 330 66" role="img" aria-label="${esc(b.plan)}"><path class="soil" d="M${page.block.ground.map((p) => p.join(' ')).join('L')}z"/>${T.map((q, i) => `<g class="tree ${q[6]}${i ? '' : ' on'}" data-t="${i}"><circle cx="${q[0]}" cy="${q[1]}" r="${q[4] / 2}"/><circle class="core" cx="${q[0]}" cy="${q[1]}" r="1.6"/></g>`).join('')}</svg>`;
    const side = `<svg class="side" viewBox="0 0 ${W * U} ${28 * U}" aria-hidden="true"><g class="roots" style="transform:${P.roots}">${[-0.33, -0.27, -0.19, -0.13, 0.12, 0.2, 0.26, 0.35].map((x, i) => `<path d="M${x} -1V${i % 3 ? 0 : -0.35}"/>`).join('')}</g><path class="trunk" style="transform:${P.trunk}" d="M-1.25 0C-.75 -.03 -.56 -.09 -.5 -.2C-.5 -.34 -.75 -.5 -1.7 -.72L-1.45 -.76C-.75 -.62 -.4 -.5 -.2 -.44C-.2 -.6 -.35 -.8 -.5 -1L-.2 -1C-.05 -.8 0 -.65 .05 -.45C.2 -.6 .5 -.66 1.3 -.82L1.6 -.77C.8 -.55 .5 -.36 .5 -.2C.56 -.09 .75 -.03 1.25 0z"/><g class="leaf" data-kind="${t[6]}" style="transform:${P.crown}">${leaves('m')}${leaves('n')}${leaves('g')}</g><path class="earth" d="M0 ${G * U}H${W * U}"/><g transform="translate(${(W / 2 + 4.6) * U} ${G * U - 34})" class="men">${man(0)}</g>`
      + `<g class="rule"><path class="edge" data-l transform="translate(${(W / 2 - t[4] / 2) * U} 0)" d="M0 ${(G - 6) * U}V${(G + 4.4) * U}"/><path class="edge" data-r transform="translate(${(W / 2 + t[4] / 2) * U} 0)" d="M0 ${(G - 6) * U}V${(G + 4.4) * U}"/><g class="buses" data-buses transform="translate(${(W / 2 - t[4] / 2) * U} ${(G + 0.9) * U})">${[0, 1, 2].map(bus).join('')}</g></g></svg>`;
    const line = (k, v, note, x = '') => `<div><dt>${nb(b.cols[k])}</dt><dd><b data-v="${k}">${v}</b> <span data-n="${k}">${nb(note)}</span>${x}</dd></div>`;
    return sec('grove', `${head(b)}<div class="wood" data-grove='${json({ A, W, U })}'><div class="lay">${plan}<p class="hint">${nb(b.hint)}</p></div><div class="show">${side}<div class="say" aria-live="polite"><h3 data-name>${nb(a.name)}</h3><dl>${line('crown', a.crown, a.bus)}${line('trunk', a.trunk, a.hand, `<svg class="ring" viewBox="0 -7 252 42" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<g data-man="${i}"><path class="arms" d="M${i * 36 + 1} 9H${i * 36 + 35}"/>${man(i * 36 + 18)}</g>`).join('')}</svg>`)}${line('high', a.high, a.floor)}${line('age', a.age, '')}</dl><p class="pick"><button type="button" data-d="-1">${esc(b.prev)}</button><button type="button" data-d="1">${esc(b.next)}</button></p></div></div></div>`
      + `<details class="list"><summary>${esc(b.all)}</summary><table><thead><tr><th scope="col">${nb(b.tree)}</th><th scope="col">${nb(b.short[0])}</th><th scope="col">${nb(b.short[1])}</th><th scope="col">${nb(b.short[2])}</th><th scope="col">${nb(b.short[3])}</th></tr></thead><tbody>${T.map((q, i) => `<tr><th scope="row">${nb(A[i].name)}</th><td>${A[i].crown}</td><td>${A[i].trunk}</td><td>${A[i].high}</td><td>${q[5]}</td></tr>`).join('')}</tbody></table></details><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.grove{background:#e3efcf}
.lay{margin-top:1.6rem}
.map{display:block;width:100%;height:auto;cursor:pointer;touch-action:manipulation}
.map .soil{fill:#e8cf9d}
.map .tree circle{fill:#3f7f3a;fill-opacity:.82;stroke:#24532a;stroke-width:.7}.map .n circle{fill:#74a64a}.map .g circle{fill:#c79a2b}
.map .tree .core{fill:#3d2a17;stroke:none;fill-opacity:1}
.map .on circle{stroke:var(--tinta);stroke-width:2.2;fill-opacity:1}.map .on .core{fill:var(--sol);stroke:var(--tinta);stroke-width:1}
.hint{margin-top:.5rem}
.show{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:clamp(1.4rem,4vw,3.4rem);align-items:center;margin-top:1.6rem}
.side{display:block;width:100%;height:auto}
.side .leaf,.side .trunk,.side .roots{transition:transform .7s cubic-bezier(.4,0,.2,1)}
.side .leaf>g{display:none}.side .leaf[data-kind=m]>[data-leaf=m],.side .leaf[data-kind=n]>[data-leaf=n],.side .leaf[data-kind=g]>[data-leaf=g]{display:block}
.side .l0{fill:#2f6b34}.side .l1{fill:#4d8b41}.side .l2{fill:#1e4a26}
.side [data-kind=n] .l0{fill:#5b8f3a}.side [data-kind=n] .l1{fill:#7fb050}.side [data-kind=n] .l2{fill:#416d2c}
.side [data-kind=g] .l0{fill:#7a8a3a}.side [data-kind=g] .l1{fill:#d79a24}.side [data-kind=g] .l2{fill:#566428}
.side .trunk{fill:#7d6248}.side .roots path{fill:none;stroke:#7d6248;stroke-width:3px;vector-effect:non-scaling-stroke}
.side .earth{stroke:var(--tinta);stroke-width:3}.side .men,.ring{fill:var(--tinta)}
.side .edge{stroke:var(--tinta);stroke-width:2;stroke-dasharray:7 7}
.side .buses{transition:opacity .3s}.side .body{fill:var(--rojo)}.side .pane{fill:#fff}.side .buses circle{fill:var(--tinta)}
.side [data-bus].off,.ring .off{display:none}
.say h3{font-size:1.75rem;line-height:1.15}
.say dl{margin-top:.8rem}.say dl>div{padding:.6rem 0;border-top:1px solid #a9c287}
.say dt{font-size:1.0625rem}.say dd{margin:0}.say dd b{font-weight:900;font-size:1.5rem;line-height:1.2;white-space:nowrap;margin-right:.35rem}
.ring{display:block;height:34px;width:auto;margin-top:.45rem;overflow:visible}.ring .arms{stroke:var(--tinta);stroke-width:3.4}
.pick{display:none;gap:.7rem;margin-top:1.1rem}.wood.live .pick{display:flex}
.pick button{flex:1;min-height:52px;padding:.5rem .8rem;border:2px solid var(--tinta);border-radius:0;background:#fff;color:var(--tinta);font:inherit;font-weight:800;line-height:1.15;cursor:pointer}
.list{margin-top:1.8rem}.list summary{cursor:pointer;font-weight:800;padding:.7rem 0}
.list table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums lining-nums}.list th,.list td{padding:.5rem .8rem .5rem 0;border-top:1px solid #a9c287;text-align:left;vertical-align:top;font-weight:400}.list thead th{font-weight:800;border-top:0}
@media (prefers-reduced-motion:reduce){.side .leaf,.side .trunk,.side .roots{transition:none}}
@media (max-width:759px){.show{grid-template-columns:minmax(0,1fr)}.map,.side{width:calc(100% + 2rem);margin-inline:-1rem}.list th,.list td{padding-right:.45rem;font-size:1.0625rem}}`,
  js: `const box = root.querySelector('[data-grove]');
      if (box) {
        const { A, W, U } = JSON.parse(box.dataset.grove), $ = (s) => box.querySelector(s), G = [...box.querySelectorAll('.tree')], map = $('.map'), B = $('[data-buses]'); let at = 0; box.classList.add('live');
        const show = (i) => {
          at = (i + A.length) % A.length; const a = A[at], left = (W / 2 - a.w / 2) * U; G.forEach((g, j) => g.classList.toggle('on', j === at)); map.append(G[at]);
          $('.leaf').dataset.kind = a.k; $('.leaf').style.transform = a.crown0; $('.trunk').style.transform = a.trunk0; $('.roots').style.transform = a.roots; $('.roots').style.opacity = a.k === 'g' ? 0 : 1;
          $('[data-l]').setAttribute('transform', 'translate(' + left + ' 0)'); $('[data-r]').setAttribute('transform', 'translate(' + (W / 2 + a.w / 2) * U + ' 0)'); B.setAttribute('transform', B.getAttribute('transform').replace(/\\(\\S+/, '(' + left)); box.querySelectorAll('[data-bus]').forEach((g, j) => g.classList.toggle('off', j >= a.n)); box.querySelectorAll('[data-man]').forEach((g, j) => g.classList.toggle('off', j >= a.h));
          $('[data-name]').textContent = a.name; for (const [k, v, n] of [['crown', a.crown, a.bus], ['trunk', a.trunk, a.hand], ['high', a.high, a.floor], ['age', a.age, '']]) { $('[data-v=' + k + ']').textContent = v; $('[data-n=' + k + ']').textContent = n; }
        };
        map.addEventListener('click', (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse()); let best = 0, d = 1e9; G.forEach((g) => { const c = g.firstElementChild, q = Math.hypot(c.cx.baseVal.value - p.x, c.cy.baseVal.value - p.y); if (q < d) { d = q; best = +g.dataset.t; } }); show(best); });
        for (const b of box.querySelectorAll('.pick button')) b.addEventListener('click', () => show(at + +b.dataset.d)); show(0);
      }`,
};
