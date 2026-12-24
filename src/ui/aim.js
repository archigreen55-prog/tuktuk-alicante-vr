// The aim (0.87.0): four corners round the thing in the city whose story is offered or told; which one that is says src/game/storyBook.js. It goes over to the
// next thing by itself, and never takes a finger: a tap goes through it to the city. Yellow: new, green: already read, like the signs over the things.
import { column } from './topColumn.js';

const GLIDE = 0.24, PAD = 5, LEAST = 36, EDGE = 8, C = 18, FOOT = 98, SIDE = 128;   // s to go over to another thing; px round the thing; px a frame is never smaller than; px from the edge of the screen; px, the size of a corner; px at the bottom and at the sides that the buttons have for themselves, there no word stands
const CSS = /* css */ `
.am { position: fixed; left: 0; top: 0; width: 0; height: 0; z-index: 4; pointer-events: none; opacity: 0; transition: opacity .16s; color: #ffd166; } .am.on { opacity: 1; } .am.ok { color: #58d68d; }
.am i { position: absolute; left: 0; top: 0; width: ${C}px; height: ${C}px; box-sizing: border-box; border: 0 solid currentColor; border-width: 4px 0 0 4px; border-radius: 6px 0 0 0; filter: drop-shadow(0 0 1.5px rgba(0, 0, 0, .85)); will-change: transform; }
.am b { position: absolute; left: 0; top: 0; padding: 4px 11px; border-radius: 13px; background: rgba(16, 22, 28, .82); color: #fff; font: 700 13px/1.2 system-ui, sans-serif; white-space: nowrap; will-change: transform; } .am b:empty { display: none; }
@media (prefers-reduced-motion: reduce) { .am { transition: none; } }
`;
const mk = (tag, parent, cls = '') => { const e = document.createElement(tag); if (cls) e.className = cls; parent.appendChild(e); return e; }, KEYS = ['x0', 'y0', 'x1', 'y1'];

export function createAim() {
  mk('style', document.head).textContent = CSS; const el = mk('div', document.body, 'am'), corners = [0, 1, 2, 3].map(() => mk('i', el)), tip = mk('b', el), calm = matchMedia('(prefers-reduced-motion: reduce)'); el.setAttribute('aria-hidden', 'true');
  let on = false, at = null, from = null, k = 1, who = null, said = '', wide = 0;
  // the place of the frame on the screen: a little larger than the thing, whole on the screen, under the cards at the top; null when next to nothing of the thing is in view
  function fit(f) {
    const w = innerWidth, h = innerHeight, top = Math.max(EDGE, column.end - 2), q = { x0: f.x0 - PAD, y0: f.y0 - PAD, x1: f.x1 + PAD, y1: f.y1 + PAD }, grow = (a, b) => { const d = (LEAST - (q[b] - q[a])) / 2; if (d > 0) { q[a] -= d; q[b] += d; } }; grow('x0', 'x1'); grow('y0', 'y1');
    q.x0 = Math.max(EDGE, q.x0); q.y0 = Math.max(top, q.y0); q.x1 = Math.min(w - EDGE, q.x1); q.y1 = Math.min(h - EDGE, q.y1); return q.x1 - q.x0 < LEAST * 0.7 || q.y1 - q.y0 < LEAST * 0.7 ? null : q;
  }
  return {
    // f: px of the thing on the screen, { x0, y0, x1, y1 }, or null; id: which thing; found: its story has been read; hint: a word under the frame
    set(f, dt = 0, id = null, found = false, hint = '') {
      const q = f && fit(f); if (!q) { if (on) { on = false; el.classList.remove('on'); } return false; }
      if (id !== who || !on) { from = calm.matches ? null : on ? { ...at } : { x0: q.x0 - 14, y0: q.y0 - 14, x1: q.x1 + 14, y1: q.y1 + 14 }; k = from ? 0 : 1; who = id; }
      if (!on) { on = true; el.classList.add('on'); } if (el.classList.contains('ok') !== !!found) el.classList.toggle('ok', !!found);
      k = Math.min(1, k + dt / GLIDE); if (k < 1) { const e = (1 - k) ** 3; for (const n of KEYS) q[n] += (from[n] - q[n]) * e; } at = q;
      const s = Math.min(1, Math.max(0.6, Math.min(q.x1 - q.x0, q.y1 - q.y0) / 60)), o = C * (1 - s) / 2, x = [q.x0 - o, q.x1 - C + o], y = [q.y0 - o, q.y1 - C + o];
      corners.forEach((c, i) => { c.style.transform = `translate3d(${x[i === 1 || i === 2 ? 1 : 0].toFixed(1)}px, ${y[i > 1 ? 1 : 0].toFixed(1)}px, 0) rotate(${i * 90}deg) scale(${s.toFixed(2)})`; });
      if (hint !== said) { said = hint; tip.textContent = hint; wide = hint ? tip.offsetWidth : 0; }
      if (hint) { const mid = (q.x0 + q.x1) / 2, out = mid < SIDE || mid > innerWidth - SIDE; tip.style.opacity = out ? 0 : 1; if (!out) tip.style.transform = `translate3d(${Math.max(SIDE, Math.min(innerWidth - SIDE - wide, mid - wide / 2)).toFixed(1)}px, ${Math.min(q.y1 + 6, innerHeight - FOOT).toFixed(1)}px, 0)`; }
      return true;
    },
    // a finger inside the frame
    over: (x, y) => on && x > at.x0 - 6 && x < at.x1 + 6 && y > at.y0 - 6 && y < at.y1 + 6,
    get on() { return on; }, get at() { return on ? at : null; }, root: el,
  };
}
