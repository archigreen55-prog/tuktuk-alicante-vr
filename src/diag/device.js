// Device kind (phone / desktop) and the "turn the phone" guard. The kind is decided by the early script
// in index.html (window.__diag.ui): a touch screen without hover is a phone; ?ui=phone / ?ui=desktop force it.
import { t } from '../i18n.js';
import { saveSetting } from '../settings.js';
export const UI = (window.__diag && window.__diag.ui) || 'desktop';
export const IS_PHONE = UI === 'phone';
export const IPHONE = /iPhone|iPod/.test(navigator.userAgent);
export const TURNED = !!(window.__diag && window.__diag.side);   // the page sideways.html holds the game in a frame and turns it

// A full-screen "turn the phone" card while the phone is held upright. guard.portrait is read by the
// game loop, which pauses meanwhile. Where the screen does not turn (the rotation lock of an iPhone, the browser inside an app) the page sideways.html turns the game instead:
// the guest gets there by the button that comes after a moment, and once there the card is never seen.
export function turnByHand() { saveSetting('side', true); location.replace('sideways.html?now#' + encodeURIComponent(location.pathname + location.search + location.hash)); }
export function installRotateGuard() {
  const el = document.createElement('div'), css = document.createElement('style');
  css.textContent = '@keyframes rot-late { from { opacity: 0; visibility: hidden; } to { opacity: 1; visibility: visible; } } .rot-by-hand { margin-top: 22px; min-height: 48px; padding: 8px 24px; border: 0; border-radius: 14px; background: #ffd166; color: #222; font: 800 17px system-ui, sans-serif; animation: rot-late .3s 2.5s both; touch-action: manipulation; }';
  el.style.cssText = 'position:fixed;inset:0;z-index:150;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#10161c;color:#fff;font:600 20px/1.3 system-ui,sans-serif;text-align:center;padding:24px';
  const fill = () => { el.innerHTML = `<div style="font-size:72px;line-height:1">📱↻</div><div>${t('rot.title')}</div><div style="font:400 14px/1.4 system-ui,sans-serif;opacity:.7">${t('rot.text')}</div>${window.top === window ? `<button class="rot-by-hand">${t('rot.hand')}</button>` : ''}`; }; fill(); addEventListener('tuktuk-lang', fill);
  el.addEventListener('click', (e) => { if (e.target.closest('.rot-by-hand')) turnByHand(); });
  document.head.append(css); document.body.appendChild(el);
  const guard = { portrait: false, _q: true };   // quiet: the title screen is open, or still loading (it reads fine upright, the card asks to turn the phone)
  const update = () => {
    guard.portrait = innerHeight > innerWidth; const ask = guard.portrait && !guard.quiet;
    if (TURNED && ask) window.parent.postMessage('sideways', location.origin);
    el.style.display = ask && !TURNED ? 'flex' : 'none';
  };
  Object.defineProperty(guard, 'quiet', { get: () => guard._q, set: (v) => { guard._q = !!v; update(); } });
  addEventListener('resize', update);
  addEventListener('orientationchange', update);
  update();
  return guard;
}
