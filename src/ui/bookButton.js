// "Book the real tour" (0.68.0): the way from the game to a real tuk-tuk. Two shapes: the big button on the screens where a ride has just ended, with the line about who
// drives the tour above it, and a small one for the title, the pause menu, the headers of the race tables and the story of a place. Never while driving. Without a number in
// config.js there is nothing at all. Both lead to the ticket on the landing page (0.89.0, tools/landing), where the places he has seen are written in already and WhatsApp
// opens with the whole message; in a tab of its own, so the ride is still there when he comes back. Where the game has no landing page beside it (sitePage in src/config.js)
// the big one opens WhatsApp itself and the small one first a card with the same line and button. The texts and the link follow the language.
import { t, getLang } from '../i18n.js';
import { BOOKING, bookingLink, hasTicket, sitePage } from '../config.js';
import { cameFrom, count } from '../count.js';
import { seenPlaces } from '../game/seen.js';

const CSS = `
.bk { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; min-height: 48px; padding: 8px 18px; border-radius: 12px; border: 0; background: #1f9a53; color: #fff; font: 800 16px/1.15 system-ui, sans-serif; text-align: center; text-decoration: none; cursor: pointer; touch-action: manipulation; box-shadow: 0 3px 0 #14693a; }
.bk.late { animation: bk-late .35s 1.2s both; } @keyframes bk-late { from { opacity: 0; visibility: hidden; } to { opacity: 1; visibility: visible; } }
button.bk.pill, a.bk.pill, .rs button.bk.pill, .ph-menu button.bk.pill { flex: none; min-height: 40px; padding: 5px 14px; border: 0; border-radius: 20px; background: #1f9a53; color: #fff; font-size: 14px; white-space: nowrap; box-shadow: 0 2px 0 #14693a; }
.bk-who { margin: 0; color: #9fb3c8; font: 400 11.5px/1.35 system-ui, sans-serif; text-align: left; }
.bk-sheet { position: fixed; inset: 0; z-index: 130; display: flex; align-items: center; justify-content: center; padding: 10px; box-sizing: border-box; background: rgba(6, 10, 16, .7); }
.bk-card { width: min(94vw, 480px); max-height: 94vh; overflow-y: auto; box-sizing: border-box; padding: 16px 18px 18px; border-radius: 16px; background: #0f1e2d; color: #fff; display: grid; gap: 12px; font: 400 15px/1.4 system-ui, sans-serif; box-shadow: 0 12px 40px rgba(0, 0, 0, .6); }
.bk-card header { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-weight: 800; font-size: 19px; } .bk-card header button { flex: none; width: 44px; height: 44px; border: 0; border-radius: 12px; background: rgba(255, 255, 255, .1); color: #fff; font: 700 16px system-ui, sans-serif; cursor: pointer; } .bk-card p { margin: 0; } .bk-card .bk { min-height: 54px; font-size: 18px; }
`;
const LIVE = new Map();   // element -> how it is written; again after a change of the language
let styled = false;
const live = (e, draw) => { for (const q of LIVE.keys()) if (!q.isConnected && q !== e) LIVE.delete(q); LIVE.set(e, draw); draw(); return e; };
let shut = null;   // closes the small card while it is open
if (typeof addEventListener === 'function') {
  addEventListener('tuktuk-lang', () => { for (const [e, draw] of LIVE) if (e.isConnected) draw(); });
  addEventListener('popstate', () => { if (shut) shut(); });   // the Back key; set here, while loading, to come before the card under it, which keeps the event for itself
}
const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.append(e); return e; };
function ready() {
  if (!bookingLink()) return false;
  if (!styled) { styled = true; el('style', '', document.head).textContent = CSS; }
  return true;
}

// the line about who sells and drives the tour (the game only passes the guest on); null while the company is not set
export function bookLine(parent) {
  if (!ready() || !BOOKING.company || !BOOKING.nif) return null;
  const p = el('p', 'bk-who', parent); return live(p, () => { p.textContent = t('book.who', { c: BOOKING.company, n: BOOKING.nif }); });
}
// the ticket on the landing page; id: the one place he has just read about, else all he has seen. null where there is no such page
const ticket = (id) => (hasTicket() ? sitePage(getLang(), { from: cameFrom(), see: id ? [id] : seenPlaces(), ticket: true }) : null);
// a link in a tab of its own; the ticket counts by itself that it was opened
function link(cls, parent, text, place, id) {
  const a = el('a', cls, parent), aim = () => { a.href = ticket(id) || bookingLink(getLang(), place); }; a.target = '_blank'; a.rel = 'noopener';
  a.addEventListener('click', (e) => { e.stopPropagation(); aim(); if (!ticket()) count('book'); });   // he may have seen more since the link was written
  return live(a, () => { aim(); a.textContent = `🛺 ${t(text)}`; });
}
// late: on a finish screen it appears a moment later, so that a stray tap of the ride does not land on it; place, id: the Spanish name and the story of the place it is about.
// Returns the link, or null while there is no number
export function bookButton(parent, { late = false, text = 'sum.book', place = '', id = '' } = {}) { return ready() ? link(late ? 'bk late' : 'bk', parent, text, place, id) : null; }
export function bookPill(parent, { text = 'book.short', place = '', id = '' } = {}) {
  if (!ready()) return null; if (ticket()) return link('bk pill', parent, text, place, id);
  const b = el('button', 'bk pill', parent); b.type = 'button'; b.addEventListener('click', (e) => { e.stopPropagation(); openCard(place); });
  return live(b, () => { b.textContent = `🛺 ${t(text)}`; });
}
function openCard(place) {
  const s = el('div', 'bk-sheet', document.body), c = el('div', 'bk-card', s), h = el('header', '', c), key = (e) => { if (e.code !== 'Escape') return; close(); e.preventDefault(); e.stopImmediatePropagation(); };   // only this card, not the story under it
  const close = () => { s.remove(); shut = null; removeEventListener('keydown', key, true); }; if (shut) shut(); shut = close; addEventListener('keydown', key, true); s.setAttribute('role', 'dialog');
  el('span', '', h).textContent = t('sum.book'); const x = el('button', '', h); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', t('diag.close')); x.addEventListener('click', close);
  el('p', '', c).textContent = t('book.how'); bookLine(c); bookButton(c, { text: 'book.open', place }).addEventListener('click', close);
  s.addEventListener('click', (e) => { if (e.target === s) close(); });
}
