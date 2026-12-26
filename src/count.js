// What the game counts (0.68.0), to know whether the printed cards bring guests: the menu was reached, a ride began, a ride was finished, WhatsApp was opened for
// a booking. Each at most once per visit, together with where the guest came from: a card (?from=tuk-de, put there by /q/<card>, server/links.js) or the landing page
// (?from=page), which counts its own steps in the same way (tools/landing/page.js). And once how smoothly the game ran. The server (server/count.js) keeps only sums
// per day. Nothing is stored on the device, there is no key of the player and nothing about him: so no cookie banner. Not counted: the owner's own devices (the hidden
// editor is on there), test robots, a copy of the game without a server.
import { loadSetting } from './settings.js';

const S = { url: undefined, from: '', phone: false, version: '', wait: [], sent: new Set() };
// url: the address of the counter, or null when nothing is to be counted; params: of the page
export function startCount({ url, params, phone, version, test = false }) {
  Object.assign(S, { url: url && (test || !(navigator.webdriver || loadSetting('editor', false) === true)) ? url : null, from: (/^[a-z0-9-]{2,32}$/.exec(params.get('from') || '') || [''])[0], phone, version });
  for (const m of S.wait.splice(0)) send(m);
}
function send(m) {
  if (S.url === undefined) { S.wait.push(m); return; } if (!S.url) return;
  const text = JSON.stringify({ ...m, from: S.from });   // a string is sent as text/plain: no question to the server before it, and it still leaves when the page is being closed
  if (!(navigator.sendBeacon && navigator.sendBeacon(S.url, text))) fetch(S.url, { method: 'POST', body: text, keepalive: true, mode: 'no-cors' }).catch(() => {});
}
export const cameFrom = () => S.from;
export const counted = () => !!S.url;
// e: 'open' | 'play' | 'end' | 'book'
export function count(e) { if (S.sent.has(e)) return; S.sent.add(e); send({ e }); }

// How smoothly the game runs on this device: the mean of a minute of riding and its slowest ten seconds, in frames a second; sent once per visit
export class Pace {
  constructor(done = (mean, low) => send({ e: 'pace', d: S.phone ? 'phone' : 'pc', v: S.version, a: Math.round(mean), m: Math.round(low) })) { Object.assign(this, { done, wait: 5, parts: [], n: 0, s: 0, last: 0, over: false }); }
  // now: ms, every drawn frame; on: he rides (no menu, no pause, no headset)
  frame(now, on) {
    const dt = (now - this.last) / 1000; this.last = now; if (this.over || !on || dt > 1) return;   // more than a second: the page was hidden
    if (this.wait > 0) { this.wait -= dt; return; }   // the first seconds of a ride still load things
    this.n++; this.s += dt; if (this.s < 10) return;
    this.parts.push(this.n / this.s); this.n = this.s = 0; if (this.parts.length < 6) return;
    this.over = true; this.done(this.parts.reduce((a, b) => a + b, 0) / this.parts.length, Math.min(...this.parts));
  }
}
