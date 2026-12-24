import { nb, sec, head } from './kit.mjs';
// the Explanada: its floor drawn stone by stone, four centimetres each; the slider steps back until the stones turn into waves. The curve is ours, the stones and the colours are real
export default {
  html(c, page, b) {
    return sec('stones', `${head(b)}<figure data-stones='${JSON.stringify(b.say).replace(/'/g, '&#39;')}'><canvas width="1100" height="420" role="img" aria-label="${nb(b.alt)}"></canvas><figcaption><label for="back-${c.lang}">${nb(b.step)}</label><input id="back-${c.lang}" type="range" min="0" max="100" value="0"><output for="back-${c.lang}">${nb(b.start)}</output></figcaption></figure><ul class="three">${b.marble.map(([n, t], i) => `<li><i class="m${i}" aria-hidden="true"></i><b>${nb(n)}</b>${nb(t)}</li>`).join('')}</ul>`);
  },
  css: `.stones canvas{display:block;width:100%;height:auto;aspect-ratio:1100/420;margin-top:1.6rem;background:#8d8a82}
.stones figcaption{display:grid;grid-template-columns:auto minmax(8rem,22rem) 1fr;align-items:center;gap:.4rem 1rem;margin-top:1rem;font-size:1.125rem}
.stones label{font-weight:800}
.stones input{width:100%;min-height:44px;accent-color:var(--rojo)}
.stones output{font-variant-numeric:lining-nums tabular-nums}
.three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.2rem 2rem;margin-top:1.8rem}
.three i{display:block;width:48px;height:48px;margin-bottom:.7rem}
.three b{display:block;font-weight:800;font-size:1.1875rem}
.three .m0{background:#a5402f}.three .m1{background:#eadfca;box-shadow:inset 0 0 0 1px #c9bb9d}.three .m2{background:#26262a}
@media (max-width:759px){.stones canvas{width:calc(100% + 2.5rem);margin-left:-1.25rem;aspect-ratio:1/1}.stones figcaption{grid-template-columns:auto minmax(0,1fr)}.stones output{grid-column:1/-1}.three{grid-template-columns:minmax(0,1fr)}.three li{display:grid;grid-template-columns:48px 1fr;column-gap:1rem}.three i{grid-row:span 2}}`,
  js: `const box = root.querySelector('[data-stones]');
      if (box) {
        const cv = box.querySelector('canvas'), g = cv.getContext('2d'), slide = box.querySelector('input'), out = box.querySelector('output'), say = JSON.parse(box.dataset.stones), lang = document.documentElement.lang || 'en', RGB = [[165, 64, 47], [234, 223, 202], [38, 38, 42], [234, 223, 202]];
        const band = (x, y) => { const t = y + 0.62 * Math.sin(x * 1.05) + 0.1 * Math.sin(x * 2.1 + 0.6); return Math.floor((((t % 3.4) + 3.4) % 3.4) / 0.85); }, noise = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
        const draw = () => {
          const W = cv.width = Math.min(1100, Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)) || 1100), H = cv.height = Math.round(W * cv.clientHeight / (cv.clientWidth || 1)) || 420, k = slide.value / 100, wide = 0.72 * Math.pow(34 / 0.72, k), s = W / (wide / 0.04), ox = 3.1, oy = 1.35;
          if (s > 3) { g.fillStyle = '#8d8a82'; g.fillRect(0, 0, W, H); const gap = Math.max(0.6, s * 0.07); for (let j = 0; j * s < H; j++) for (let i = 0; i * s < W; i++) { const c = RGB[band(ox + i * 0.04, oy + j * 0.04)], n = 0.86 + noise(i, j) * 0.2; g.fillStyle = 'rgb(' + c.map((v) => Math.min(255, v * n | 0)) + ')'; g.fillRect(i * s + gap / 2, j * s + gap / 2, s - gap, s - gap); } }
          else { const im = g.createImageData(W, H), d = im.data; for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p += 4) { const c = RGB[band(ox + x / s * 0.04, oy + y / s * 0.04)], n = 0.9 + noise(x / s | 0, y / s | 0) * 0.13; d[p] = c[0] * n; d[p + 1] = c[1] * n; d[p + 2] = c[2] * n; d[p + 3] = 255; } g.putImageData(im, 0, 0); }
          const m = wide < 10 ? Math.round(wide * 10) / 10 : Math.round(wide), n = (wide / 0.04) * (wide / 0.04) * H / W, r = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); out.textContent = say.replace('{m}', m.toLocaleString(lang)).replace('{n}', (Math.round(n / r) * r).toLocaleString(lang));
        };
        let q = 0; const ask = () => { cancelAnimationFrame(q); q = requestAnimationFrame(draw); }; slide.addEventListener('input', ask); addEventListener('resize', ask); draw();
        if (!still && 'IntersectionObserver' in window) { let stop = false; for (const e of ['pointerdown', 'keydown']) slide.addEventListener(e, () => { stop = true; }); const io = new IntersectionObserver((L) => { if (!L.some((e) => e.isIntersecting)) return; io.disconnect(); let t0 = 0; const go = (t) => { if (stop) return; t0 = t0 || t; const k = Math.min(1, Math.max(0, (t - t0 - 700) / 5200)); slide.value = 100 * k * k * (3 - 2 * k); draw(); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }, { threshold: 0.6 }); io.observe(cv); }
      }`,
};
