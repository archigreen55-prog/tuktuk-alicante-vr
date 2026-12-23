// Playing with friends (0.33.0): the page "create a room or type the code", the room itself (the code, a QR picture, the four places, what to play,
// "ready") and the result of the common mission. A part of raceUi.js, which lends its sheet and helpers (K).
import { t } from '../i18n.js';
import { bookPill } from './bookButton.js';
import { STYLE, CLASSES, NAME_MAX, cleanName } from '../vehicle/style.js';
import { LIVE, CODE_LEN } from '../game/liveCode.js';
import { drawQr } from './qr.js';

export const ROOM_CSS = `
.rs .fr { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 12px; } .rs .tile { display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: 16px; background: rgba(255, 255, 255, .06); } .rs .tile h3 { margin: 0; font-size: 18px; } .rs .tile p { margin: 0; color: #b9cadb; font-size: 14px; line-height: 1.4; flex: 1; } .rs .tile button { min-height: 52px; font-size: 17px; }
.rs .cells { position: relative; display: grid; grid-template-columns: repeat(${CODE_LEN}, 1fr); gap: 8px; flex: 1; min-height: 60px; } .rs .cells span { display: grid; place-items: center; border-radius: 12px; border: 2px solid rgba(255, 255, 255, .3); background: rgba(0, 0, 0, .25); font: 900 30px/1 ui-monospace, monospace; color: #ffd166; } .rs .cells:focus-within span.cur { border-color: #ffd166; box-shadow: 0 0 0 3px rgba(255, 209, 102, .3); }
.rs .cells input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: text; }
.rs .bot { display: flex; align-items: center; gap: 12px; margin-top: 14px; padding: 12px 16px; border-radius: 16px; background: rgba(255, 255, 255, .06); } .rs .bot div { flex: 1; } .rs .bot b { display: block; font-size: 16px; } .rs .bot small { color: #b9cadb; font-size: 13px; line-height: 1.35; }
.rs .card.room { width: min(97vw, 900px); padding-bottom: 0; } .rs .room .cols { display: grid; grid-template-columns: 216px 1fr; gap: 18px; }
.rs .inv { display: flex; flex-direction: column; gap: 8px; align-items: stretch; } .rs .big { display: grid; grid-template-columns: repeat(${CODE_LEN}, 1fr); gap: 6px; } .rs .big span { display: grid; place-items: center; height: 54px; border-radius: 12px; background: #ffd166; color: #222; font: 900 32px/1 ui-monospace, monospace; user-select: text; }
.rs .qr { display: flex; gap: 10px; align-items: center; padding: 0; min-height: 0; border: 0; background: none; text-align: left; font: 500 13px/1.35 system-ui, sans-serif; color: #b9cadb; } .rs .qr canvas { width: 96px; height: 96px; border-radius: 10px; flex: none; } .rs .qr.open { flex-direction: column; } .rs .qr.open canvas { width: 216px; height: 216px; }
.rs .seats { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .rs .seat { position: relative; display: flex; align-items: center; gap: 10px; min-height: 52px; box-sizing: border-box; padding: 6px 12px; border-radius: 14px; background: rgba(255, 255, 255, .08); border: 2px solid transparent; min-width: 0; } .rs .seat.me { border-color: rgba(255, 209, 102, .75); } .rs .seat.off { opacity: .5; }
.rs .seat i { flex: none; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: 17px; border: 2px solid rgba(255, 255, 255, .6); box-sizing: border-box; } .rs .seat div { min-width: 0; flex: 1; } .rs .seat b { display: block; font-size: 16px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .rs .seat small { color: #b9cadb; font-size: 12.5px; } .rs .seat .ok { color: #8ff0b4; font-weight: 800; }
.rs button.seat.free { justify-content: center; width: 100%; border: 2px dashed rgba(255, 255, 255, .32); background: none; color: #b9cadb; font-weight: 600; font-size: 14px; } .rs .seat input { min-height: 36px; padding: 4px 8px; } .rs .seat button { min-height: 36px; min-width: 40px; padding: 2px 8px; border: 0; background: rgba(255, 255, 255, .12); color: #fff; }
.rs .seat .emo { position: absolute; right: 10px; top: -14px; font-size: 34px; pointer-events: none; animation: rs-emo 1.8s ease-out forwards; } @keyframes rs-emo { 0% { transform: scale(.3); opacity: 0; } 15% { transform: scale(1.25); opacity: 1; } 70% { transform: none; opacity: 1; } 100% { transform: translateY(-16px); opacity: 0; } }
.rs .emos { display: flex; gap: 6px; flex: 1; justify-content: flex-end; } .rs .emos button { width: 46px; min-width: 0; min-height: 44px; padding: 0; border: 0; background: rgba(255, 255, 255, .07); font-size: 20px; }
.rs .modes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; } .rs .modes > * { display: block; box-sizing: border-box; text-align: left; padding: 9px 13px; border-radius: 14px; border: 2px solid rgba(255, 255, 255, .22); background: rgba(255, 255, 255, .05); color: #fff; font: 700 16px/1.25 system-ui, sans-serif; } .rs .modes small { display: block; font-weight: 500; font-size: 12.5px; color: #b9cadb; margin-top: 2px; } .rs .modes .on { border-color: #ffd166; background: rgba(255, 209, 102, .14); }
.rs .steps { display: grid; grid-template-columns: 1.35fr 1fr; gap: 8px; margin-top: 8px; } .rs .step { display: flex; align-items: center; border-radius: 14px; background: rgba(255, 255, 255, .06); min-width: 0; } .rs .step button { flex: none; width: 44px; min-height: 48px; padding: 0; border: 0; border-radius: 14px; background: none; font-size: 26px; } .rs .step div { flex: 1; min-width: 0; text-align: center; } .rs .step small { display: block; font-size: 12px; color: #b9cadb; } .rs .step b { display: block; font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rs .foot { position: sticky; bottom: 0; display: flex; align-items: center; gap: 12px; margin: 12px -18px 0; padding: 10px 18px 12px; background: #0f1e2d; border-top: 1px solid rgba(255, 255, 255, .1); border-radius: 0 0 14px 14px; } .rs .foot .note { flex: 1; margin: 0; } .rs .foot button { min-height: 50px; min-width: 150px; font-size: 18px; } .rs .foot button.go { background: #58d68d; border-color: #58d68d; color: #10261a; }
.rs .stars { font-size: 44px; line-height: 1; letter-spacing: 6px; color: #ffd166; } .rs .stars span { color: rgba(255, 255, 255, .2); }
@media (orientation: portrait) { .rs .fr, .rs .steps, .rs .room .cols { grid-template-columns: 1fr; } .rs .room .cols { gap: 12px; } }
`;
const hex = (p) => `#${STYLE.body[p.style.body][1].toString(16).padStart(6, '0')}`;

// K: { el, card, btn, close, head, shareTo, nameField, euro, view(name | undefined), clsName }
export function createRoomUi(api, K) {
  const { el, btn } = K, L = api.live, G = api.garage; let naming = false, qrOpen = false, pending = false; const waves = new Map();

  function friends(why = null) {
    const c = K.card(); K.view('friends'); K.head(c, 'friends');
    if (why) el('div', 'note', t('live.end.' + why), c).style.color = '#ff9f7a';
    { const w = el('div', 'bot', null, c), d = el('div', null, null, w); el('b', null, `🌍 ${t('town.title')}`, d); el('small', null, t(L.on ? 'town.d' : 'town.dBots'), d); btn(w, t('live.join'), () => L.openTown(), true); }
    if (L.on) {
      const g = el('div', 'fr', null, c), a = el('div', 'tile', null, g), b = el('div', 'tile', null, g);
      el('h3', null, t('room.new'), a); el('p', null, t('room.newD'), a); btn(a, t('live.create'), () => L.open(null), true);
      el('h3', null, t('room.have'), b); const cells = el('div', 'cells', null, b), boxes = Array.from({ length: CODE_LEN }, () => el('span', null, '', cells)), i = el('input', null, null, cells);
      i.autocomplete = 'off'; i.spellcheck = false; i.maxLength = 300; i.setAttribute('autocapitalize', 'characters'); i.setAttribute('aria-label', t('live.codePh'));
      const go = btn(b, t('live.join'), () => { const k = L.parse(i.value); if (k) L.open(k); else i.focus(); }, true), draw = () => { const k = L.parse(i.value), s = k || i.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LEN); boxes.forEach((q, n) => { q.textContent = s[n] || ''; q.classList.toggle('cur', n === Math.min(s.length, CODE_LEN - 1)); }); go.disabled = !k; };
      i.addEventListener('input', () => { if (i.value.length > CODE_LEN && !L.parse(i.value)) i.value = i.value.slice(0, CODE_LEN); draw(); if (L.parse(i.value)) go.focus(); }); draw();
    } else el('div', 'note', t('room.off'), c);
    const r = el('div', 'bot', null, c), d = el('div', null, null, r), s = L.stats(); el('b', null, `🤖 ${t('room.botTitle')}`, d); el('small', null, s && s.groups ? t('mis.stats', { g: s.groups, w: s.wins, r: s.runs }) : t('room.botD'), d); btn(r, t('room.botGo'), () => L.open('bot'));
  }

  // one choice of a list with arrows on both sides: takes a line where a row of buttons takes three
  const step = (parent, name, list, cur, fn) => { const s = el('div', 'step', null, parent), i = Math.max(0, list.findIndex(([id]) => id === cur)), go = (d) => fn(list[(i + d + list.length) % list.length][0]); btn(s, '‹', () => go(-1)).setAttribute('aria-label', `${name} ‹`); const d = el('div', null, null, s); el('small', null, name, d); el('b', null, list[i][1], d); btn(s, '›', () => go(1)).setAttribute('aria-label', `${name} ›`); };

  // the room; again: something changed, redraw it only when it is on the screen
  function lobby(again = false) {
    if (again && K.view() !== 'lobby') return; if (again && naming) { pending = true; return; }
    const keep = again ? K.sheet.scrollTop : 0, room = L.room, v = room && room.view, c = K.card(), h = el('h2', null, null, c); K.view('lobby'); naming = pending = false;
    el('span', null, t(room && room.inTown ? 'town.title' : room && room.local ? 'room.botTitle' : 'live.room'), h); btn(h, '✕', () => { K.close(); L.leave(); friends(); });
    if (!v) { el('div', 'note', t('live.connecting'), c); return; }
    if (v.mode !== undefined && !room.local) { const e = el('div', 'emos'); LIVE.emo.forEach((q, i) => btn(e, q, () => room.say({ t: 'emo', i }))); h.insertBefore(e, h.lastChild); }
    c.classList.add('room'); const me = v.players.find((p) => p.id === room.you) || {}, on = v.players.filter((p) => !p.off), host = room.isHost, modes = v.mode !== undefined, mission = v.mode === 'mission', busy = v.state === 'race';
    const cols = el('div', room.local ? null : 'cols', null, c);
    // left: how friends get in
    let invite = null;
    if (!room.local) {
      const inv = el('div', 'inv', null, cols), big = el('div', 'big', null, inv); for (const q of room.code) el('span', null, q, big); big.setAttribute('aria-label', room.code);
      const note = el('div', 'note', room.open ? '' : t('live.reconnect'), inv); invite = K.shareTo(inv, note, L.share, 'live.copied'); inv.insertBefore(btn(inv, `📤 ${t('live.invite')}`, invite, on.length < 2), note);
      const qr = btn(inv, '', () => { qrOpen = !qrOpen; qr.classList.toggle('open', qrOpen); }); qr.className = `qr${qrOpen ? ' open' : ''}`; const cv = el('canvas', null, null, qr); el('span', null, t('room.qr'), qr); if (!drawQr(cv, L.url(), 6)) qr.remove();
    }
    // right: who is here and what is played
    const right = el('div', null, null, cols), seats = el('div', 'seats', null, right);
    for (const p of v.players) {
      const s = el('div', `seat${p === me ? ' me' : ''}${p.off ? ' off' : ''}`, null, seats), dot = el('i', null, p.bot ? '🤖' : p.id === v.host ? '👑' : '', s); dot.style.background = hex(p); const d = el('div', null, null, s);
      el('b', null, p.bot ? t('mis.bot', { n: p.name }) : L.name(p), d);
      const what = p.off ? t('live.away') : busy && p.in && p.time == null ? t('live.driving') : p.time != null ? K.fmt(p.time) : p.id === v.host ? t('live.host') : modes ? (p.ready ? `✓ ${t('room.ready')}` : t('room.notReady')) : ''; el('small', p.ready && p.id !== v.host && !busy ? 'ok' : null, [p === me ? t('live.you') : '', what].filter(Boolean).join(' · '), d);
      if (p === me) btn(s, '✎', () => {
        naming = true; d.textContent = ''; const i = el('input', null, null, d); i.maxLength = NAME_MAX; i.value = G.name; i.placeholder = t('race.namePh'); i.autocomplete = 'off'; i.setAttribute('aria-label', t('race.name')); i.focus();
        const done = () => { if (!naming) return; naming = false; G.name = cleanName(i.value); G.save(); api.onStyle(); lobby(true); }; i.addEventListener('blur', done); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') i.blur(); e.stopPropagation(); });
      }).setAttribute('aria-label', t('race.name'));
      const w = waves.get(p.id); if (w && performance.now() - w.at < 1800) { const e = el('span', 'emo', LIVE.emo[w.i], s); e.style.animationDelay = `${w.at - performance.now()}ms`; }
    }
    if (!room.local) for (let n = v.players.length; n < LIVE.players; n++) { const b = btn(seats, `+ ${t('room.free')}`, invite); b.className = 'seat free'; }
    const pick = (id, icon) => { const b = el(host && !busy ? 'button' : 'div', v.mode === id ? 'on' : null, `${icon} ${t(`room.${id}`)}`, box); el('small', null, t(`room.${id}D`), b); if (host && !busy) { b.type = 'button'; b.addEventListener('click', () => room.say({ t: 'mode', mode: id })); } }, box = modes && !room.local ? el('div', 'modes', null, right) : null;
    if (box) { pick('race', '🏁'); pick('mission', '🚢'); }
    if (mission) { if (room.local) el('div', 'note', t('room.missionD2'), right); }
    else if (host && !busy) {
      const g = el('div', 'steps', null, right); step(g, t('race.track'), api.tracks(), v.track, (id) => room.say({ t: 'track', id })); if (v.cls !== undefined) step(g, t('room.cls'), CLASSES.map((_, i) => [i, K.clsName(i)]), v.cls, (cls) => room.say({ t: 'track', id: v.track, cls }));
    } else el('label', 'row', `${t('race.track')}: ${(api.tracks().find(([id]) => id === v.track) || [, ''])[1]}${v.cls !== undefined ? ` · ${K.clsName(v.cls)}` : ''}`, right);
    // the bar at the bottom: the one thing to do next
    const f = el('div', 'foot', null, c), others = on.filter((p) => p.id !== v.host), ready = others.filter((p) => p.ready).length;
    el('div', 'note', busy ? t(mission ? 'room.waitMission' : 'live.wait') : host ? (on.length < 2 ? t('live.alone') : !modes || room.local ? '' : t('room.readyN', { n: ready, m: others.length })) : t('live.hostStarts', { n: L.name(v.players.find((p) => p.id === v.host) || {}) }), f);
    if (busy) { /* wait */ } else if (host) { const go = btn(f, t(mission ? 'room.goMission' : 'race.start'), () => { go.disabled = true; room.say({ t: 'go' }); }, true); go.disabled = on.length < 2; if (others.length && ready === others.length) go.classList.add('go'); } else if (modes) { const b = btn(f, me.ready ? `✓ ${t('room.ready')}` : t('room.imReady'), () => room.say({ t: 'ready', on: !me.ready }), !me.ready); if (me.ready) b.classList.add('go'); }
    K.sheet.scrollTop = keep;
  }
  function emote(from, i) { if (!LIVE.emo[i]) return; waves.set(from, { i, at: performance.now() }); lobby(true); }

  // r: missionResult() with rows [{ me, name, groups }]; stats: the player's own account of all missions; best: a new best time
  function missionResult(r, stats, best) {
    const c = K.card(), h = el('h2', null, null, c); K.view('mission'); el('span', null, t(r.won ? 'mis.won' : 'mis.lost'), h); el('small', null, t('room.mission'), h); bookPill(h);
    const s = el('div', 'stars', null, c); for (let i = 0; i < 3; i++) { const q = el('b', null, '★', s); if (i >= r.stars) { q.remove(); el('span', null, '★', s); } }
    el('div', 'duel', r.won ? t('mis.left', { s: Math.round(r.left) }) + (best ? ` · ${t('mis.best')}` : '') : t('mis.some', { n: r.groups, m: r.total }), c); el('div', 'money', t('mis.earned', { v: K.euro(r.euro) }), c);
    const ol = el('ol', null, null, c); r.rows.forEach((q) => { const li = el('li', q.me ? 'me' : null, null, ol); el('span', null, '🛺', li); el('span', null, q.me ? G.name || t('race.you') : q.name, li); el('b', null, t('mis.groups', { n: q.groups }), li); });
    el('div', 'note', t('mis.stats', { g: stats.groups, w: stats.wins, r: stats.runs }), c); btn(el('div', 'btns', null, c), t(L.room && L.room.local ? 'room.once' : 'live.back'), () => { K.close(); L.back(); }, true);
  }
  return { friends, lobby, emote, missionResult };
}
