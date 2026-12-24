import { nb, sec, head, esc, json } from './kit.mjs';
// A walk through an air-raid shelter drawn to its real size: a corridor with cells on both sides, one step at a tap, the lamps come on ahead. In some cells you turn to the wall and read what is painted on it.
// page.block: { long, cells (on each side), at: [{ m (metre on the plan), cell, side (1 right, -1 left, 0 stay in the corridor), ink: ['A LINE', …], pencil, bench }] }; words: says: [[title, text]] one for each step, go, on, again, back, alt, note
export default {
  html(c, page, b) {
    const q = page.block, P = q.long / q.cells, wall = Array.from({ length: q.cells }, (_, i) => `<path d="M${(i * P + 0.7).toFixed(2)} 0h1v2.1h-1zM${(i * P + 0.7).toFixed(2)} 3.7h1v2.1h-1z"/>`).join('');
    return sec('tour', `${head(b)}<div class="deep" data-corridor="${json({ long: q.long, n: q.cells, at: q.at })}"><div class="look"><canvas role="img" aria-label="${esc(b.alt)}" hidden></canvas><svg class="map" viewBox="-1.6 -0.4 ${q.long + 2} 6.6" aria-hidden="true"><rect x="0" y="0" width="${q.long}" height="5.8"/>${wall}<circle class="me" cx="0" cy="2.9" r=".72"/></svg></div>`
      + `<div class="tell"><ol class="says">${b.says.map(([h, t], i) => { const ink = q.at[i].ink; return `<li>${ink ? `<p class="ink" lang="es">${esc(ink.join(' ').replace('_', '…'))}</p>` : ''}<h3>${nb(h)}</h3><p>${nb(t)}</p></li>`; }).join('')}</ol><p class="ctl" hidden><button type="button" class="btn" data-on data-go="${esc(b.go)}" data-next="${esc(b.on)}" data-again="${esc(b.again)}">${esc(b.go)}</button><button type="button" class="btn line" data-back>${esc(b.back)}</button></p></div></div><p class="fine">${nb(b.note)}</p>`);
  },
  css: `.tour{background:#1a1510;color:#f4ebdc}
.tour .fine{color:#cdbfa8}
.deep{margin-top:2.2rem}
.look canvas{display:block;width:100%;height:clamp(380px,62vh,600px);background:#0c0906}
.look canvas[hidden],.tour .ctl[hidden]{display:none}
.look .map{width:100%;height:auto;margin-top:.8rem}
.look .map rect{fill:#4a3f31}.look .map path{fill:#a8977c}.look .map .me{fill:var(--sol)}
.says{list-style:none;display:grid;gap:1.8rem;margin-top:1.4rem}
.says h3{font-size:1.65rem}
.says h3+p{margin-top:.5rem;max-width:44ch}
.says .ink{font-weight:800;font-size:1.1875rem;line-height:1.25;color:#b9c6ff;margin-bottom:.3rem;text-wrap:balance}
.deep.ready .says{gap:0}
.deep.ready .says li{grid-area:1/1;visibility:hidden;opacity:0}
.deep.ready .says li.on{visibility:visible;opacity:1;transition:opacity .5s .5s}
.tour .ctl{display:flex;gap:.75rem;margin-top:1.4rem}
.tour .btn{border-radius:0;font:inherit;font-weight:800}
.tour .btn[data-on]{flex:1 1 auto;max-width:18rem}
.tour .btn:disabled{opacity:.35;cursor:default}
@media (max-width:899px){.look canvas{margin-inline:calc(50% - 50vw);width:100vw;height:clamp(300px,52vh,440px)}}
@media (min-width:900px){.deep.ready{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:0 2.6rem;align-items:center}.deep.ready .says{margin-top:0}}`,
  js: `const box = root.querySelector('[data-corridor]');
      if (box) {
        const D = JSON.parse(box.dataset.corridor), cv = box.querySelector('canvas'), g = cv.getContext('2d'), me = box.querySelector('.me'), L = [...box.querySelectorAll('.says li')], go = box.querySelector('[data-on]'), back = box.querySelector('[data-back]');
        // metres: half the passage, half the whole width, the ceiling, how thick the walls are, from one wall to the next
        const P = 0.75, W = 2.85, H = 2.5, T = 1, STEP = D.long / D.n, z0 = (i) => 0.7 + i * STEP, LAMPS = Array.from({ length: Math.ceil(D.n / 2) }, (_, i) => z0(2 * i) + T + STEP * 0.27);
        // the letters are strokes, after the hand that painted them
        const A = { A: ['M4 100Q22 50 34 2Q46 50 62 100M14 66H54', 66], C: ['M56 14Q44 0 30 2Q4 8 4 52Q4 98 34 99Q50 99 58 86', 62], D: ['M10 4Q12 50 9 98M4 4Q62 -2 62 48Q62 100 5 98', 68], E: ['M52 10Q40 0 28 2Q4 8 4 50Q4 98 30 99Q46 99 54 88M6 50H42', 58], F: ['M9 100Q11 50 9 4M4 4H54M9 50H42', 56], G: ['M58 14Q46 0 32 2Q4 8 4 52Q4 98 34 99Q60 98 58 60H38', 66], I: ['M7 2Q9 50 7 100', 14], L: ['M8 2Q8 60 6 96Q30 100 50 94', 54], M: ['M4 100Q10 40 16 2Q26 40 38 62Q50 40 60 2Q66 50 72 100', 76], N: ['M6 100Q8 40 8 2Q30 50 54 98Q55 50 56 2', 62], O: ['M32 2Q4 4 4 50Q4 98 32 99Q60 98 60 50Q60 4 32 2', 64], P: ['M8 100Q10 50 8 4Q52 -4 54 26Q54 54 10 54', 56], Q: ['M32 2Q4 4 4 50Q4 98 32 99Q60 98 60 50Q60 4 32 2M38 74L66 108', 68], R: ['M8 100Q10 50 8 4Q52 -4 54 26Q54 52 12 52Q36 66 58 98', 60], S: ['M50 12Q38 0 24 4Q4 10 10 32Q16 46 36 54Q58 64 50 84Q40 102 6 92', 56], T: ['M4 6Q36 0 66 4M34 4Q36 50 32 100', 68], U: ['M6 2Q2 98 30 98Q58 98 56 2', 62], V: ['M4 2Q20 60 30 100Q42 50 58 2', 60], _: ['', 60] };
        for (const k in A) A[k][0] = new Path2D(A[k][0]);
        // rough plaster, 110 dots to a metre: three layers of soft noise and a few drips, laid over the near walls
        let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pic = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return [c, c.getContext('2d')]; }, [grain, n] = pic(660, 300);
        for (const [a, b, k] of [[22, 10, 46], [66, 30, 44], [330, 150, 40]]) { const [c, q] = pic(a, b), I = q.createImageData(a, b); for (let i = 0; i < a * b; i++) { const v = rnd() - rnd(), d = I.data; d.set(v > 0 ? [255, 236, 200] : [18, 10, 3], i * 4); d[i * 4 + 3] = Math.abs(v) * k * 2; } q.putImageData(I, 0, 0); n.imageSmoothingQuality = 'high'; n.drawImage(c, 0, 0, 660, 300); }
        for (let i = 0; i < 46; i++) { n.fillStyle = 'rgba(24,14,5,' + (0.04 + rnd() * 0.1) + ')'; n.fillRect(rnd() * 660, rnd() * 160, 0.7 + rnd() * 1.6, 30 + rnd() * 110); }
        let w = 0, h = 0, F = 0, cam = { x: 0, y: 1.5, z: -0.9, up: 0.5 }, on = 1, at = 0, raf = 0;
        const X = (x, d) => w / 2 + (x - cam.x) * F / d, Y = (y, d) => h * cam.up - (y - cam.y) * F / d, NEAR = 0.16;
        // how much light a point gets from the lamps that are on; nz: a wall that faces us sees only the lamps in front of it
        const light = (x, y, z, face) => { let s = 0.012 + (z < 5 ? 0.13 / (1 + (z + 0.4) ** 2 / 2) : 0); for (let j = 0; j < LAMPS.length; j++) { const q = Math.min(1, Math.max(0, on - j)); if (!q) break; const dz = LAMPS[j] - z, d2 = x * x + (H - 0.3 - y) ** 2 + dz * dz + 0.3; s += q * (0.42 / (1 + d2 / 3.2) + (face ? Math.max(0, -dz) : 0.55) / Math.sqrt(d2) * 1.1 / d2) * (face && dz > 0 ? 0.12 : 1); } return 1 - Math.exp(-1.9 * s); };
        const tone = (v, c) => 'rgb(' + c.map((k, i) => Math.round([12, 9, 6][i] + (k - [12, 9, 6][i]) * v)).join(',') + ')', WALL = [226, 205, 168], TOP = [176, 146, 104], LOW = [188, 164, 128];
        const quad = (a, b, c, d, fill) => { g.fillStyle = g.strokeStyle = fill; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); g.stroke(); };
        const flat = (y, z, zz, col) => { const a = Math.max(NEAR, z - cam.z), b = zz - cam.z; if (b <= NEAR) return; const v = light(0.5, y, (z + zz) / 2), k = light(2.2, y, (z + zz) / 2); for (const [x, xx, q] of [[-W, -P, k], [-P, P, v], [P, W, k]]) quad([X(x, a), Y(y, a)], [X(xx, a), Y(y, a)], [X(xx, b), Y(y, b)], [X(x, b), Y(y, b)], tone(q, col)); };
        const side = (x, z, zz) => { const a = Math.max(NEAR, z - cam.z), b = zz - cam.z; if (b <= NEAR) return; const n = b - a > 0.5 && a < 5 ? 3 : 1; for (let i = n - 1; i >= 0; i--) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; quad([X(x, p), Y(0, p)], [X(x, q), Y(0, q)], [X(x, q), Y(H, q)], [X(x, p), Y(H, p)], tone(light(Math.abs(x) - P + 0.35, 1.3, cam.z + (p + q) / 2) * 0.86, WALL)); } };
        const words = (lines, x, d, v) => { const S = F / d, size = Math.min(0.145, 1.28 / Math.max(...lines.map((l) => [...l].reduce((s, k) => s + (A[k] ? A[k][1] + 14 : 40), 0) / 100))), k = size / 100 * S; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = tone(Math.min(1, v * 1.15), [44, 58, 150]); g.lineWidth = 8.5; lines.forEach((l, r) => { let u = 0; [...l].forEach((ch, i) => { const G = A[ch]; if (!G) { u += 40; return; } const j = Math.sin(i * 7.1 + r * 3.3); g.save(); g.translate(X(x, d) + u * k, Y(1.86 - r * size * 1.62, d) + j * 2.6 * k); g.rotate(j * 0.035); g.scale(k, k); g.stroke(G[0]); g.restore(); u += G[1] + 14; }); }); };
        const front = (s, z, stop) => { const d = z - cam.z; if (d <= NEAR) return; const n = d < 6 ? 7 : 2; for (let i = 0; i < n; i++) { const p = s * (P + (W - P) * i / n), q = s * (P + (W - P) * (i + 1) / n); quad([X(p, d), Y(0, d)], [X(q, d), Y(0, d)], [X(q, d), Y(H, d)], [X(p, d), Y(H, d)], tone(light((Math.abs(p) + Math.abs(q)) / 2, 1.5, z, true), WALL)); }
          if (d < 7) { const a = X(s * P, d), b = X(s * W, d); g.save(); g.beginPath(); g.rect(Math.min(a, b), Y(H, d), Math.abs(b - a), Y(0, d) - Y(H, d)); g.clip(); g.translate(X(0, d), Y(0, d)); g.scale(F / d / 110, F / d / 110); g.drawImage(grain, -330, -290); g.restore(); }
          if (!stop || d > 5) return; const v = light(1.6, 1.5, z, true), x = s > 0 ? 1.08 : -2.42;
          if (stop.ink) words(stop.ink, x, d, v);
          if (stop.pencil) { g.strokeStyle = tone(v, [84, 76, 68]); g.lineWidth = Math.max(0.6, F / d * 0.0042); for (let r = 0; r < 6; r++) { g.beginPath(); for (let u = r === 5 ? 9 : 0, q = 0; u < (r === 3 ? 11 : r === 4 ? 7 : 18) - (r % 2); q++) { const n = 2 + (q * 5 + r * 3) % 4; for (let t = 0; t <= n; t += 0.08) { const a = t * 6.3, big = 1 + 0.9 * Math.max(0, Math.sin(t * 2.6 + q + r)); g[t ? 'lineTo' : 'moveTo'](X(x + 0.42 + (u + t) * 0.021 + Math.cos(a) * 0.007, d), Y(1.62 - r * 0.062 + Math.sin(a) * 0.0085 * big, d)); } u += n + 1; } g.stroke(); } }
          if (stop.bench) { const a = d - 0.32, x1 = s * 1.2, x2 = s * 2.34, wood = tone(Math.min(1, v * 1.25), [158, 110, 62]), dark = tone(v * 0.8, [120, 80, 42]); for (const q of [x1 + s * 0.12, x2 - s * 0.18]) quad([X(q, a + 0.05), Y(0, a + 0.05)], [X(q + s * 0.07, a + 0.05), Y(0, a + 0.05)], [X(q + s * 0.07, a + 0.05), Y(0.42, a + 0.05)], [X(q, a + 0.05), Y(0.42, a + 0.05)], dark); quad([X(x1, a), Y(0.45, a)], [X(x2, a), Y(0.45, a)], [X(x2, d - 0.08), Y(0.45, d - 0.08)], [X(x1, d - 0.08), Y(0.45, d - 0.08)], wood); quad([X(x1, a), Y(0.45, a)], [X(x2, a), Y(0.45, a)], [X(x2, a), Y(0.4, a)], [X(x1, a), Y(0.4, a)], dark); } };
        const draw = () => {
          g.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0); g.lineWidth = 0.7; g.fillStyle = '#0c0906'; g.fillRect(0, 0, w, h);
          const end = D.long + 0.4 - cam.z; if (end > NEAR) { const v = light(0, 1.4, D.long, true); quad([X(-P, end), Y(0, end)], [X(P, end), Y(0, end)], [X(P, end), Y(H, end)], [X(-P, end), Y(H, end)], tone(v * 0.8, WALL)); quad([X(-0.42, end), Y(0, end)], [X(0.42, end), Y(0, end)], [X(0.42, end), Y(2.05, end)], [X(-0.42, end), Y(2.05, end)], tone(Math.max(0.06, on - LAMPS.length + 1), [255, 240, 205])); }
          for (let i = D.n - 1; i >= -1; i--) {
            const z = z0(i), next = z0(i + 1); if (next - cam.z < NEAR) break;
            const stop = (s) => D.at.find((q) => q.side === s && q.cell === i);
            // the cell behind this wall, then the wall itself
            const far = z - cam.z > 9, cut = far ? 1 : 4; for (let k = cut - 1; k >= 0; k--) { const a = z + STEP * k / cut, b = z + STEP * (k + 1) / cut; flat(H, a, b, TOP); flat(0, a, b, LOW); }
            if (!far) { g.strokeStyle = 'rgba(14,8,3,.34)'; g.lineWidth = 1; for (let k = 0; k < 11; k++) { const d = z + STEP * k / 11 - cam.z; if (d > NEAR) { g.beginPath(); g.moveTo(X(-W, d), Y(H, d)); g.lineTo(X(W, d), Y(H, d)); g.stroke(); } } g.lineWidth = 0.7; }
            for (const s of [-1, 1]) side(s * W, z + T, next);
            LAMPS.forEach((l, j) => { if (l < z || l >= next) return; const d = l - cam.z, q = Math.min(1, Math.max(0, on - j)); if (d < 0.3) return; const r = F / d * 0.085, x = X(0, d), y = Y(H - 0.06, d); if (q > 0.02) { const G = g.createRadialGradient(x, y, 0, x, y, r * 9); G.addColorStop(0, 'rgba(255,236,190,' + 0.62 * q + ')'); G.addColorStop(0.3, 'rgba(255,214,140,' + 0.16 * q + ')'); G.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = G; g.fillRect(x - r * 9, y - r * 9, r * 18, r * 18); } g.fillStyle = tone(0.12 + 0.88 * q, [255, 248, 226]); g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, 7); g.fill(); });
            if (i < 0) continue; g.lineWidth = 0.7;
            for (const s of [-1, 1]) { side(s * P, z, z + T); front(s, z, stop(s)); g.lineWidth = 0.7; }
          }
          const V = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.56); V.addColorStop(0, 'rgba(8,5,2,0)'); V.addColorStop(1, 'rgba(8,5,2,.62)'); g.fillStyle = V; g.fillRect(0, 0, w, h);
          me.setAttribute('cx', Math.min(D.long, cam.z + Math.abs(cam.x) * 0.3).toFixed(2)); me.setAttribute('cy', (2.9 + cam.x * 1.04).toFixed(2));
        };
        // where you stand at each step: in the corridor, or in a cell with your face to the next wall
        const pose = (i) => { const q = D.at[i]; if (!q.side) return { x: 0, y: 1.5, up: 0.5, z: q.m, on: i ? LAMPS.filter((l) => l < q.m + 15).length : 1 }; const z = z0(q.cell) - 1.14; return { x: q.side * 1.76, y: q.bench ? 1.3 : 1.5, up: q.bench ? 0.2 : 0.5, z, on: Math.min(LAMPS.length, LAMPS.filter((l) => l < z).length + 2) }; };
        const ease = (t) => t * t * (3 - 2 * t), put = (p) => { cam = { x: p.x, y: p.y, z: p.z, up: p.up }; on = p.on; draw(); };
        const step = (i) => { const a = { ...cam, on }, b = pose(i), t1 = still ? 0 : Math.min(3400, 1100 + 190 * Math.abs(b.z - a.z)); at = i; L.forEach((l, k) => l.classList.toggle('on', k === i)); back.disabled = !i; go.textContent = !i ? go.dataset.go : i === D.at.length - 1 ? go.dataset.again : go.dataset.next; cancelAnimationFrame(raf); if (!t1) return put(b); let t0 = 0;
          const run = (t) => { t0 = t0 || t; const k = Math.min(1, (t - t0) / t1), e = ease(k), out = ease(Math.min(1, k / 0.3)), into = ease(Math.max(0, (k - 0.7) / 0.3)); cam = { x: a.x * (1 - out) + b.x * into, y: a.y + (b.y - a.y) * e, up: a.up + (b.up - a.up) * into, z: a.z + (b.z - a.z) * ease(Math.min(1, Math.max(0, (k - 0.12) / 0.76))) }; on = a.on + (b.on - a.on) * k; draw(); if (k < 1) raf = requestAnimationFrame(run); else put(b); }; raf = requestAnimationFrame(run); };
        const size = () => { const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!r.width) return; w = r.width; h = r.height; cv.width = Math.round(w * k); cv.height = Math.round(h * k); F = Math.min(h * 0.56, w * 0.58); draw(); };
        cv.hidden = false; box.classList.add('ready'); go.parentNode.hidden = false; go.addEventListener('click', () => step((at + 1) % D.at.length)); back.addEventListener('click', () => at && step(at - 1)); step(0); cancelAnimationFrame(raf); cam = pose(0); on = 1; size(); addEventListener('resize', size);
      }`,
};
