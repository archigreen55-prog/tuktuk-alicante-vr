// Who is playing now and how many rides there have been (0.101.0), for everybody to see on the title screen (server/count.js: /here, /now). While somebody plays, the
// game holds a WebSocket to the counter and says 'p' once a minute; the connection is all there is to it: no key, nothing about the player, nothing stored. It is let go
// when the page is hidden or has not been touched for a while. A device that is not counted (src/count.js: the owner's, a robot) only asks for the numbers.
import { counted } from './count.js';

const BEAT = 60e3, IDLE = 10 * 60e3;   // IDLE: a page left open with nobody at it is not a player

// url: ws(s):// of the server, or '' where there is none; show({ now, played }): now is 0 while the server does not tell it
export function startCrowd({ url, show }) {
  if (!url) return; const hold = counted(), now = () => performance.now();
  let ws = null, touched = now(), said = -BEAT, fails = 0, after = 0;
  const take = (text) => { try { const o = JSON.parse(text); if (Number.isFinite(o.played) && Number.isFinite(o.now)) show({ now: o.now, played: o.played }); } catch { /* 'p' */ } };
  const drop = () => { const w = ws; ws = null; if (w) try { w.close(1000); } catch { /* gone */ } };
  function open() {
    let w; try { w = new WebSocket(`${url}/here`); } catch { after = Infinity; return; }   // a page that may not reach the server
    ws = w; said = now(); w.onmessage = (e) => { fails = 0; take(e.data); };
    w.onclose = () => { if (ws !== w) return; ws = null; after = now() + BEAT * Math.min(10, ++fails); };
  }
  function ask() { said = now(); fetch(`${url.replace(/^ws/, 'http')}/now`).then((r) => r.text()).then(take).catch(() => {}); }
  function tick() {
    if (document.hidden) return drop(); const t = now();
    if (!hold) { if (t - said >= BEAT) ask(); return; }
    if (t - touched > IDLE) return drop();
    if (!ws) { if (t >= after) open(); } else if (ws.readyState === 1 && t - said >= BEAT - 1000) { said = t; ws.send('p'); }
  }
  const touch = () => { const away = now() - touched > IDLE; touched = now(); if (away) tick(); };
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, touch, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { touched = now(); after = 0; said = -BEAT; } tick(); });
  addEventListener('pagehide', drop); addEventListener('pageshow', tick);
  setInterval(tick, BEAT / 2); tick();
}
