// The choice of a Crazy Tuk route (the title screen and the pause menu): instead of the phone's own list of names, one card per route with a small map of
// the way it goes, a line about where that is, the minutes and the stops. The hard ones (`group: "hard"`: a climb, hairpins) carry a mark, nothing is folded.
// A card is a <button>; a tap chooses and closes.
// createRoutePicker({ routes, current, pick, city }):
//   routes()  -> [{ id, name, about, minutes, stops, hard, line: [[x, z], ...] | null, stopsAt: [[x, z], ...] }]
//   current() gives the id of the chosen one, pick(id) chooses, city is data/city.json: its sea, parks, roads and places
// returns { open(after), close(), isOpen }; after() is called when another route was chosen
import { t } from '../i18n.js';
import { COL } from './mapLook.js';

const CSS = `
.rp { position: fixed; inset: 0; z-index: 96; display: none; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; box-sizing: border-box; padding: 8px max(10px, env(safe-area-inset-right)) 10px max(10px, env(safe-area-inset-left)); background: rgba(11, 31, 75, .95); color: #fff; font-family: Onest, system-ui, sans-serif; -webkit-user-select: none; user-select: none; }
.rp.open { display: flex; flex-direction: column; }
.rp-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; max-width: 1120px; margin: auto auto 6px; } .rp-head h2 { margin: 0; font-size: 19px; font-weight: 800; }
.rp-head button { flex: none; width: 44px; height: 40px; border: 0; border-radius: 8px; background: #ffc229; color: #0b1f4b; font: 800 16px system-ui, sans-serif; cursor: pointer; touch-action: manipulation; }
.rp-list { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; width: 100%; max-width: 1120px; margin: 0 auto auto; }
.rp-card { position: relative; display: flex; flex-direction: column; min-width: 0; padding: 0 0 7px; border: 3px solid transparent; border-radius: 11px; overflow: hidden; background: #fff; color: #0b1f4b; font: inherit; text-align: left; cursor: pointer; touch-action: manipulation; }
.rp-card.on { border-color: #ffc229; box-shadow: 0 0 0 2px #ffc229; } .rp-card:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.rp-map { display: block; width: 100%; height: clamp(96px, 38vh, 260px); background: ${COL.land}; }
.rp-text { display: flex; flex-direction: column; flex: 1; gap: 3px; min-width: 0; padding: 6px 7px 0; }
.rp-text strong { font-size: 15px; font-weight: 800; line-height: 1.15; overflow-wrap: break-word; }
.rp-about { font-size: 12px; font-weight: 500; line-height: 1.25; }
.rp-meta { margin-top: auto; padding-top: 2px; font-size: 11.5px; font-weight: 700; color: #4a5a85; line-height: 1.3; }
.rp-hard { position: absolute; left: 5px; top: 5px; padding: 2px 7px; border-radius: 6px; background: #c4210a; color: #fff; font-size: 11px; font-weight: 800; }
.rp-check { position: absolute; right: 5px; top: 5px; width: 22px; height: 22px; border-radius: 50%; background: #ffc229; color: #0b1f4b; font: 800 14px/22px system-ui, sans-serif; text-align: center; }
@media (min-height: 560px) { .rp-text strong { font-size: 18px; } .rp-about { font-size: 14px; } .rp-meta { font-size: 13px; } }
/* a narrow or upright screen: one under another, the map beside the words */
@media (orientation: portrait), (max-width: 620px) {
  .rp-head { margin-top: 0; } .rp-list { grid-template-columns: minmax(0, 1fr); max-width: 520px; }
  .rp-card { flex-direction: row; align-items: stretch; padding: 0; } .rp-map { flex: none; width: 122px; height: auto; min-height: 100px; align-self: stretch; }
  .rp-text { padding: 8px 34px 8px 10px; justify-content: center; } .rp-meta { margin-top: 0; }
}
`;

const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };

export function createRoutePicker({ routes, current, pick, city }) {
  let root = null, head = null, list = null, after = null, maps = [];

  function ensureDom() {
    if (root) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = el('div', 'rp', null, document.body); root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    const h = el('div', 'rp-head', null, root); head = el('h2', null, '', h); const x = el('button', null, '✕', h); x.type = 'button'; x.addEventListener('click', close);
    list = el('div', 'rp-list', null, root);
    root.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === root) close(); });
    // Esc closes the cards only, not what lies under them (the pause menu)
    addEventListener('keydown', (e) => { if (isOpen() && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
    addEventListener('resize', () => { if (isOpen()) draw(); });
    addEventListener('tuktuk-lang', () => { if (isOpen()) fill(); });
  }

  function fill() {
    head.textContent = t('route.pick'); root.setAttribute('aria-label', t('route.pick')); list.textContent = ''; maps = [];
    const now = current(), all = routes(), frame = frameOf(all);
    for (const r of all) {
      const on = r.id === now, b = el('button', `rp-card${on ? ' on' : ''}`, null, list); b.type = 'button'; b.dataset.id = r.id; b.setAttribute('aria-pressed', String(on));
      const cv = el('canvas', 'rp-map', null, b); cv.setAttribute('aria-hidden', 'true'); maps.push({ cv, r, frame });
      if (r.hard) el('span', 'rp-hard', t('route.hard'), b);
      if (on) el('span', 'rp-check', '✓', b);
      const txt = el('span', 'rp-text', null, b); el('strong', null, r.name, txt);
      if (r.about) el('span', 'rp-about', r.about, txt);
      el('span', 'rp-meta', [r.minutes ? t('route.min', { m: r.minutes }) : '', t('route.stops', { n: r.stops })].filter(Boolean).join(' · '), txt);
      b.addEventListener('click', () => { const other = r.id !== current(), done = after; close(); if (other) { pick(r.id); if (done) done(); } });
    }
    draw();
  }

  // the same piece of the town on every card, so that the ways can be compared: everything that any route passes
  function frameOf(all) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const r of all) for (const [x, z] of r.line || []) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return x1 > x0 ? { x0: x0 - 90, z0: z0 - 90, x1: x1 + 90, z1: z1 + 90 } : city.meta.rect && { x0: city.meta.rect.minX, z0: city.meta.rect.minZ, x1: city.meta.rect.maxX, z1: city.meta.rect.maxZ };
  }

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    for (const { cv, r, frame } of maps) {
      const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) continue;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const g = cv.getContext('2d');
      const s = Math.min(W / (frame.x1 - frame.x0), H / (frame.z1 - frame.z0)), cx = (frame.x0 + frame.x1) / 2, cz = (frame.z0 + frame.z1) / 2;
      g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (W / 2 - cx * s), dpr * (H / 2 - cz * s)); g.lineJoin = 'round'; g.lineCap = 'round';
      const flat = (p) => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); };
      g.fillStyle = COL.land; g.fillRect(cx - W / s, cz - H / s, 2 * W / s, 2 * H / s);
      g.fillStyle = COL.sea; g.beginPath(); flat(city.sea); g.fill();
      g.fillStyle = '#cdddae'; g.beginPath(); for (const p of city.parks) { flat(p); g.closePath(); } g.fill();
      g.strokeStyle = '#d3c4a8'; g.lineWidth = 0.8 / s; g.beginPath(); for (const q of city.roads) flat(q.p); g.stroke();
      const line = r.line;
      if (line && line.length > 1) {
        g.beginPath(); g.moveTo(line[0][0], line[0][1]); for (const [x, z] of line) g.lineTo(x, z);
        g.strokeStyle = '#fff'; g.lineWidth = 5.5 / s; g.stroke(); g.strokeStyle = '#f4511e'; g.lineWidth = 3 / s; g.stroke();
      }
      const dot = (p, rad, color) => { g.beginPath(); g.arc(p[0], p[1], rad / s, 0, 7); g.fillStyle = color; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5 / s; g.stroke(); };
      for (const p of r.stopsAt) dot(p, 3.2, '#0b1f4b');
      if (line && line.length) dot(line[0], 5, '#1f9d52');   // the start
      // the castle on its hill, on every map: the eye finds its way by it
      const castle = city.tour && city.tour.places && city.tour.places.castle;
      if (castle && castle.p) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.font = '15px system-ui, "Noto Color Emoji", "Apple Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0b1f4b'; g.fillText('🏰', W / 2 + (castle.p[0] - cx) * s, H / 2 + (castle.p[1] - cz) * s - 9); }
    }
  }

  const isOpen = () => !!root && root.classList.contains('open');
  function open(then) { ensureDom(); after = then || null; root.classList.add('open'); fill(); root.scrollTop = 0; const on = list.querySelector('.on'); if (on) on.focus({ preventScroll: true }); }
  function close() { if (root) root.classList.remove('open'); after = null; }
  return { open, close, get isOpen() { return isOpen(); } };
}
