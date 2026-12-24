// The controls of the man on foot (0.26.0). Phone: a stick that appears under the left thumb, the view turns with a drag anywhere else, up / down / boost on the
// right. PC: W A S D, the mouse, Space, Q, Shift, X. In the tuk-tuk only the "get out" button of this file is on the screen.
import { t } from '../i18n.js';
import { inColumn } from './topColumn.js';

const CSS = /* css */ `
.ft-root, .ft-look { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; font-family: system-ui, sans-serif; }
.ft-root { position: fixed; inset: 0; z-index: 41; pointer-events: none; --k: 1; --edge: max(24px, calc(env(safe-area-inset-right) + 12px)); --edgeL: max(24px, calc(env(safe-area-inset-left) + 12px)); }
.ft-root *, .ft-look { box-sizing: border-box; touch-action: none; -webkit-tap-highlight-color: transparent; }
.ft-look { position: fixed; inset: 0; z-index: 7; display: none; } .ft-look.pc { cursor: grab; } .ft-look.pc:active { cursor: grabbing; }
.ft-stick { position: absolute; left: 0; bottom: 0; width: 42vw; height: calc(100vh - 180px); pointer-events: auto; }
.ft-ring { position: absolute; width: calc(var(--k) * 124px); height: calc(var(--k) * 124px); margin: calc(var(--k) * -62px) 0 0 calc(var(--k) * -62px); border-radius: 50%; border: 2px solid rgba(255, 255, 255, .5); background: rgba(16, 22, 28, .35); pointer-events: none; opacity: .65; }
.ft-knob { position: absolute; left: 50%; top: 50%; width: calc(var(--k) * 54px); height: calc(var(--k) * 54px); margin: calc(var(--k) * -27px) 0 0 calc(var(--k) * -27px); border-radius: 50%; background: rgba(255, 255, 255, .8); box-shadow: 0 1px 6px rgba(0, 0, 0, .6); }
.ft-stick.on .ft-ring { opacity: 1; } .ft-stick.on .ft-knob { background: #ffd166; }
.ft-btn { position: absolute; pointer-events: auto; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; text-align: center; font-weight: 700; line-height: 1.05; background: rgba(16, 22, 28, .55); border: 2px solid rgba(255, 255, 255, .55); border-radius: 50%; text-shadow: 0 1px 2px #000; }
.ft-btn b { font-size: calc(var(--k) * 30px); } .ft-btn span { font-size: clamp(10px, calc(var(--k) * 13px), 14px); }
.ft-btn.on { background: rgba(255, 209, 102, .55); border-color: #ffd166; }
.ft-up { right: var(--edge); bottom: 24px; width: calc(var(--k) * 108px); height: calc(var(--k) * 108px); }
.ft-down { right: calc(var(--edge) + var(--k) * 124px); bottom: 18px; width: calc(var(--k) * 82px); height: calc(var(--k) * 82px); }
.ft-boost { right: calc(var(--edge) + var(--k) * 92px); bottom: calc(18px + var(--k) * 102px); width: calc(var(--k) * 78px); height: calc(var(--k) * 78px); }
.ft-act { position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%); pointer-events: auto; min-height: 48px; padding: 8px 18px; border-radius: 24px; border: 2px solid #ffd166; background: rgba(16, 22, 28, .8); color: #ffd166; font: 700 16px system-ui, sans-serif; white-space: nowrap; cursor: pointer; }
.ft-act.near { background: #ffd166; color: #222; }
.ft-root:not(.phone) .ft-act { bottom: 84px; } .ft-root:not(.phone) .ft-info { bottom: 140px; } .ft-root:not(.phone) .ft-keys { bottom: 170px; }   /* above the credits */
.ft-root.phone .ft-act.ride { left: var(--edgeL); bottom: calc(28px + var(--k) * 96px); transform: none; }
@media (max-height: 405px) { .ft-root.phone .ft-act.ride { left: calc(max(8px, env(safe-area-inset-left)) + 126px); right: auto; top: 64px; bottom: auto; transform: none; padding: 8px 12px; font-size: 14px; } }   /* a low screen: beside the map, not on it and not under the card of the passengers */
@media (max-height: 405px) and (max-width: 840px) { :lang(de) .ft-root.phone .ft-act.ride { padding: 8px 4px; font-size: 11.5px; } }   /* "Aussteigen" reached under the line of a story */
.ft-info { position: absolute; left: 50%; bottom: 74px; transform: translateX(-50%); color: #fff; font: 700 16px system-ui, sans-serif; text-shadow: 0 1px 4px #000, 0 0 2px #000; white-space: nowrap; font-variant-numeric: tabular-nums; }
.ft-keys { position: absolute; left: 50%; bottom: 104px; transform: translateX(-50%); color: #fff; background: rgba(16, 22, 28, .7); border-radius: 10px; padding: 6px 12px; font: 13px system-ui, sans-serif; white-space: nowrap; }
.ft-shop { position: absolute; left: 50%; top: 10px; transform: translateX(-50%); max-width: 46vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 7px 16px; border-radius: 18px; background: rgba(16, 22, 28, .8); color: #fff; font: 700 16px system-ui, sans-serif; }
html.ph-msg .ft-say { visibility: hidden; }
.ft-say { position: absolute; left: 50%; top: max(24%, var(--col, 0px)); transform: translateX(-50%); max-width: 70vw; padding: 8px 16px; border-radius: 12px; background: rgba(10, 14, 20, .78); color: #ffd166; font: 700 18px/1.25 system-ui, sans-serif; text-align: center; }
.tc-root.onfoot > .tc-zone, .tc-root.onfoot > .tc-pedal, .tc-root.onfoot > .tc-hand, .tc-root.onfoot > .tc-nitro, .tc-root.onfoot > .tc-horn, .tc-root.onfoot > .tc-back, .tc-root.onfoot > .tc-ctr, .tc-root.onfoot > .tc-speed, .tc-root.onfoot > .tc-cam, .tc-root.onfoot > .tc-tip { display: none !important; }
@media (max-width: 760px) { .ft-info { bottom: 70px; font-size: 14px; } .ft-act { font-size: 14px; padding: 6px 12px; } }
`;
const capture = (el, id) => { try { el.setPointerCapture(id); } catch { /* the pointer ended meanwhile */ } };

export function createFootUi({ isPhone, touch, onAct, onDrag, onTap = () => {}, buzz }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const mk = (cls, parent, tag = 'div') => { const e = document.createElement(tag); e.className = cls; parent.appendChild(e); return e; };
  const look = mk('ft-look' + (isPhone ? '' : ' pc'), document.body), root = mk('ft-root' + (isPhone ? ' phone' : ''), document.body);
  const inp = { x: 0, y: 0, up: false, down: false, boost: false };
  const show = (e, v) => { const d = v ? '' : 'none'; if (e.style.display !== d) e.style.display = d; }, text = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  root.addEventListener('contextmenu', (e) => e.preventDefault()); look.addEventListener('contextmenu', (e) => e.preventDefault());

  // the stick
  const zone = mk('ft-stick', root), ring = mk('ft-ring', zone), knob = mk('ft-knob', ring); let sid = null, ox = 0, oy = 0;
  const home = () => { const k = +root.style.getPropertyValue('--k') || 1; ring.style.left = `${40 + 62 * k}px`; ring.style.top = `${zone.clientHeight - 24 - 62 * k}px`; knob.style.transform = ''; inp.x = inp.y = 0; sid = null; zone.classList.remove('on'); };
  const move = (e) => { const R = ring.offsetWidth / 2 * 0.8; let dx = e.clientX - ox, dy = e.clientY - oy; const l = Math.hypot(dx, dy) || 1, q = Math.min(1, l / R); dx *= q * R / l; dy *= q * R / l; knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`; inp.x = dx / R; inp.y = -dy / R; };
  zone.addEventListener('pointerdown', (e) => { if (sid !== null) return; e.preventDefault(); capture(zone, e.pointerId); sid = e.pointerId; const r = zone.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; ring.style.left = `${ox - r.left}px`; ring.style.top = `${oy - r.top}px`; zone.classList.add('on'); buzz(6); move(e); });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId === sid) move(e); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, (e) => { if (e.pointerId === sid) home(); });

  // the view
  let lid = null, lx = 0, ly = 0, lt = 0, lm = 0;
  look.addEventListener('pointerdown', (e) => { if (lid !== null) return; capture(look, e.pointerId); lid = e.pointerId; lx = e.clientX; ly = e.clientY; lt = performance.now(); lm = 0; });
  look.addEventListener('pointermove', (e) => { if (e.pointerId !== lid) return; const dx = e.clientX - lx, dy = e.clientY - ly; lm += Math.abs(dx) + Math.abs(dy); onDrag(dx, dy); lx = e.clientX; ly = e.clientY; });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) look.addEventListener(ev, (e) => { if (e.pointerId !== lid) return; lid = null; if (ev === 'pointerup' && lm < 12 && performance.now() - lt < 300) onTap(e.clientX, e.clientY); });   // a short touch: a monument, a house, an altar

  // the buttons
  const btn = (cls, sign, key) => {
    const e = mk('ft-btn ' + cls, root), b = mk('', e, 'b'), s = mk('', e, 'span'); b.textContent = sign; let id = null; e._label = s; const end = () => { id = null; inp[key] = false; e.classList.remove('on'); }; e._end = end;
    e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); capture(e, ev.pointerId); id = ev.pointerId; inp[key] = true; e.classList.add('on'); buzz(8); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, (ev) => { if (ev.pointerId === id) end(); }); return e;
  };
  const up = btn('ft-up', '▲', 'up'), down = btn('ft-down', '▼', 'down'), boost = btn('ft-boost', '⚡', 'boost');
  const act = mk('ft-act', root, 'button'); act.tabIndex = -1; act.addEventListener('pointerdown', (e) => e.stopPropagation()); act.addEventListener('click', () => { act.blur(); buzz(12); onAct(); });
  const info = mk('ft-info', root), keysEl = mk('ft-keys', root), shop = mk('ft-shop', root), sayEl = mk('ft-say', root); let sayT = 0, keysT = 0;
  const resize = () => { root.style.setProperty('--k', Math.max(0.68, Math.min(1.12, innerHeight / 412)).toFixed(3)); home(); }; addEventListener('resize', resize); resize();   // the size of the buttons counts from the start: "get out" stands above the steering
  const release = () => { home(); lid = null; for (const e of [up, down, boost]) e._end(); };
  for (const e of [info, keysEl, shop, sayEl, act, zone, up, down, boost]) show(e, false); inColumn(shop, 6, () => shop.style.display !== 'none');
  addEventListener('blur', release);

  return {
    input: inp, release,
    setOn(on) { look.style.display = on ? 'block' : 'none'; if (touch) { touch.root.classList.toggle('onfoot', on); touch.releaseAll(); } show(zone, on && isPhone); show(up, on && isPhone); show(boost, on && isPhone); if (!on) for (const e of [down, info, keysEl, shop, sayEl]) show(e, false); keysT = on && !isPhone ? 14 : 0; sayT = 0; resize(); release(); },
    hush() { sayT = 0; show(sayEl, false); },
    say(s, sec = 2.2) { text(sayEl, s); show(sayEl, true); sayT = sec; },
    // s: { ride: the button "get out" is offered } or { fly, near, height, kmh, shop }
    update(dt, s) {
      const key = isPhone ? '' : ' (X)'; show(act, !!s && !s.roll);
      if (sayT > 0 && (sayT -= dt) <= 0) show(sayEl, false);
      if (!s) return;
      if (s.ride) { act.className = 'ft-act ride'; text(act, `🚶 ${t('ft.out')}${key}`); return; }
      if (s.inside) { act.className = 'ft-act near'; text(act, `🚪 ${t('ft.leave')}${key}`); } else act.className = 'ft-act' + (s.near ? ' near' : ''), text(act, `🛺 ${s.coming ? t('ft.coming') : t(s.near ? 'ft.in' : 'ft.call') + key}`);
      show(down, isPhone && s.fly); text(up._label, t(s.fly ? 'ft.up' : s.inside ? 'ft.hop' : 'ft.jump')); text(down._label, t('ft.down')); text(boost._label, t(s.fly ? 'ft.turbo' : 'ft.run'));
      show(info, s.fly); if (s.fly) text(info, `↕ ${Math.round(s.height)} ${t('hud.m')} · ${Math.round(s.kmh)} ${t('hud.kmh')}`);
      show(shop, !!s.shop); if (s.shop) text(shop, s.shop);
      if (keysT > 0) { keysT -= dt; text(keysEl, t('ft.keys')); show(keysEl, keysT > 0); }
    },
  };
}
