// The screens of the races and the garage (0.21.0), plain HTML over the canvas: the place / gap / time during a race, the result with "challenge a
// friend", the race menu (track, rivals, a pasted challenge) and the garage panel (main.js turns the camera round the tuk-tuk behind it).
import { t } from '../i18n.js';
import { STYLE, STYLE_KEYS, unlocked, UPGRADES, UP_MAX, CLASSES, NAME_MAX, cleanName, CAR_PRICE } from '../vehicle/style.js';

const CSS = `
.rh { position: fixed; inset: 0; pointer-events: none; z-index: 6; font-family: system-ui, sans-serif; color: #fff; display: none; } .rh.on { display: block; }
.rh-pos { position: absolute; left: calc(50% - 74px); top: 8px; transform: translateX(-100%); font: 900 40px/1 system-ui, sans-serif; color: #ffd166; text-shadow: 0 2px 6px #000, 0 0 2px #000; white-space: nowrap; } .rh-pos small { font-size: 20px; color: #fff; }
.rh-gap { position: absolute; left: calc(50% + 74px); top: 9px; font: 700 15px/1.25 system-ui, sans-serif; text-shadow: 0 1px 4px #000, 0 0 2px #000; white-space: pre; } .rh-gap.a { color: #ffb59f; } .rh-gap.b { color: #9be08a; }
.rs { position: fixed; inset: 0; z-index: 60; display: none; overflow-y: auto; background: rgba(10, 14, 20, .8); color: #fff; font-family: system-ui, sans-serif; touch-action: pan-y; } .rs.on { display: block; }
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
.gr { position: fixed; top: 0; right: 0; bottom: 0; width: min(50vw, 470px); z-index: 61; display: none; flex-direction: column; background: rgba(15, 30, 45, .93); color: #fff; font-family: system-ui, sans-serif; } .gr.on { display: flex; }
.gr header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 14px; font-weight: 800; font-size: 19px; } .gr header span:last-of-type { color: #9be08a; font-size: 17px; margin-left: auto; }
.gr .body { flex: 1; overflow-y: auto; padding: 0 14px 14px; touch-action: pan-y; overscroll-behavior: contain; } .gr h3 { margin: 12px 0 6px; font-size: 14px; color: #cfe3f5; font-weight: 600; }
.gr .sw { display: flex; flex-wrap: wrap; gap: 8px; } .gr .sw button { width: 44px; height: 44px; min-height: 0; padding: 0; border-radius: 50%; border: 3px solid rgba(255, 255, 255, .3); } .gr .sw button.on { border-color: #fff; box-shadow: 0 0 0 3px #ffd166; }
.gr .up { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; align-items: center; padding: 8px 0; border-top: 1px solid rgba(255, 255, 255, .12); } .gr .up b { font-size: 16px; } .gr .up i { font-style: normal; color: #ffd166; letter-spacing: 3px; } .gr .up small { color: #9fb3c8; font-size: 13px; } .gr .up button { grid-column: 2; grid-row: 1 / 3; min-width: 96px; }
.rs .code { font: 900 46px/1.1 ui-monospace, monospace; letter-spacing: 8px; color: #ffd166; user-select: text; } .rs .dot { display: inline-block; width: 14px; height: 14px; border-radius: 50%; margin-right: 8px; vertical-align: -1px; border: 1px solid rgba(255, 255, 255, .5); } .rs .join { display: flex; gap: 10px; align-items: stretch; } .rs .join input { width: 130px; text-transform: uppercase; letter-spacing: 4px; font-weight: 800; }
.rs .champ { display: grid; grid-template-columns: 34px 1fr auto auto; gap: 4px 12px; align-items: center; } .rs .champ > * { min-width: 0; } .rs .champ i { font-style: normal; font-size: 24px; } .rs .champ small { display: block; color: #9fb3c8; font-size: 13px; } .rs .champ b { font-variant-numeric: tabular-nums; color: #ffd166; text-align: right; } .rs .champ button { min-height: 42px; padding: 6px 14px; font-size: 15px; } .rs li button { min-height: 36px; padding: 4px 12px; font-size: 14px; margin-left: 10px; }
.rc-ban { display: none; pointer-events: auto; padding: 8px 14px; border-radius: 14px; background: rgba(10, 14, 20, .82); color: #fff; font: 700 15px/1.3 system-ui, sans-serif; align-items: center; gap: 12px; } .rc-ban.on { display: flex; } .rc-ban button { font: 800 15px system-ui, sans-serif; min-height: 42px; padding: 6px 16px; border: 0; border-radius: 10px; background: #ffd166; color: #222; cursor: pointer; }
@media (orientation: portrait) { .gr { left: 0; top: 44%; width: auto; } }
`;
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
export const fmtRace = (s) => { const d = Math.round(s * 10); return `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, '0')}.${d % 10}`; };
const MEDAL = { gold: '🥇', silver: '🥈', bronze: '🥉' };
const clsName = (i) => `${t('cls.' + CLASSES[i].id)} · ${CLASSES[i].nitro}`;
const euro = (v) => `${Math.round(v)} €`;

// api: { tracks() -> [[id, name]], track(), setTrack(id), difficulty(), setDifficulty(id), start(), challenge(text) -> ghost | null, startChallenge(ghost), pending() -> ghost | null,
//        again(), rematch(), share() -> Promise<'shared' | 'copied' | text>, home(), garage, onStyle(), onGarage(open) }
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
  const classRow = (c, redraw, tag = 'label') => {
    el(tag, 'row', t('cls.title'), c); seg(c, CLASSES.map((_, i) => [i, `${i > G.owned ? '🔒 ' : ''}${clsName(i)}`]), G.cls, (i) => { if (i <= G.owned) { G.cls = i; G.save(); api.onClass(); } redraw(); });
    const C = CLASSES[G.owned + 1]; if (!C) return;
    const b = btn(el('div', 'btns', null, c), t('cls.buy', { n: t('cls.' + C.id), v: C.nitro, p: euro(C.price) }), () => { if (G.buyClass()) { api.onClass(); redraw(); } }, true); b.disabled = C.price > G.wallet;
    if (b.disabled) el('div', 'note', t('cls.short', { v: euro(C.price - G.wallet) }), c);
  };

  // the vehicle: tuk-tuk, monster, sleigh; a locked one gets a button with its price
  const carRow = (c) => {
    const name = (i) => t('garage.car.' + STYLE.car[i][0]); el('h3', null, t('garage.car'), c);
    seg(c, STYLE.car.map((_, i) => [i, `${G.hasCar(i) ? '' : '🔒 '}${name(i)}`]), G.style.car, (i) => { if (G.hasCar(i)) { G.style = { ...G.style, car: i }; G.save(); api.onStyle(); } drawGarage(); });
    el('div', 'note', t(`garage.car.${STYLE.car[G.style.car][0]}.d`), c).style.margin = '6px 0 8px';
    CAR_PRICE.forEach((p, i) => { if (G.hasCar(i)) return; const b = btn(el('div', 'btns', null, c), t('garage.carBuy', { n: name(i), p: euro(p) }), () => { if (G.buyCar(i)) { api.onStyle(); drawGarage(); } }, true); b.disabled = p > G.wallet; });
  };

  const ui = {
    hud(on) { hud.classList.toggle('on', !!on); },
    update(race) {
      const g = race.gap, key = `${race.position}/${race.total}|${g ? g.name + Math.round(g.m / 5) + g.ahead : ''}`; if (key === posKey) return; posKey = key;
      pos.textContent = `${race.position}`; el('small', null, ` / ${race.total}`, pos);
      gap.className = `rh-gap ${g && g.ahead ? 'a' : 'b'}`; gap.textContent = g ? t(g.ahead ? 'race.ahead' : 'race.behind', { n: g.name, m: Math.round(g.m / 5) * 5 }) : '';
    },
    // r: Race.finish(); info: { title, tips, best (s | null), record }
    result(r, info) {
      view = 'result';
      const c = card(), h = el('h2', null, null, c); el('span', null, t('race.finish'), h); el('small', null, info.title, h);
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
      const c = card(), h = el('h2', null, null, c); view = 'live'; el('span', null, t('race.finish'), h); el('small', null, r.title, h);
      el('div', 'place', t(r.final ? 'race.place' : 'live.placeNow', { n: r.place, m: r.rows.length }) + (r.final && r.place === 1 ? ' 🏆' : ''), c);
      el('div', 'money', t('race.earned', { v: euro(r.prize + r.tips), p: euro(r.prize), t: euro(r.tips) }) + (r.record ? ' · ' + t('race.record') : ''), c);
      const ol = el('ol', null, null, c);
      r.rows.forEach((row, i) => { const li = el('li', row.me ? 'me' : null, null, ol); el('span', null, row.time == null ? '…' : String(i + 1), li); el('span', null, (row.me ? row.name || t('race.you') : row.name) + (row.missed ? ` · ${t('race.missed', { n: row.missed, s: row.missed * 10 })}` : ''), li); el('b', null, row.time != null ? fmtRace(row.time) : t(row.off ? 'live.gone' : r.final ? 'live.dnf' : 'live.driving'), li); });
      btn(el('div', 'btns', null, c), t('live.back'), () => { close(); api.live.back(); }, true);
    },
    // the room before a race; again: only redraw it when it is open
    lobby(again = false) {
      if (again && view !== 'lobby') return;
      const L = api.live, room = L.room, v = room && room.view, c = card(), h = el('h2', null, null, c); view = 'lobby'; el('span', null, t('live.room'), h); btn(h, '✕', () => { close(); L.leave(); });
      if (!v) { el('div', 'note', t('live.connecting'), c); return; }
      const me = v.players.find((p) => p.id === room.you) || {}, on = v.players.filter((p) => !p.off).length;
      const top = el('div', 'btns', null, c); el('div', 'code', room.code, top); const note = el('div', 'note', t(room.open ? 'live.codeNote' : 'live.reconnect'), c); btn(top, t('live.invite'), shareTo(c, note, L.share, 'live.copied'), on < 2);
      const ol = el('ol', null, null, c);
      for (const p of v.players) { const li = el('li', p === me ? 'me' : null, null, ol), dot = el('span', 'dot', null, li); dot.style.background = `#${STYLE.body[p.style.body][1].toString(16).padStart(6, '0')}`; el('span', null, L.name(p) + (p === me ? ` (${t('live.you')})` : '') + (p.id === v.host ? ` · ${t('live.host')}` : ''), li); el('b', null, p.off ? t('live.away') : v.state === 'race' && p.in && p.time == null ? t('live.driving') : p.time != null ? fmtRace(p.time) : '', li); }
      if (!G.name) { el('label', 'row', t('race.name'), c); const i = el('input', null, null, c); i.maxLength = NAME_MAX; i.placeholder = t('race.namePh'); i.autocomplete = 'off'; i.setAttribute('aria-label', t('race.name')); i.addEventListener('change', () => { G.name = cleanName(i.value); G.save(); api.onStyle(); }); }   // told on leaving the field: the room's answer redraws the card
      if (room.isHost) { el('label', 'row', t('race.track'), c); seg(c, api.tracks(), v.track, (id) => room.say({ t: 'track', id })); if (v.cls !== undefined) { el('label', 'row', t('cls.title'), c); seg(c, CLASSES.map((_, i) => [i, clsName(i)]), v.cls, (cls) => room.say({ t: 'track', id: v.track, cls })); } } else el('label', 'row', `${t('race.track')}: ${(api.tracks().find(([id]) => id === v.track) || [, ''])[1]}${v.cls !== undefined ? ` · ${clsName(v.cls)}` : ''}`, c);
      const b = el('div', 'btns', null, c);
      if (v.state === 'race') el('div', 'note', t('live.wait'), c);
      else if (room.isHost) { const go = btn(b, t('race.start'), () => { go.disabled = true; room.say({ t: 'go' }); }, true); go.disabled = on < 2; if (on < 2) el('div', 'note', t('live.alone'), c); }
      else el('div', 'note', t('live.hostStarts', { n: L.name(v.players.find((p) => p.id === v.host) || {}) }), c);
    },
    get lobbyOpen() { return view === 'lobby' && ui.sheetOpen; }, get resultOpen() { return view === 'live' && ui.sheetOpen; },
    // the championship: the player's times and medals on every track, the common table of everybody
    championship(cls = api.garage.cls) {
      const C = api.champ, S = C.standing(cls), c = card(), h = el('h2', null, null, c), title = Object.fromEntries(api.tracks()); view = 'champ'; el('span', null, t('champ.title'), h); btn(h, '✕', close);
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
    openMenu(why = null) {
      const c = card(), h = el('h2', null, null, c); view = 'menu'; el('span', null, t('race.title'), h); btn(h, '✕', close);
      const st = api.champ.standing(); btn(el('div', 'btns', null, c), `🏆 ${t('champ.title')} · ${st.total}`, () => ui.championship());
      if (api.live.on) {
        el('label', 'row', t('live.title'), c); const j = el('div', 'join', null, c); btn(j, t('live.create'), () => api.live.open(null), true);
        const i = el('input', null, null, j); i.placeholder = t('live.codePh'); i.autocomplete = 'off'; i.setAttribute('aria-label', t('live.codePh')); i.setAttribute('autocapitalize', 'characters'); const go = btn(j, t('live.join'), () => { const k = api.live.parse(i.value); if (k) api.live.open(k); }); go.disabled = true; i.addEventListener('input', () => { go.disabled = !api.live.parse(i.value); });
        el('label', 'row', t('live.solo'), c);
      }
      el('label', 'row', t('race.track'), c); seg(c, api.tracks(), api.track(), api.setTrack);
      classRow(c, () => ui.openMenu(why)); el('label', 'row', t('cls.help'), c); seg(c, [[true, t('cls.on')], [false, t('cls.off')]], api.help(), api.setHelp);
      el('label', 'row', t('race.rivals'), c); seg(c, ['easy', 'normal', 'hard'].map((k) => [k, t('race.' + k)]), api.difficulty(), api.setDifficulty);
      el('label', 'row', t('race.name'), c); nameField(c);
      const b = el('div', 'btns', null, c); btn(b, t('race.start'), () => { close(); api.start(); }, true);
      el('label', 'row', t('race.paste'), c); const i = el('input', null, null, c); i.placeholder = t('race.pastePh'); i.autocomplete = 'off'; i.setAttribute('aria-label', t('race.paste')); const out = el('div', 'btns', null, c);
      i.addEventListener('input', () => { out.textContent = ''; if (!i.value.trim()) return; const g = api.challenge(i.value); if (g) btn(out, t('race.accept', { n: g.name || '?', s: fmtRace(g.time) }), () => { close(); api.startChallenge(g); }, true); else el('div', 'note', t('race.badLink'), out); });
      el('div', 'note', t('race.how'), c); if (why) el('div', 'note', t('live.end.' + why), c.insertBefore(el('div'), h.nextSibling)).style.color = '#ff9f7a';
    },
    openGarage() { panel.classList.add('on'); drawGarage(); api.onGarage(true); },
    closeGarage() { panel.classList.remove('on'); api.onGarage(false); },
    get garageOpen() { return panel.classList.contains('on'); }, get sheetOpen() { return sheet.classList.contains('on'); },
    close() { close(); if (ui.garageOpen) ui.closeGarage(); },
    // the line on the title screen when the page was opened from a challenge link
    banner(parent, before) {
      const b = el('div', 'rc-ban'); parent.insertBefore(b, before); const txt = el('span', null, '', b), go = btn(b, '', () => { const k = api.live.code, g = api.pending(); if (k) { api.live.open(k); draw(); } else if (g) api.startChallenge(g); });
      const draw = () => { const g = api.pending(), k = api.live.code; b.classList.toggle('on', !!(g || k)); if (k) { txt.textContent = t('live.invited', { c: k }); go.textContent = t('live.join'); } else if (g) { txt.textContent = t('race.invite', { n: g.name || '?', tr: (api.tracks().find(([id]) => id === g.track) || [, ''])[1], s: fmtRace(g.time) }); go.textContent = t('race.take'); } };
      addEventListener('tuktuk-lang', draw); draw(); return draw;
    },
  };
  function drawGarage() {
    const keep = panel.querySelector('.body') ? panel.querySelector('.body').scrollTop : 0; panel.textContent = '';
    const h = el('header', null, null, panel); el('span', null, t('garage.title'), h); el('span', null, `${G.wallet} €`, h); btn(h, '✕', () => ui.closeGarage());
    const b = el('div', 'body', null, panel);
    carRow(b); classRow(b, drawGarage, 'h3'); el('h3', null, t('garage.name'), b); nameField(b);
    const car = STYLE.car[G.style.car][0], fixed = { sleigh: ['roof', 'topper', 'rims'], limo: ['body', 'roof', 'livery', 'topper', 'rims'] }[car] || [];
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
    el('h3', null, t('garage.earn'), b); b.scrollTop = keep;
  }
  addEventListener('tuktuk-lang', () => { posKey = ''; if (ui.garageOpen) drawGarage(); });
  return ui;
}
