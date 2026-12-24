// The cards in the top middle of the screen stand one under another by their real heights (0.84.0): the panel of a tour, the story that is told, the one that is
// offered, the walk, the card of a stop, the name of a shop. Each used to have a place of its own in pixels, so a card that grew covered the next one: a story lay
// on the way of the walk. Now a card only says which turn it has. --col is where the column ends: the messages in the middle of the screen begin under it.
export const column = { end: 0 };   // px: the same as --col, for what is drawn over the city
const GAP = 6, HALF = 304, list = [], root = document.documentElement; let due = false, frame = 0, probe = null, was = '';
const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; lay(); }); });   // in the next frame: moved from inside the observer the page reports an error of its own

// turn: its place in the order from the top; on(): it is up now; o.own: it stays where its own style puts it and the others go under it, if it reaches into the middle (HALF, px); o.min: px it never goes above.
// --at on the card itself is the place it got: a card that scrolls counts its height from it
export function inColumn(el, turn, on, o = {}) { list.push({ el, turn, on, ...o }); list.sort((a, b) => a.turn - b.turn); if (watch) watch.observe(el); place(); }
// a card came up or went away
export function place() { if (due) return; due = true; queueMicrotask(lay); }

function lay() {
  due = false; if (!probe) { probe = document.body.appendChild(document.createElement('i')); probe.style.cssText = 'position:fixed;left:0;top:max(8px, env(safe-area-inset-top));width:0;height:0;visibility:hidden'; }
  let y = probe.offsetTop, from = y; const up = list.filter((q) => q.on()); for (const q of up) if (q.own) { const r = q.el.getBoundingClientRect(); if (Math.abs((r.left + r.right) / 2 - innerWidth / 2) < r.width / 2 + HALF) from = y = Math.max(y, r.bottom + GAP); }
  for (const q of up) { if (q.own) continue; if (q.min) y = Math.max(y, q.min); const top = `${Math.round(y)}px`; if (q.el.style.top !== top) { q.el.style.top = top; q.el.style.setProperty('--at', top); } y += q.el.offsetHeight + GAP; }
  column.end = y; const now = `${Math.round(y)}|${Math.round(y - from)}`; if (now !== was) { was = now; root.style.setProperty('--col', `${Math.round(y)}px`); root.style.setProperty('--lines', `${Math.round(y - from)}px`); }   // --lines: the news of a tour (arcadeHud.js) go under the cards that came between
}
