// Walks on foot (0.68.0): places no tuk-tuk gets to. At the foot of the stairs, and until the first time beside the basilica too, a line on the screen offers
// the walk; then marks on the ground and a line on the maps lead up, and down again by another way. data/walks.json has the ways, way.js measures them,
// walkMarks.js and ui/walkUi.js draw. No three.js and no page here: tools/test-walks.mjs plays it in Node.
import { t, getLang } from '../i18n.js';
import { loadSetting, saveSetting } from '../settings.js';
import { Way } from './way.js';

const SLOW = 45, PACE = 5, AGAIN = 70, LOST = 40, FOOT = 42, TOP = 45;   // km/h; m/s for the minutes; m he goes away before a hidden line comes back; m off the way; m from the foot of the stairs, from the top
const PASS = { kmh: 8, show: 8, again: 900 };   // one who drives by faster than this sees an offer for so many s, and not again for so many s (0.87.0)
const metres = (v) => Math.max(5, Math.round(v / 5) * 5);

// g: { data (walks.json), ui, marks, me() -> { x, z, low: he is not up in the air }, onFoot(), out() (leaves the tuk-tuk), story(id), flash, buzz, sound(name), earn }
export function createWalks(g) {
  const list = g.data.walks, done = new Set(loadSetting('walks.done', []) || []); let go = null, offer = null, hidden = null, top = null, wait = 0, idle = 0, version = 0, time = 0; const told = new Map();
  const near = (p, q, r) => Math.hypot(p.x - q[0], p.z - q[1]) < r, name = (w) => w.name[getLang()] || w.name.en;
  function stop() { if (go) version++; go = null; g.marks.hide(); }
  function start(w, p, leg, foot = 0) { const way = new Way(p), q = g.me(); go = { w, way, leg, foot, s: way.find(q.x, q.z).s }; if (leg === 'up') go.s = Math.min(go.s, foot || 12); offer = top = null; version++; }   // he may stand beside a later part of the way
  function reach() {
    const { w, leg } = go; stop(); if (leg === 'down') { g.flash(t('wk.foot'), 2.5); return; } const first = !done.has(w.id); if (first) { done.add(w.id); saveSetting('walks.done', [...done]); g.earn(w.prize); }
    top = w; hidden = null; g.flash(`⛰ ${t('wk.top', { v: name(w) })}${first ? ` +${w.prize} €` : ''}`, 4, '#6fe06f'); g.sound('combo'); g.buzz(80); g.story(w.story);
  }
  // what to offer to somebody who is here
  function look(p, on, kmh, quiet) {
    if (hidden && !near(p, hidden, AGAIN)) hidden = null; if (top && (!on || !near(p, top.end, TOP))) top = null; if (hidden) return null; if (top) return { w: top, kind: 'down' }; if (quiet || (!on && kmh > SLOW)) return null;
    for (const w of list) for (const s of w.starts) if (near(p, s.at, s.r + (offer && offer.start === s ? 8 : 0)) && !(s.far && done.has(w.id))) {
      const past = time - (told.get(s) ?? -Infinity); if (!on && kmh > PASS.kmh && past > PASS.show && past < PASS.again) continue; if (past >= PASS.again) told.set(s, time); return { w, kind: s.far ? 'far' : 'near', start: s };
    }
    return null;
  }
  function line(on, p) {
    if (go) { const left = metres(go.way.L - go.s), out = !on && go.leg === 'up' && near(p, go.w.up[0], FOOT); return { sign: go.leg === 'up' ? '🚶' : '⬇️', title: go.leg === 'up' ? name(go.w) : t('wk.down'), sub: out ? t('wk.stairs') : t('wk.left', { n: left }), main: out ? t('wk.out') : null }; }
    if (!offer) return null; const { w, kind, start: s } = offer, L = new Way(kind === 'down' ? w.down : kind === 'far' ? [...s.p, ...w.up.slice(1)] : w.up).L;
    return kind === 'down' ? { sign: '⬇️', title: t('wk.down'), sub: t('wk.other', { n: metres(L) }), main: t('wk.lead') } : { sign: '🚶', title: name(w), sub: kind === 'far' ? t('wk.far', { n: metres(L) }) : t('wk.near', { n: Math.max(1, Math.round(L / PACE / 60)) }), main: t(kind === 'far' ? 'wk.lead' : 'wk.go') };
  }
  const api = {
    // the big button: leaves the tuk-tuk at the stairs, or starts
    main() {
      g.buzz(15); if (go) { if (!g.onFoot()) g.out(); return; } if (!offer) return; const { w, kind, start: s } = offer;
      if (kind === 'down') start(w, w.down, 'down'); else if (kind === 'far') start(w, [...s.p, ...w.up.slice(1)], 'up', new Way(s.p).L); else { start(w, w.up, 'up'); if (!g.onFoot()) g.out(); } g.sound('tap');
    },
    close() { const p = g.me(); hidden = [p.x, p.z]; top = offer = null; stop(); g.ui.set(null); },
    // s: null (a menu, a race, a tour with guests) or { kmh, held: another card is up, told: a story is being told, a new walk waits for its end, quiet: the bell is off, nothing is offered }
    frame(dt, s) {
      if (!s) { if (idle === 0) { g.ui.set(null); g.marks.hide(); } if ((idle += dt) > 3) { stop(); offer = top = null; } return; } idle = 0; time += dt; const p = g.me(), on = g.onFoot();
      if (go) {
        let q = go.way.find(p.x, p.z, go.s); if (q.d > 12) { const f = go.way.find(p.x, p.z); if (f.d < 6 && (on || f.s <= go.foot)) q = f; } if (q.d < LOST) go.s = q.s;
        if (go.leg === 'down' && !on) stop(); else if (on && p.low && near(p, go.way.p.at(-1), go.leg === 'up' ? go.w.r : 5)) reach(); else g.marks.show(go.way, go.s, dt);
      }
      if (!go && (wait -= dt) <= 0) { wait = 0.2; offer = look(p, on, s.kmh, s.quiet); }
      g.ui.set(s.held || (s.told && !go) ? null : line(on, p));
    },
    // for the maps: the points of the way and a number that changes with it
    get line() { return go ? go.way.p : null; }, get version() { return version; }, get now() { return go ? go.leg : offer ? offer.kind : null; }, done,
  };
  return api;
}
