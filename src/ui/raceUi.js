// The screens of the races and the garage (0.21.0), plain HTML over the canvas: the place / gap / time during a race, the result with "challenge a
// friend", the race menu (track, rivals, a pasted challenge) and the garage panel (main.js turns the camera round the tuk-tuk behind it).
import { t } from '../i18n.js';
import { createRoomUi, ROOM_CSS } from './roomUi.js';
import { bookPill } from './bookButton.js';
import { STYLE, STYLE_KEYS, unlocked, UPGRADES, UP_MAX, CLASSES, NAME_MAX, cleanName, CAR_PRICE } from '../vehicle/style.js';
import { fleetCar } from '../vehicle/fleet.js';

const CSS = `
.rh { position: fixed; inset: 0; pointer-events: none; z-index: 6; font-family: system-ui, sans-serif; color: #fff; display: none; } .rh.on { display: block; }
.rh-pos { position: absolute; left: calc(50% - 74px); top: 8px; transform: translateX(-100%); font: 900 40px/1 system-ui, sans-serif; color: #ffd166; text-shadow: 0 2px 6px #000, 0 0 2px #000; white-space: nowrap; } .rh-pos small { font-size: 20px; color: #fff; }
.rh-gap { position: absolute; left: calc(50% + 74px); top: 9px; font: 700 15px/1.25 system-ui, sans-serif; text-shadow: 0 1px 4px #000, 0 0 2px #000; white-space: pre; } .rh-gap.a { color: #ffb59f; } .rh-gap.b { color: #9be08a; }
.rs { position: fixed; inset: 0; z-index: 60; display: none; overflow-y: auto; padding: 0 env(safe-area-inset-right) 0 env(safe-area-inset-left); background: rgba(10, 14, 20, .8); color: #fff; font-family: system-ui, sans-serif; touch-action: pan-y; } .rs.on { display: block; }
.rs .card { margin: 8px auto; width: min(96vw, 720px); box-sizing: border-box; padding: 14px 18px 16px; border-radius: 14px; background: rgba(15, 30, 45, .97); }
.rs h2 { margin: 0 0 6px; font-size: 22px; display: flex; justify-content: space-between; align-items: center; gap: 10px; } .rs h2 small { color: #9fb3c8; font-weight: 400; font-size: 14px; }
.rs .place { font-size: 34px; font-weight: 900; color: #ffd166; line-height: 1.1; } .rs .duel { font-size: 17px; font-weight: 700; margin: 4px 0; } .rs .money { color: #9be08a; font-weight: 700; margin: 4px 0 8px; }
.rs ol { list-style: none; margin: 8px 0; padding: 0; } .rs li { display: grid; grid-template-columns: 28px 1fr auto; gap: 8px; padding: 7px 10px; border-radius: 9px; font-size: 16px; background: rgba(255, 255, 255, .05); margin-bottom: 4px; } .rs li.me { background: #ffd166; color: #222; font-weight: 700; } .rs li b { font-variant-numeric: tabular-nums; }
.rs .btns { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
.rs button, .gr button { font: 700 16px system-ui, sans-serif; min-height: 46px; padding: 8px 16px; border-radius: 12px; border: 2px solid #ffd166; background: rgba(16, 22, 28, .9); color: #ffd166; cursor: pointer; touch-action: manipulation; }
.rs button.main, .gr button.main { background: #ffd166; color: #222; } .rs button:disabled, .gr button:disabled { opacity: .4; cursor: default; }
.rs .note { color: #9fb3c8; font-size: 13px; line-height: 1.4; margin: 8px 0 0; }
.rs label.row { display: block; font-size: 14px; color: #cfe3f5; margin: 10px 0 4px; }
.rs .seg, .gr .seg { display: flex; flex-wrap: wrap; gap: 6px; } .rs .seg button, .gr .seg button { flex: 1 1 auto; border-color: rgba(255, 255, 255, .35); color: #fff; font-size: 15px; min-height: 42px; padding: 6px 12px; } .rs .seg button.on, .gr .seg button.on { background: #ffd166; border-color: #ffd166; color: #222; }
.rs input, .gr input { box-sizing: border-box; width: 100%; font: 16px system-ui, sans-serif; min-height: 44px; padding: 8px 12px; border-radius: 10px; border: 1px solid rgba(255, 255, 255, .35); background: rgba(255, 255, 255, .08); color: #fff; user-select: text; }
.gr { position: fixed; top: 0; right: 0; bottom: 0; box-sizing: border-box; padding-right: env(safe-area-inset-right); width: min(50vw + env(safe-area-inset-right) / 2, 470px); z-index: 61; display: none; flex-direction: column; background: rgba(15, 30, 45, .93); color: #fff; font-family: system-ui, sans-serif; } .gr.on { display: flex; }
.gr header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 14px; font-weight: 800; font-size: 19px; } .gr header span:last-of-type { color: #9be08a; font-size: 17px; margin-left: auto; }
.gr .body { flex: 1; overflow-y: auto; padding: 0 14px 14px; touch-action: pan-y; overscroll-behavior: contain; } .gr h3 { margin: 12px 0 6px; font-size: 14px; color: #cfe3f5; font-weight: 600; }
.gr .sw { display: flex; flex-wrap: wrap; gap: 8px; } .gr .sw button { width: 44px; height: 44px; min-height: 0; padding: 0; border-radius: 50%; border: 3px solid rgba(255, 255, 255, .3); } .gr .sw button.on { border-color: #fff; box-shadow: 0 0 0 3px #ffd166; }
.gr .up { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; align-items: center; padding: 8px 0; border-top: 1px solid rgba(255, 255, 255, .12); } .gr .up b { font-size: 16px; } .gr .up i { font-style: normal; color: #ffd166; letter-spacing: 3px; } .gr .up small { color: #9fb3c8; font-size: 13px; } .gr .up button { grid-column: 2; grid-row: 1 / 3; min-width: 96px; }
.rs .champ { display: grid; grid-template-columns: 34px 1fr auto auto; gap: 4px 12px; align-items: center; } .rs .champ > * { min-width: 0; } .rs .champ i { font-style: normal; font-size: 24px; } .rs .champ small { display: block; color: #9fb3c8; font-size: 13px; } .rs .champ b { font-variant-numeric: tabular-nums; color: #ffd166; text-align: right; } .rs .champ button { min-height: 42px; padding: 6px 14px; font-size: 15px; } .rs li button { min-height: 36px; padding: 4px 12px; font-size: 14px; margin-left: 10px; }
.rc-ban { display: none; pointer-events: auto; padding: 8px 14px; border-radius: 14px; background: rgba(10, 14, 20, .82); color: #fff; font: 700 15px/1.3 system-ui, sans-serif; align-items: center; gap: 12px; } .rc-ban.on { display: flex; } .rc-ban button { font: 800 15px system-ui, sans-serif; min-height: 42px; padding: 6px 16px; border: 0; border-radius: 10px; background: #ffd166; color: #222; cursor: pointer; }
.rs .tabs { display: flex; gap: 6px; flex: 1; min-width: 0; } .rs .tabs button { flex: 1; min-height: 44px; padding: 6px 8px; border: 0; border-bottom: 3px solid transparent; border-radius: 12px 12px 4px 4px; background: rgba(255, 255, 255, .05); color: #cfe3f5; font-size: 16px; } .rs .tabs button.on { background: rgba(255, 209, 102, .16); border-bottom-color: #ffd166; color: #ffd166; }
.rs h2 > button { flex: none; min-width: 46px; padding: 6px 12px; } .rs .two { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; } .rs details { margin-top: 10px; } .rs summary { cursor: pointer; color: #cfe3f5; font-weight: 600; font-size: 14px; padding: 8px 0; border-radius: 8px; }
.rs .card:has(.foot) { padding-bottom: 0; }
@media (orientation: portrait) { .rs .two { grid-template-columns: 1fr; } }
${ROOM_CSS}@media (orientation: portrait) { .gr { left: 0; top: 44%; width: auto; } }
`;
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
export const fmtRace = (s) => { const d = Math.round(s * 10); return `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, '0')}.${d % 10}`; };
const MEDAL = { gold: '🥇', silver: '🥈', bronze: '🥉' };
const clsName = (i) => `${t('cls.' + CLASSES[i].id)} · ${CLASSES[i].nitro}`;
const euro = (v) => `${Math.round(v)} €`;

// api: { tracks() -> [[id, name]], track(), setTrack(id), difficulty(), setDifficulty(id), start(), challenge(text) -> ghost | null, startChallenge(ghost), pending() -> ghost | null,
//        again(), rematch(), share() -> Promise<'shared' | 'copied' | text>, home(), garage, onStyle(), look(car | null): show a vehicle not bought yet, in grey, onGarage(open) }
export function createRaceUi(api) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const hud = el('div', 'rh', null, document.body), pos = el('div', 'rh-pos', '', hud), gap = el('div', 'rh-gap', '', hud);
  const sheet = el('div', 'rs', null, document.body), panel = el('div', 'gr', null, document.body), G = api.garage;
  let posKey = '', view = '';   // view: what the sheet shows: 'menu' | 'lobby' | 'result' | 'live'
  const card = () => { sheet.textContent = ''; sheet.classList.add('on'); sheet.scrollTop = 0; return el('div', 'card', null, sheet); };
  const btn = (parent, text, fn, main) => { const b = el('button', main ? 'main' : null, text, parent); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const seg = (parent, list, cur, fn) => { const s = el('div', 'seg', null, parent); for (const [id, name] of list) { const b = btn(s, name, () => { fn(id); for (const q of s.children) q.classList.toggle('on', q === b); }); b.classList.toggle('on', id === cur); } return s; };
  const nameField = (parent) => { const i = el('input', null, null, parent); i.maxLength = NAME_MAX; i.placeholder = t('race.namePh'); i.value = G.name; i.autocomplete = 'off'; i.setAttribute('aria-label', t('race.name')); i.addEventListener('input', () => { G.name = cleanName(i.value); G.save(); api.onStyle(); }); return i; };
  const close = () => { sheet.classList.remove('on'); view = ''; };
  const shareTo = (parent, note, share, done) => async () => {
    const out = await share(); if (out === 'shared') return; note.textContent = t(out === 'copied' ? done : 'race.copyByHand');
    if (out !== 'copied') { const i = el('input', null, null, parent); i.readOnly = true; i.value = out; i.focus(); i.select(); }
  };

  // the class of the tuk-tuk: the bought ones to choose from, a button for the next one
  let wish = false;   // a locked class was tapped in the race menu: its price is shown
  const classRow = (c, redraw, tag = 'label') => {
    el(tag, 'row', t('cls.title'), c); seg(c, CLASSES.map((_, i) => [i, `${i > G.owned ? '🔒 ' : ''}${clsName(i)}`]), G.cls, (i) => { wish = i > G.owned; if (!wish) { G.cls = i; G.save(); api.onClass(); } redraw(); });
    const C = CLASSES[G.owned + 1]; if (!C || (tag === 'label' && !wish)) return;
    const b = btn(el('div', 'btns', null, c), t('cls.buy', { n: t('cls.' + C.id), v: C.nitro, p: euro(C.price) }), () => { if (G.buyClass()) { api.onClass(); redraw(); } }, true); b.disabled = C.price > G.wallet;
    if (b.disabled) el('div', 'note', t('cls.short', { v: euro(C.price - G.wallet) }), c);
  };

  // the vehicle: tuk-tuk, monster, sleigh; a locked one gets a button with its price
  let seen = null;   // a vehicle looked at before it is bought
  const carRow = (c) => {
    const name = (i) => { const f = fleetCar(STYLE.car[i][0]); return f ? f.brand : t('garage.car.' + STYLE.car[i][0]); }; el('h3', null, t('garage.car'), c);
    seg(c, STYLE.car.map((_, i) => [i, `${G.hasCar(i) ? '' : '🔒 '}${name(i)}`]), seen ?? G.style.car, (i) => { if (G.hasCar(i)) { seen = null; G.style = { ...G.style, car: i }; G.save(); api.onStyle(); } else { seen = i; api.look(i); } drawGarage(); });
    const about = () => { const id = STYLE.car[seen ?? G.style.car][0]; el('div', 'note', t(`garage.car.${fleetCar(id) ? 'fleet' : id}.d`), c).style.margin = '6px 0 8px'; }; if (seen == null) {
      about(); if (!fleetCar(STYLE.car[G.style.car][0])) return;   // the vehicle of a real driver: a link that opens the game on it, for him to send round
      const box = el('div', null, null, c), row = el('div', 'btns', null, box), note = el('div', 'note', '', box); btn(row, t('garage.give'), shareTo(box, note, api.giveCar, 'race.copied')); return;
    }
    const p = CAR_PRICE[seen], b = btn(el('div', 'btns', null, c), t('garage.carBuy', { n: name(seen), p: euro(p) }), () => { if (G.buyCar(seen)) { seen = null; api.onStyle(); drawGarage(); } }, true); b.disabled = p > G.wallet; b.parentNode.style.marginTop = '8px';
    el('div', 'note', p > G.wallet ? t('garage.carShort', { v: euro(p - G.wallet) }) : t('garage.carLook'), c).style.margin = '6px 0 8px';
    about();
  };

  const head = (c, cur) => {
    const h = el('h2', null, null, c), tabs = el('div', 'tabs', null, h);
    for (const [id, icon, fn] of [['solo', '🏁', () => ui.solo()], ['friends', '👥', () => room.friends()], ['champ', '🏆', () => ui.championship()]]) { const b = btn(tabs, `${icon} ${t('race.tab.' + id)}`, fn); b.classList.toggle('on', id === cur); b.setAttribute('aria-current', id === cur ? 'page' : 'false'); }
    btn(h, '✕', close).setAttribute('aria-label', t('race.close'));
  };
  const room = createRoomUi(api, { el, card, btn, close, head, shareTo, nameField, euro, clsName, fmt: fmtRace, sheet, view: (v) => (v === undefined ? (sheet.classList.contains('on') ? view : '') : (view = v)) });
  const ui = {
    hud(on) { hud.classList.toggle('on', !!on); },
    update(race) {
      const g = race.gap, key = `${race.position}/${race.total}|${g ? g.name + Math.round(g.m / 5) + g.ahead : ''}`; if (key === posKey) return; posKey = key;
      pos.textContent = `${race.position}`; el('small', null, ` / ${race.total}`, pos);
      gap.className = `rh-gap ${g && g.ahead ? 'a' : 'b'}`; gap.textContent = g ? t(g.ahead ? 'race.ahead' : 'race.behind', { n: g.name, m: Math.round(g.m / 5) * 5 }) : '';
    },
    // r: Race.finish(), info: { title, tips, best (s | null), record }
    result(r, info) {
      view = 'result';
      const c = card(), h = el('h2', null, null, c); el('span', null, t('race.finish'), h); el('small', null, info.title, h); bookPill(h);
      el('div', 'place', t('race.place', { n: r.place, m: r.rows.length }) + (r.place === 1 ? ' 🏆' : ''), c);
      if (r.friend) el('div', 'duel', t(r.friend.won ? 'race.won' : 'race.lost', { n: r.friend.name, s: Math.abs(r.friend.time - r.time).toFixed(1) }), c);
      el('div', 'money', t('race.earned', { v: euro(r.prize + info.tips), p: euro(r.prize), t: euro(info.tips) }) + (info.record ? ' · ' + t('race.record') : ''), c);
      if (r.medal) el('div', 'duel', `${MEDAL[r.medal.id]} ${t('champ.' + r.medal.id)} · +${euro(r.medal.eur)}`, c);
      const ol = el('ol', null, null, c);
      r.rows.forEach((row, i) => { const li = el('li', row.me ? 'me' : null, null, ol); el('span', null, String(i + 1), li); el('span', null, (row.me ? row.name || t('race.you') : row.name) + (row.missed ? ` · ${t('race.missed', { n: row.missed, s: row.missed * 10 })}` : ''), li); el('b', null, fmtRace(row.time), li); });
      const b = el('div', 'btns', null, c), note = el('div', 'note', t('race.shareNote'), c);
      btn(b, t('race.share'), shareTo(c, note, api.share, 'race.copied'), true);
      btn(b, t('race.again'), () => { close(); api.again(); }); btn(b, t('race.rematch'), () => { close(); api.rematch(); });
      btn(b, t('garage.title'), () => { close(); api.home(); ui.openGarage(); }); btn(b, t('race.menu'), () => { close(); api.home(); });
    },
    // the table of a live race: rows [{ me, name, time | null, missed, off }]; final: everybody is in
    liveResult(r) {
      const c = card(), h = el('h2', null, null, c); view = 'live'; el('span', null, t('race.finish'), h); el('small', null, r.title, h); bookPill(h);
      el('div', 'place', t(r.final ? 'race.place' : 'live.placeNow', { n: r.place, m: r.rows.length }) + (r.final && r.place === 1 ? ' 🏆' : ''), c);
      el('div', 'money', t('race.earned', { v: euro(r.prize + r.tips), p: euro(r.prize), t: euro(r.tips) }) + (r.record ? ' · ' + t('race.record') : ''), c);
      const ol = el('ol', null, null, c);
      r.rows.forEach((row, i) => { const li = el('li', row.me ? 'me' : null, null, ol); el('span', null, row.time == null ? '…' : String(i + 1), li); el('span', null, (row.me ? row.name || t('race.you') : row.name) + (row.missed ? ` · ${t('race.missed', { n: row.missed, s: row.missed * 10 })}` : ''), li); el('b', null, row.time != null ? fmtRace(row.time) : t(row.off ? 'live.gone' : r.final ? 'live.dnf' : 'live.driving'), li); });
      btn(el('div', 'btns', null, c), t('live.back'), () => { close(); api.live.back(); }, true);
    },
    get lobbyOpen() { return view === 'lobby' && ui.sheetOpen; }, get resultOpen() { return view === 'live' && ui.sheetOpen; },
    // the championship: the player's times and medals on every track, the common table of everybody
    championship(cls = api.garage.cls) {
      const C = api.champ, S = C.standing(cls), c = card(), title = Object.fromEntries(api.tracks()); view = 'champ'; head(c, 'champ');
      el('div', 'place', t('champ.total', { n: S.total }), c); el('div', 'money', `🥇 ${S.medals.gold}  🥈 ${S.medals.silver}  🥉 ${S.medals.bronze}`, c);
      seg(c, CLASSES.map((_, i) => [i, clsName(i)]), cls, (i) => ui.championship(i));
      const g = el('div', 'champ', null, c);
      for (const r of S.rows) {
        el('i', null, r.medal ? MEDAL[r.medal] : '▫️', g); const m = el('div', null, title[r.id], g);
        el('small', null, [r.time ? fmtRace(r.time) : t('champ.none'), r.next ? `${MEDAL[r.next.medal]} ${t('champ.under', { s: fmtRace(r.next.time) })}` : ''].filter(Boolean).join(' · '), m);
        el('b', null, String(r.points), g); const go = btn(g, cls > G.owned ? '🔒' : t('champ.go'), () => { G.cls = cls; G.save(); close(); C.race(r.id); }); go.disabled = cls > G.owned;
      }
      el('div', 'note', t('champ.how'), c);
      if (!C.server) return;
      el('label', 'row', t('champ.everybody'), c); const box = el('div', null, null, c), note = el('div', 'note', '', c), foot = el('div', 'btns', null, c); let which = 'all', data = null;
      const draw = () => {
        box.textContent = ''; if (!data) { el('div', 'note', t('live.connecting'), box); return; }
        seg(box, [['all', t('champ.all')], ...api.tracks()], which, (id) => { which = id; draw(); });
        const rows = which === 'all' ? data.all : data.tracks[which] || [], ol = el('ol', null, null, box); if (!rows.length) el('div', 'note', t('champ.empty'), box);
        rows.forEach((r, i) => { const me = r.id === C.id, li = el('li', me ? 'me' : null, null, ol); el('span', null, String(i + 1), li); el('span', null, r.name, li); const b = el('b', null, which === 'all' ? String(r.total) : fmtRace(r.time), li); if (which !== 'all' && !me) btn(b, t('champ.chase'), async () => { const q = await C.ghost(which, cls, r.id).catch(() => null); if (q) { close(); api.startChallenge(q); } }); });
      };
      const load = () => C.table(cls).then((d) => { data = d; draw(); }).catch(() => { box.textContent = ''; el('div', 'note', t('live.end.net'), box); });
      if (C.on) btn(foot, t('champ.leave'), async () => { await C.forget().catch(() => null); ui.championship(cls); });
      else { note.textContent = t('champ.joinNote'); if (!G.name) nameField(note); btn(foot, t('champ.join'), async () => { if (!G.name) { note.firstChild.textContent = t('champ.needName'); return; } const r = await C.join(); if (r.ok) ui.championship(cls); else note.textContent = t('champ.refused'); }, true); }
      draw(); load();
    },
    // three pages under one head: alone against the game, with friends, the championship
    openMenu(why = null) { if (why) { room.friends(why); return; } ui.solo(); },
    solo() {
      const c = card(); view = 'menu'; head(c, 'solo');
      el('label', 'row', t('race.track'), c); seg(c, api.tracks(), api.track(), api.setTrack);
      classRow(c, ui.solo); el('label', 'row', t('race.rivals'), c); seg(c, ['easy', 'normal', 'hard'].map((k) => [k, t('race.' + k)]), api.difficulty(), api.setDifficulty);
      const d = el('details', null, null, c); el('summary', null, t('race.more'), d); const two = el('div', 'two', null, d), a = el('div', null, null, two), b = el('div', null, null, two);
      el('label', 'row', t('race.name'), a); nameField(a); el('label', 'row', t('cls.help'), b); seg(b, [[true, t('cls.on')], [false, t('cls.off')]], api.help(), api.setHelp);
      el('label', 'row', t('race.paste'), d); const i = el('input', null, null, d); i.placeholder = t('race.pastePh'); i.autocomplete = 'off'; i.setAttribute('aria-label', t('race.paste')); const out = el('div', 'btns', null, d);
      i.addEventListener('input', () => { out.textContent = ''; if (!i.value.trim()) return; const g = api.challenge(i.value); if (g) btn(out, t('race.accept', { n: g.name || '?', s: fmtRace(g.time) }), () => { close(); api.startChallenge(g); }, true); else el('div', 'note', t('race.badLink'), out); });
      const f = el('div', 'foot', null, c); el('div', 'note', t('race.how'), f); btn(f, t('race.start'), () => { close(); api.start(); }, true);
    },
    openFriends: (why) => room.friends(why), lobby: (again) => room.lobby(again), emote: (from, i) => room.emote(from, i), missionResult: (r, stats, best) => room.missionResult(r, stats, best),
    openGarage() { panel.classList.add('on'); drawGarage(); api.onGarage(true); },
    closeGarage() { panel.classList.remove('on'); if (seen != null) { seen = null; api.look(null); } api.onGarage(false); },
    get garageOpen() { return panel.classList.contains('on'); }, get sheetOpen() { return sheet.classList.contains('on'); },
    close() { close(); if (ui.garageOpen) ui.closeGarage(); },
    // the line on the title screen when the page was opened from a challenge link
    banner(parent, before) {
      const b = el('div', 'rc-ban'); parent.insertBefore(b, before); const txt = el('span', null, '', b), go = btn(b, '', () => { const k = api.live.code, g = api.pending(); if (api.live.town) { api.live.openTown(api.live.town); draw(); } else if (k) { api.live.open(k); draw(); } else if (g) api.startChallenge(g); });
      const draw = () => { const g = api.pending(), k = api.live.code, w = api.live.town; b.classList.toggle('on', !!(g || k || w)); if (w) { txt.textContent = t('town.invited'); go.textContent = t('live.join'); } else if (k) { txt.textContent = t('live.invited', { c: k }); go.textContent = t('live.join'); } else if (g) { txt.textContent = t('race.invite', { n: g.name || '?', tr: (api.tracks().find(([id]) => id === g.track) || [, ''])[1], s: fmtRace(g.time) }); go.textContent = t('race.take'); } };
      addEventListener('tuktuk-lang', draw); draw(); return draw;
    },
  };
  function drawGarage() {
    const keep = panel.querySelector('.body') ? panel.querySelector('.body').scrollTop : 0; panel.textContent = '';
    const h = el('header', null, null, panel); el('span', null, t('garage.title'), h); el('span', null, `💰 ${G.wallet} €`, h); btn(h, '✕', () => ui.closeGarage());
    const b = el('div', 'body', null, panel);
    el('div', 'note', t('garage.earn'), b).style.margin = '2px 0 4px'; carRow(b); if (seen != null) { b.scrollTop = keep; return; }   // paint and parts come after the purchase
    classRow(b, drawGarage, 'h3'); el('h3', null, t('garage.name'), b); nameField(b);
    const car = STYLE.car[G.style.car][0], fixed = car === 'sleigh' ? ['roof', 'topper', 'rims'] : car === 'limo' || fleetCar(car) ? ['body', 'roof', 'livery', 'topper', 'rims'] : [];
    for (const k of STYLE_KEYS) {
      if (k === 'car' || fixed.includes(k)) continue;   // the sleigh has none of these, the tour tuk-tuk wears its own paint
      el('h3', null, t('garage.' + k), b); const colours = STYLE[k].every((o) => o.length > 1 || o[0] === 'none');
      const box = el('div', colours ? 'sw' : 'seg', null, b);
      STYLE[k].forEach((o, i) => {
        const nm = t(`garage.${k}.${o[0]}`), q = btn(box, colours ? (o.length > 1 ? '' : '✕') : nm, () => { G.style = { ...G.style, [k]: i }; G.save(); api.onStyle(); for (const w of box.children) w.classList.toggle('on', w === q); });
        if (!unlocked(k, o[0])) { q.disabled = true; q.textContent = '🔒'; el('div', 'note', t('garage.goldNote'), b); }
        if (colours) { q.title = nm; q.setAttribute('aria-label', nm); if (o.length > 1) q.style.background = `#${o[1].toString(16).padStart(6, '0')}`; } q.classList.toggle('on', G.style[k] === i);
      });
    }
    el('h3', null, t('garage.tuning'), b);
    for (const k of UPGRADES) {
      const u = el('div', 'up', null, b), lv = G.ups[k], p = G.price(k), top = el('div', null, null, u); el('b', null, t('garage.up.' + k) + ' ', top); el('i', null, '●'.repeat(lv) + '○'.repeat(UP_MAX - lv), top);
      const q = btn(u, p == null ? t('garage.max') : euro(p), () => { if (G.buy(k)) { api.onStyle(); drawGarage(); } }, true); q.disabled = p == null || p > G.wallet;
      el('small', null, t(`garage.up.${k}.d`), u);
    }
    b.scrollTop = keep;
  }
  addEventListener('tuktuk-lang', () => { posKey = ''; if (ui.garageOpen) drawGarage(); });
  return ui;
}
