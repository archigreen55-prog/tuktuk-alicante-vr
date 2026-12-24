// Crazy Tuk interface (docs/plan-arcade.md): the clock, the tips (banked + at stake), the speed on a PC (the phone has
// its own), the landmark card on the way to a gate, the gate result flash, the countdown and the summary with the
// record and the "book the real tour" button. Plain HTML over the canvas, phone and PC alike; updated ~10 times a
// second from main.js, nothing runs while the mode is off.
import { euroWhole as euro, clock as fmtClock } from './dashboard.js';
import { t } from '../i18n.js';
import { bookButton, bookLine } from './bookButton.js';
import { inColumn } from './topColumn.js';

const CSS = `
.ah { position: fixed; inset: 0; pointer-events: none; z-index: 6; font-family: system-ui, sans-serif; color: #fff; display: none; }
.ah.on { display: block; }
/* everything in the middle is one column: the clock, the money, the way to the gate and ONE line of news under them (the slot), so nothing lies on anything */
.ah-top { position: absolute; left: 50%; top: 8px; transform: translateX(-50%); width: 43vw; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
html.ui-phone .ah-top { width: min(43vw, 100vw - 460px); }   /* a small phone: "get out" stands beside it */
.ah-top > * { max-width: 100%; box-sizing: border-box; }
.ah-clock { font: 700 34px/1 system-ui, sans-serif; font-variant-numeric: tabular-nums; text-shadow: 0 1px 4px #000, 0 0 2px #000; padding: 4px 14px; border-radius: 12px; background: rgba(10, 14, 20, .55); }
.ah-clock.low { color: #ff7a5c; animation: ah-blink .5s steps(2) infinite; }
@keyframes ah-blink { to { opacity: .45; } }
.ah-tips { font: 700 17px/1.2 system-ui, sans-serif; white-space: nowrap; padding: 2px 10px; border-radius: 9px; background: rgba(10, 14, 20, .5); }
.ah-tips .st { color: #ffd166; font-size: 15px; }
.ah-tips .cb { color: #ff9f43; font-size: 14px; margin-left: 8px; }
.ah-tips .fx { margin-left: 8px; }
.ah-speed { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); text-align: center; text-shadow: 0 1px 4px #000; line-height: 1; }
.ah-speed b { display: block; font-size: 44px; font-variant-numeric: tabular-nums; } .ah-speed span { font-size: 13px; opacity: .85; }
.ah-gate { display: flex; justify-content: center; font: 600 14px/1.35 system-ui, sans-serif; color: #e4effa; white-space: nowrap; padding: 2px 10px; border-radius: 9px; background: rgba(10, 14, 20, .5); }
.ah-gate:empty, .ah-tips:empty { display: none; }
.ah-gate .n { overflow: hidden; text-overflow: ellipsis; } .ah-gate .d { flex: none; margin-left: 7px; color: #ffd166; font-variant-numeric: tabular-nums; }
/* the slot: the result of a gate comes before a skill bonus, a bonus before the card of a landmark; a message of the phone interface hides them all */
.ah-slot { display: grid; justify-items: center; margin-top: var(--lines, 0px); } .ah-slot > * { grid-area: 1 / 1; max-width: 43vw; box-sizing: border-box; }
.ah-slot.f .ah-pop, .ah-slot.f .ah-card, .ah-slot.p .ah-card, html.ph-msg .ah-slot { visibility: hidden; }
.ah-card { padding: 5px 12px 6px; border-radius: 10px; background: rgba(10, 14, 20, .66); opacity: 0; transition: opacity .7s ease-out; }
.ah-card.show { opacity: 1; transition: opacity .25s ease-in; }
.ah-card .t { font: 700 14px/1.2 system-ui, sans-serif; color: #ffd166; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .ah-card .f { font: 12px/1.25 system-ui, sans-serif; margin-top: 1px; color: #e8f1fa; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ah-bonus { position: absolute; left: calc(50% + 74px); top: 12px; font: 800 22px/1 system-ui, sans-serif; color: #6fe06f; text-shadow: 0 1px 4px #000; opacity: 0; transform: translateY(6px); }
.ah-pop { font: 800 17px/1.15 system-ui, sans-serif; color: #ffd166; text-shadow: 0 1px 4px #000, 0 0 2px #000; padding: 3px 10px; opacity: 0; }
.ah-pop.show { animation: ah-pop 1.3s ease-out forwards; }
@keyframes ah-pop { 0% { opacity: 0; transform: translateY(8px) scale(.8); } 12% { opacity: 1; transform: none; } 70% { opacity: 1; } 100% { opacity: 0; transform: translateY(-8px); } }
.ah-bonus.bad { color: #ff7a5c; }
.ah-bonus.show { animation: ah-bonus 1.6s ease-out forwards; }
@keyframes ah-bonus { 0% { opacity: 0; transform: translateY(8px) scale(.7); } 12% { opacity: 1; transform: none; } 70% { opacity: 1; } 100% { opacity: 0; transform: translateY(-6px); } }
.ah-off { position: absolute; inset: 0; box-shadow: inset 0 0 70px 26px rgba(255, 40, 20, .8); opacity: 0; transition: opacity .12s; pointer-events: none; }
.ah-off.on { opacity: 1; animation: ah-offp .5s ease-in-out infinite alternate; }
@keyframes ah-offp { to { box-shadow: inset 0 0 90px 36px rgba(255, 40, 20, .95); } }
.ah-offtxt { position: absolute; left: 50%; bottom: 22%; transform: translateX(-50%); font: 900 26px/1 system-ui, sans-serif; color: #fff; text-shadow: 0 2px 6px #b00, 0 0 3px #000; opacity: 0; transition: opacity .12s; white-space: nowrap; }
.ah-offtxt.on { opacity: 1; }
.ah-white { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }
.ah-white.go { animation: ah-white .3s ease-out; }
@keyframes ah-white { 0% { opacity: .45; } 100% { opacity: 0; } }
.ah-flash { font: 900 min(34px, 9.5vh)/1.1 system-ui, sans-serif; text-shadow: 0 2px 6px #000, 0 0 3px #000; opacity: 0; transform: scale(.7); transition: opacity .15s, transform .15s; }
.ah-flash.show { opacity: 1; transform: none; } .ah-slot:not(.f) .ah-flash { visibility: hidden; }
.ah-flash small { display: block; font-size: .55em; font-weight: 700; }
.ah-count { position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%); font: 900 120px/1 system-ui, sans-serif; text-shadow: 0 3px 10px #000; color: #ffd166; display: none; }
.ah-sum { position: fixed; inset: 0; z-index: 60; display: none; overflow-y: auto; padding: 0 env(safe-area-inset-right) 0 env(safe-area-inset-left); background: rgba(10, 14, 20, .86); color: #fff; font-family: system-ui, sans-serif; pointer-events: auto; touch-action: pan-y; }
.ah-sum .card { margin: 8px auto 0; width: min(96vw, 820px); max-width: 100%; box-sizing: border-box; padding: 14px 18px 0; border-radius: 14px; background: rgba(15, 30, 45, .97); }
.ah-sum h2 { margin: 0 0 4px; font-size: 22px; } .ah-sum h2 small { color: #9fb3c8; font-weight: 400; font-size: 14px; margin-left: 8px; }
.ah-sum .big { font-size: 40px; font-weight: 900; color: #ffd166; line-height: 1.1; } .ah-sum .stars { font-size: 26px; color: #ffd166; letter-spacing: 2px; }
.ah-sum .rec { color: #6fe06f; font-weight: 700; margin: 2px 0 6px; } .ah-sum .prev { color: #9fb3c8; font-size: 13px; }
.ah-sum table { border-collapse: collapse; font-size: 14px; margin: 6px 0; } .ah-sum td { padding: 2px 14px 2px 0; } .ah-sum td:first-child { color: #9fb3c8; }
.ah-sum .gates { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 6px 14px; margin: 8px 0; }
.ah-sum .g { padding: 6px 10px; border-radius: 10px; background: rgba(255, 255, 255, .06); font-size: 13px; } .ah-sum .g b { display: block; font-size: 14px; color: #ffd166; } .ah-sum .g i { color: #9fb3c8; font-style: normal; }
.ah-sum .g.exact { border-left: 4px solid #6fe06f; } .ah-sum .g.good { border-left: 4px solid #ffd166; } .ah-sum .g.ok { border-left: 4px solid #9fb3c8; } .ah-sum .g.skipped { border-left: 4px solid #6c7a89; opacity: .75; } .ah-sum .g.missed { border-left: 4px solid #ff7a5c; opacity: .75; }
.ah-sum .bar { position: sticky; bottom: 0; margin: 10px -18px 0; padding: 9px 18px 12px; background: #0f1e2d; border-top: 1px solid rgba(255, 255, 255, .1); border-radius: 0 0 14px 14px; } .ah-sum .btns { display: flex; flex-wrap: wrap; gap: 10px; } .ah-sum .bk-who { margin-bottom: 8px; }
.ah-sum button, .ah-sum a.b { font: 700 16px system-ui, sans-serif; min-height: 48px; padding: 10px 20px; border-radius: 12px; border: 2px solid #ffd166; background: rgba(16, 22, 28, .9); color: #ffd166; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; touch-action: manipulation; }
.ah-sum button.main { background: #ffd166; color: #222; }
.ah-sum .note { color: #9fb3c8; font-size: 13px; margin: 2px 0 6px; }
`;
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
const KIND = (k) => t('kind.' + k);   // exact / good / ok / missed

// onAgain(), onTour(), showSpeed: PC (the phone shows its own)
export function createArcadeHud({ onAgain, onTour, showSpeed }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const root = el('div', 'ah', null, document.body);
  const top = el('div', 'ah-top', null, root), clockEl = el('div', 'ah-clock', '0:00', top);
  const tips = el('div', 'ah-tips', null, top); const pocket = el('span', 'pk', '0 €', tips); const stake = el('span', 'st', '', tips); const combo = el('span', 'cb', '', tips), fx = el('span', 'fx', '', tips);
  const bonus = el('div', 'ah-bonus', '', root);
  const gate = el('div', 'ah-gate', '', top), slot = el('div', 'ah-slot', null, top);
  for (const e of [clockEl, tips, gate]) inColumn(e, 0, () => root.classList.contains('on') && e.offsetHeight > 0, { own: true });
  const speed = showSpeed ? el('div', 'ah-speed', null, root) : null; const speedNum = speed ? el('b', null, '0', speed) : null; const kmh = speed ? el('span', null, t('hud.kmh'), speed) : null;
  const card = el('div', 'ah-card', null, slot), pop = el('div', 'ah-pop', '', slot); const cardT = el('div', 't', '', card), cardF = el('div', 'f', '', card);
  const off = el('div', 'ah-off', null, root), offTxt = el('div', 'ah-offtxt', t('hud.offRoad'), root);
  addEventListener('tuktuk-lang', () => { if (kmh) kmh.textContent = t('hud.kmh'); offTxt.textContent = t('hud.offRoad'); });
  const white = el('div', 'ah-white', null, root);
  const flash = el('div', 'ah-flash', null, slot);
  const count = el('div', 'ah-count', '3', root);
  const sum = el('div', 'ah-sum', null, document.body);
  let flashTimer = 0, popTimer = 0, cardId = null, last = {};
  const set = (node, text) => { if (last[node.className] !== text) { node.textContent = text; last[node.className] = text; } };

  const showFlash = (ms) => { flash.classList.add('show'); slot.classList.add('f'); clearTimeout(flashTimer); flashTimer = setTimeout(() => { flash.classList.remove('show'); flashTimer = setTimeout(() => slot.classList.remove('f'), 180); }, ms); };

  return {
    show(on) { root.classList.toggle('on', !!on); if (!on) { sum.style.display = 'none'; card.classList.remove('show'); cardId = null; off.classList.remove('on'); offTxt.classList.remove('on'); } },
    setCountdown(n) { count.style.display = n == null ? 'none' : 'block'; if (n != null) count.textContent = n > 0 ? String(n) : t('hud.go'); },
    // s: { timeLeft, pocket, stake, combo, kmh, gateIndex, gateCount, gateTitle, off (outside the road of a stay-on-road level), card: { id, title, text } | null }
    update(s) {
      const tl = Math.max(0, s.timeLeft);
      set(clockEl, s.clock != null ? s.clock : isFinite(tl) ? `${Math.floor(tl / 60)}:${String(Math.floor(tl % 60)).padStart(2, '0')}` : '--:--');
      clockEl.classList.toggle('low', tl < 10 && isFinite(tl));
      if (off.classList.contains('on') !== !!s.off) { off.classList.toggle('on', !!s.off); offTxt.classList.toggle('on', !!s.off); }
      set(pocket, euro(s.pocket)); set(stake, s.stake > 0.5 ? t('hud.atStake', { v: euro(s.stake) }) : ''); set(combo, s.combo > 1 ? `×${s.combo}` : ''); set(fx, s.effects || '');
      const far = s.gateTitle && s.gateDist != null ? (s.gateDist < 1000 ? Math.round(s.gateDist / 10) * 10 + ' ' + t('hud.m') : (s.gateDist / 1000).toFixed(1) + ' ' + t('hud.km')) : '', line = s.gateTitle ? `${s.gateIndex + 1}/${s.gateCount} · ${s.gateTitle}` : '';
      if (last.gate !== line + far) { last.gate = line + far; gate.textContent = ''; if (line) { el('span', 'n', line, gate); if (far) el('span', 'd', far, gate); } }   // a long name is cut, the distance never
      if (speedNum) set(speedNum, String(Math.round(Math.abs(s.kmh))));
      const c = s.card;
      // the card appears when a gate is passed, stays a few seconds (arcade.js), then fades out smoothly (CSS); the text stays while it fades
      if ((c ? c.id : null) !== cardId) { cardId = c ? c.id : null; if (c) { cardT.textContent = c.title; cardF.textContent = c.text || ''; card.classList.add('show'); } else card.classList.remove('show'); }
    },
    // a small floating line for the skill bonuses (near miss, drift): text, colour
    pop(text, color = '#ffd166') { pop.textContent = text; pop.style.color = color; pop.classList.remove('show'); void pop.offsetWidth; pop.classList.add('show'); slot.classList.add('p'); clearTimeout(popTimer); popTimer = setTimeout(() => slot.classList.remove('p'), 1300); },
    // a short white flash of the whole screen (a gate passed)
    flashScreen() { white.classList.remove('go'); void white.offsetWidth; white.classList.add('go'); },
    // seconds won / lost flash next to the clock
    bonusTime(sec) {
      if (!sec) return;
      bonus.textContent = `${sec > 0 ? '+' : '−'}${Math.round(Math.abs(sec))} ${t('hud.s')}`; bonus.classList.toggle('bad', sec < 0);
      bonus.classList.remove('show'); void bonus.offsetWidth; bonus.classList.add('show');
    },
    flashGate(ev) {
      const k = ev.kind;
      flash.innerHTML = '';
      el('div', null, ev.finish ? t('hud.finish') : ev.bonus && k !== 'skipped' ? t('hud.bonusTaken') : KIND(k), flash).style.color = k === 'exact' ? '#6fe06f' : k === 'good' ? '#ffd166' : k === 'ok' ? '#cfe3f5' : k === 'skipped' ? '#9fb3c8' : '#ff7a5c';
      if (k === 'skipped') el('small', null, t('hud.bonusSkipped'), flash);
      else if (k !== 'missed') el('small', null, `+${euro(ev.tips)}${ev.time ? ` · +${Math.round(ev.time)} ${t('hud.s')}` : ''}`, flash);
      else el('small', null, t('hud.gateMissed'), flash);
      showFlash(1300);
    },
    flashText(text, color = '#ff7a5c') { flash.innerHTML = ''; el('div', null, text, flash).style.color = color; showFlash(1200); },
    // r: Arcade result; gates: [{ title, text, kind }]; best: { tips, stars, time } | null; isRecord
    summary(r, { gates, best, isRecord, tourTitle }) {
      sum.innerHTML = '';
      const c = el('div', 'card', null, sum);
      const h = el('h2', null, r.state === 'timeout' ? t('sum.timeout') : t('sum.finish'), c); el('small', null, `${t('ph.crazy')} · ${tourTitle}`, h);
      el('div', 'big', euro(r.tips), c);
      el('div', 'stars', '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars), c);
      if (isRecord) el('div', 'rec', t('sum.record'), c);
      if (best && !isRecord) el('div', 'prev', t('sum.yourBest', { v: euro(best.tips), stars: '★'.repeat(best.stars) }), c);
      el('div', 'note', t('sum.note'), c);
      const tbl = el('table', null, null, c);
      const row = (k, v) => { const tr = el('tr', null, null, tbl); el('td', null, k, tr); el('td', null, v, tr); };
      row(t('sum.time'), fmtClock(r.time) + (r.state === 'finished' ? t('sum.timeLeft', { s: Math.round(r.timeLeft), v: euro(r.bonus) }) : ''));
      row(t('sum.gates'), t('sum.gatesLine', { e: r.exact, g: r.good, o: r.ok, m: r.missed, n: r.gates }));
      if (r.bonusGates) row(t('sum.bonus'), t('sum.bonusLine', { n: r.bonusTaken, m: r.bonusGates }));
      row(t('sum.max'), `${r.maxKmh} ${t('hud.kmh')}`); row(t('sum.hits'), String(r.hits));
      if (r.offRoad) row(t('sum.offRoad'), t('sum.offRoadLine', { n: r.offRoad, s: r.offRoadSecs, v: euro(r.offRoadBurnt) }));
      if (r.nearMisses || r.driftSecs || r.smashed) row(t('sum.skill'), t('sum.skillLine', { sm: r.smashed || 0, nm: r.nearMisses, d: r.driftSecs, v: euro(r.skillTips) })); row(t('sum.dist'), `${(r.dist / 1000).toFixed(1)} ${t('hud.km')}`);
      const gl = el('div', 'gates', null, c);
      for (const g of gates) { const d = el('div', 'g ' + (g.kind || 'missed'), null, gl); el('b', null, g.title, d); el('i', null, (g.kind ? KIND(g.kind) : t('sum.notReached')) + (g.text ? ' · ' : ''), d); d.append(g.text || ''); }
      const bar = el('div', 'bar', null, c); bookLine(bar); const btns = el('div', 'btns', null, bar);   // always on the screen, the table goes under it
      const again = el('button', 'main', t('sum.again'), btns); again.addEventListener('click', onAgain);
      bookButton(btns, { late: true });
      const tourB = el('button', null, t('sum.tour'), btns); tourB.addEventListener('click', onTour);
      sum.style.display = 'block'; sum.scrollTop = 0;
    },
    hideSummary() { sum.style.display = 'none'; },
    get summaryOpen() { return sum.style.display === 'block'; },
  };
}
