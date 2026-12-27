// Device kind (phone / desktop) and the "turn the phone" guard. The kind is decided by the early script
// in index.html (window.__diag.ui): a touch screen held in the hand is a phone, whatever it says about a mouse; ?ui=phone / ?ui=desktop force it.
import { t } from '../i18n.js';
import { loadSetting, saveSetting } from '../settings.js';
export const UI = (window.__diag && window.__diag.ui) || 'desktop';
export const IS_PHONE = UI === 'phone';
export const IPHONE = /iPhone|iPod/.test(navigator.userAgent);
export const TURNED = !!(window.__diag && window.__diag.side);   // the page sideways.html holds the game in a frame and turns it

// iPhone and iPad (an iPad says it is a Mac, but has a touch screen): the system closes a page that takes about a gigabyte, so they get smaller pictures
// on the graphics chip (TEXTURE_MAX in main.js). ?lite=0 turns that off, for comparing.
export const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const lite = new URLSearchParams(location.search).get('lite');
export const TEXTURE_MAX = lite === '1' || (IOS && lite !== '0') ? 512 : 0;   // 0: as large as they are; ?lite=1 tries it on any device

// The second net for them: a start that the system cut short (the page died while loading: no pagehide) is remembered, and the next one takes the plain city
// (?look=old), which needs a fifth of the graphics memory. Safari loads a dead page again by itself, so the guest only sees a longer loading.
export function startWatch(version, now = Date.now()) {
  if (!IOS) return { plain: false, up() {} };
  const had = loadSetting('boot', null), plain = !!had && had.v === version && now - had.at < 24 * 3600e3 && (had.died || had.plain);
  const mark = (o) => saveSetting('boot', { v: version, at: now, plain, ...o });
  mark({ died: true });   // until something says otherwise
  const left = () => mark({ died: false });
  addEventListener('pagehide', left);   // he went away himself, or the page loads again on purpose
  return { plain, up() { setTimeout(() => { removeEventListener('pagehide', left); mark({ died: false }); }, 8000); } };   // eight seconds of the game: it holds
}

// A full-screen "turn the phone" card while the phone is held upright. guard.portrait is read by the
// game loop, which pauses meanwhile. Where the screen does not turn (the rotation lock of an iPhone, the browser inside an app) the page sideways.html turns the game instead:
// the guest gets there by the button that comes after a moment, and once there the card is never seen.
export function turnByHand() { saveSetting('side', true); location.replace('sideways.html?now#' + encodeURIComponent(location.pathname + location.search + location.hash)); }
export function installRotateGuard() {
  const el = document.createElement('div'), css = document.createElement('style');
  css.textContent = '@keyframes rot-late { from { opacity: 0; visibility: hidden; } to { opacity: 1; visibility: visible; } } .rot-by-hand { margin-top: 22px; min-height: max(48px, 12vmin); padding: 8px 24px; border: 0; border-radius: 14px; background: #ffd166; color: #222; font: 800 max(17px, 4.3vmin) system-ui, sans-serif; animation: rot-late .3s 2.5s both; touch-action: manipulation; }';
  el.style.cssText = 'position:fixed;inset:0;z-index:150;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#10161c;color:#fff;font:600 max(20px,5vmin)/1.3 system-ui,sans-serif;text-align:center;padding:24px';
  const fill = () => { el.innerHTML = `<div style="font-size:max(72px,18vmin);line-height:1">📱↻</div><div>${t('rot.title')}</div><div style="font:400 max(14px,3.6vmin)/1.4 system-ui,sans-serif;opacity:.7">${t('rot.text')}</div>${window.top === window ? `<button class="rot-by-hand">${t('rot.hand')}</button>` : ''}`; }; fill(); addEventListener('tuktuk-lang', fill);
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
