// The title screen and the loading screen (0.19.0, docs/plan-title-screen.md sections 1–2; the layout follows the mock-ups
// docs/img/mock-title-landscape-en.png and mock-title-portrait-uk.png). One layer (#overlay) in two states: 'loading' (logo, progress bar,
// a rotating tip) and 'menu' (the big button of the arcade ride with the level line under it, Real tour and Free ride at its side, the record
// pill, EN | UA, Settings, Help). The background: a static picture (assets/title-bg.webp) until the city is built, then the live 3D city
// behind a translucent shade (main.js places the camera while the screen is open). The rules and the first picture of the loading state are in index.html:
// it stands before this file has arrived, and this module goes on from the share it has reached (window.__boot). Portrait on a phone: one column, the big button full
// width, the two others side by side, a dashed card asking to turn the phone (the game itself needs landscape: phone.onStart asks for it).
// api: { play(mode, e), levels() -> [[id, name]], level(), setLevel(id), tours() -> [[id, name]], tour(), setTour(id), best() -> string,
//        settingsDefs -> [{ label (key), options|check, get, set }], credit (html, the full credits), version, vrButton?, hasTour() }
import { levelOptions, unfoldIfHardRow } from './levelList.js';
import { t, getLang, setLang, LANGS } from '../i18n.js';
import { fillSettingsPanel } from './settingsPanel.js';
import { fillHelpTables } from './help.js';
import { bookPill } from './bookButton.js';
import { cameFrom } from '../count.js';
import { GAME, sitePage } from '../config.js';

const CSS = /* css */ `
#overlay.ts.live { background: transparent; } #overlay.ts.live .ts-bg { opacity: 0; }
#overlay.ts .ts-top { position: absolute; left: 0; right: 0; top: 0; display: flex; justify-content: space-between; align-items: center; padding: 10px 14px 0; font-size: 12px; z-index: 1; }
#overlay.ts .ts-ver { opacity: .75; text-shadow: 0 1px 3px #000; } #overlay.ts .ts-top .bk { margin: 0 auto 0 12px; }
#overlay.ts .ts-lang { display: flex; border: 1px solid rgba(255, 255, 255, .55); border-radius: 9px; overflow: hidden; background: rgba(16, 22, 28, .45); }
#overlay.ts .ts-lang button { font: 700 14px system-ui, sans-serif; padding: 6px 12px; min-width: 42px; min-height: 30px; border: 0; background: transparent; color: #cfe3f5; cursor: pointer; touch-action: manipulation; }
#overlay.ts .ts-lang button.on { background: #ffd166; color: #222; }
/* menu: the big button (with the level line under it) and the two side buttons */
#overlay.ts .ts-menu { display: flex; flex-direction: column; align-items: center; gap: 8px; }
#overlay.ts .ts-row { display: flex; align-items: flex-start; gap: 14px; }
#overlay.ts .ts-main { display: flex; flex-direction: column; align-items: center; gap: 4px; }
#overlay.ts .ts-big { width: 250px; min-height: 112px; padding: 10px 16px; border: 0; border-radius: 18px; background: linear-gradient(180deg, #ffd86b, #f9bf2a); color: #222; font: 900 26px/1.1 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; box-shadow: 0 5px 0 #b8841a, 0 10px 22px rgba(0, 0, 0, .45); animation: ts-pulse 2s ease-in-out infinite; }
#overlay.ts .ts-big small { display: block; font: 600 13px/1.2 system-ui, sans-serif; margin-top: 5px; color: #4a3a10; }
#overlay.ts .ts-big:disabled { opacity: .45; cursor: default; animation: none; }
@keyframes ts-pulse { 0%, 100% { box-shadow: 0 5px 0 #b8841a, 0 10px 22px rgba(0, 0, 0, .45); } 50% { box-shadow: 0 5px 0 #b8841a, 0 10px 30px rgba(255, 209, 102, .6); } }
#overlay.ts .ts-level { position: relative; display: inline-flex; align-items: center; gap: 4px; font: 600 13px system-ui, sans-serif; color: #e3edf7; text-shadow: 0 1px 4px #000; padding: 2px 6px; }
#overlay.ts .ts-level select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 16px; }
#overlay.ts .ts-side { display: flex; flex-direction: column; gap: 10px; width: 170px; }
#overlay.ts .ts-mid-btn { min-height: 51px; padding: 6px 12px; border: 2px solid rgba(255, 255, 255, .55); border-radius: 14px; background: rgba(16, 22, 28, .55); color: #fff; font: 700 16px/1.15 system-ui, sans-serif; text-align: left; cursor: pointer; touch-action: manipulation; }
#overlay.ts .ts-mid-btn small { display: block; font: 500 12px/1.2 system-ui, sans-serif; color: #d6e2ee; margin-top: 2px; }
#overlay.ts .ts-mid-btn:disabled { opacity: .45; cursor: default; }
#overlay.ts .ts-best { margin-top: 4px; padding: 6px 16px; border-radius: 20px; background: rgba(10, 14, 20, .72); font: 700 14px/1.3 system-ui, sans-serif; color: #ffd166; text-align: center; }
#overlay.ts .ts-under { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; margin-top: 4px; } #overlay.ts .ts-under .ts-best { margin: 0; }
#overlay.ts .ts-friends { min-height: 44px; padding: 8px 20px; border: 0; border-radius: 22px; background: #58d68d; color: #10261a; font: 800 16px system-ui, sans-serif; cursor: pointer; touch-action: manipulation; box-shadow: 0 3px 0 #2f9a5f; } #overlay.ts .ts-friends.second { background: rgba(16, 22, 28, .75); color: #fff; box-shadow: inset 0 0 0 2px #58d68d; } #overlay.ts .ts-friends:disabled { opacity: .45; }
#overlay.ts .ts-bottom { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 4px 14px 9px; font-size: 12px; color: #e3edf7; text-shadow: 0 1px 3px #000; z-index: 1; }
#overlay.ts .ts-credits { line-height: 1.3; } #overlay.ts .ts-credits button { color: #ffd166; background: none; border: 0; padding: 0; font: inherit; cursor: pointer; text-decoration: underline; text-shadow: inherit; }
#overlay.ts .ts-small { display: flex; gap: 14px; align-items: center; white-space: nowrap; }
#overlay.ts .ts-small button, #overlay.ts .ts-small a { font: 600 13px system-ui, sans-serif; padding: 6px 4px; min-height: 32px; border: 0; background: none; color: #e3edf7; text-shadow: 0 1px 3px #000; cursor: pointer; touch-action: manipulation; }
#overlay.ts .ts-small a { display: inline-flex; align-items: center; box-sizing: border-box; text-decoration: none; } #overlay.ts a.ts-logo { color: inherit; text-decoration: none; }
#overlay.ts #vrbutton { position: static !important; width: auto !important; left: auto !important; bottom: auto !important; margin: 0 !important; font: 700 13px system-ui, sans-serif !important; padding: 6px 12px !important; border-radius: 10px !important; border: 1px solid rgba(255, 209, 102, .7) !important; color: #ffd166 !important; background: rgba(16, 22, 28, .6) !important; opacity: 1 !important; }
html.ui-phone #overlay.ts #vrbutton { display: none !important; }
#overlay.ts .ts-rotate { display: none; }
/* drawers: settings, help, credits */
#overlay.ts .ts-drawer { position: absolute; inset: 0; z-index: 2; display: none; align-items: flex-start; justify-content: center; overflow-y: auto; overscroll-behavior: contain; padding: 0 env(safe-area-inset-right) 0 env(safe-area-inset-left); background: rgba(10, 14, 20, .85); touch-action: pan-y; }
#overlay.ts .ts-drawer.open { display: flex; }
#overlay.ts .ts-drawer .card { margin: 8px; width: min(96vw, 820px); box-sizing: border-box; padding: 10px 16px 14px; border-radius: 14px; background: rgba(15, 30, 45, .97); }
#overlay.ts .ts-drawer h2 { margin: 0 0 8px; font-size: 18px; display: flex; justify-content: space-between; align-items: center; }
#overlay.ts .ts-drawer h2 button { font: 700 14px system-ui, sans-serif; min-height: 40px; padding: 6px 16px; border-radius: 10px; border: 0; background: #ffd166; color: #222; cursor: pointer; touch-action: manipulation; }
#overlay.ts .ts-help { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; }
#overlay.ts .ts-help h3 { margin: 8px 0 2px; font-size: 15px; color: #cfe3f5; }
#overlay.ts .ts-help table { border-collapse: collapse; font-size: 12.5px; width: 100%; }
#overlay.ts .ts-help td { padding: 2px 8px 2px 0; vertical-align: top; } #overlay.ts .ts-help td:first-child { width: 116px; color: #ffd166; font-weight: 600; }
#overlay.ts .ts-creditsFull { font-size: 13px; line-height: 1.5; color: #cfe3f5; } #overlay.ts .ts-creditsFull a { color: #ffd166; }
#overlay.ts.garage .ts-mid, #overlay.ts.garage .ts-top, #overlay.ts.garage .ts-bottom, #overlay.ts.garage .ts-shade { display: none; }
@media (orientation: landscape) and (max-width: 700px) { #overlay.ts .ts-side { width: 138px; } #overlay.ts .ts-big { width: 200px; } }
/* a phone on its side: the logo on one line, everything above the bottom bar */
@media (orientation: landscape) and (max-height: 480px) {
  #overlay.ts .ts-menu { gap: 5px; } #overlay.ts .ts-side { gap: 8px; } #overlay.ts .ts-big { min-height: 88px; padding: 6px 14px; } #overlay.ts .ts-menu, #overlay.ts .ts-under { max-width: 100%; } #overlay.ts .ts-under { flex-wrap: nowrap; margin-top: 2px; } #overlay.ts .ts-under > * { flex: none; white-space: nowrap; } #overlay.ts .ts-under .ts-best { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  #overlay.ts .ts-bottom { align-items: center; padding: 0 14px max(2px, env(safe-area-inset-bottom) - 6px); } #overlay.ts .ts-credits { white-space: nowrap; }
}
@media (orientation: landscape) and (max-height: 350px) {
  #overlay.ts .ts-top { padding-top: 6px; } #overlay.ts .ts-mid-btn { min-height: 46px; padding: 4px 12px; } #overlay.ts .ts-side { gap: 6px; } #overlay.ts .ts-big { min-height: 76px; font-size: 24px; }
  #overlay.ts .ts-best { padding: 5px 12px; font-size: 13px; }
}
@media (orientation: portrait) { #overlay.ts .ts-main { order: -1; } }
/* a notch or the round corners of the screen: the two bars keep clear of them */
#overlay.ts .ts-top, #overlay.ts .ts-bottom { padding-left: max(14px, env(safe-area-inset-left)); padding-right: max(14px, env(safe-area-inset-right)); }
/* PC and tablets: everything a notch larger */
@media (min-width: 1000px) and (min-height: 600px) {
  #overlay.ts .ts-big { width: 320px; min-height: 140px; font-size: 32px; } #overlay.ts .ts-big small { font-size: 15px; }
  #overlay.ts .ts-side { width: 220px; } #overlay.ts .ts-mid-btn { min-height: 64px; font-size: 19px; } #overlay.ts .ts-mid-btn small { font-size: 13px; }
  #overlay.ts .ts-level { font-size: 15px; } #overlay.ts .ts-best { font-size: 16px; padding: 8px 20px; }
  #overlay.ts .ts-bottom { font-size: 14px; padding: 4px 20px 12px; } #overlay.ts .ts-small button, #overlay.ts .ts-small a { font-size: 15px; }
  #overlay.ts .ts-top { padding: 14px 20px 0; font-size: 14px; }
}
/* portrait: one column (the mock-up docs/img/mock-title-portrait-uk.png) */
@media (orientation: portrait) {
  #overlay.ts .ts-menu { width: 100%; gap: 12px; flex: 1; align-self: stretch; }
  #overlay.ts .ts-row { flex-direction: column; width: 100%; gap: 12px; }
  #overlay.ts .ts-main { width: 100%; } #overlay.ts .ts-big { width: 100%; min-height: 88px; }
  #overlay.ts .ts-side { flex-direction: row; width: 100%; gap: 12px; } #overlay.ts .ts-mid-btn { flex: 1; min-height: 76px; }
  #overlay.ts .ts-best { width: 100%; box-sizing: border-box; padding: 10px 16px; font-size: 15px; }
  #overlay.ts .ts-rotate { display: block; margin-top: auto; width: 100%; box-sizing: border-box; padding: 14px 16px; border: 2px dashed rgba(255, 255, 255, .7); border-radius: 16px; background: rgba(16, 22, 28, .45); font: 700 15px/1.3 system-ui, sans-serif; color: #fff; text-align: center; text-shadow: 0 1px 4px #000; }
  #overlay.ts .ts-bottom { align-items: flex-start; } #overlay.ts .ts-credits { max-width: 62%; } #overlay.ts .ts-small { flex-direction: column; align-items: flex-end; gap: 2px; white-space: normal; } #overlay.ts .ts-small a { display: none; }   /* no room for a third row: the name leads to the same page */
  #overlay.ts .ts-help { grid-template-columns: 1fr; }
}
/* an iPhone upright in Safari has 664 px, a small one 548: everything closer together, the two green buttons side by side, one line at the bottom */
@media (orientation: portrait) and (max-height: 780px) {
  #overlay.ts .ts-mid { padding: 52px 20px 52px; gap: 8px; } #overlay.ts .ts-name { font-size: 42px; } #overlay.ts .ts-menu, #overlay.ts .ts-row, #overlay.ts .ts-side { gap: 9px; }
  #overlay.ts .ts-big { min-height: 86px; padding: 8px 14px; } #overlay.ts .ts-mid-btn { min-height: 64px; padding: 6px 12px; }
  #overlay.ts .ts-under { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; width: 100%; margin: 0; } #overlay.ts .ts-friends { padding: 6px 8px; font-size: 14.5px; line-height: 1.15; } #overlay.ts .ts-best { grid-column: 1 / -1; padding: 8px 14px; font-size: 14px; }
  #overlay.ts .ts-rotate { padding: 9px 12px; font-size: 14px; border-width: 1.5px; } #overlay.ts .ts-bottom { align-items: center; padding-bottom: 5px; } #overlay.ts .ts-small { flex-direction: row; align-items: center; gap: 12px; white-space: nowrap; } #overlay.ts .ts-credits { flex: 1; max-width: none; font-size: 11px; }
}
@media (orientation: portrait) and (max-height: 600px) { #overlay.ts .ts-rotate, #overlay.ts .ts-tag { display: none; } #overlay.ts .ts-mid { padding-top: 46px; } #overlay.ts .ts-name { font-size: 38px; } #overlay.ts .ts-big { min-height: 68px; } #overlay.ts .ts-mid-btn { min-height: 54px; } }
`;

const TIPS = 8;
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };

export function createTitleScreen({ root, api, isPhone }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  root.className = 'ts'; root.textContent = '';
  const boot = window.__boot || { share: 0 }; boot.draw = null;
  const ui = { state: 'loading', open: true, progress: boot.share, tip: Math.floor(Math.random() * TIPS), onOpen: null, onClose: null, onLang: null };

  el('div', 'ts-bg', null, root); el('div', 'ts-shade', null, root);
  const top = el('div', 'ts-top', null, root);
  el('span', 'ts-ver', `v${api.version}`, top); bookPill(top);
  const langBox = el('div', 'ts-lang', null, top);
  const langBtns = LANGS.map(([id, label]) => { const b = el('button', null, label, langBox); b.dataset.lang = id; b.addEventListener('click', () => { setLang(id); }); return b; });
  const mid = el('div', 'ts-mid', null, root);
  const home = () => sitePage(getLang(), { from: cameFrom() }), logo = el(home() ? 'a' : 'div', 'ts-logo', null, mid);   // the name leads to the landing page, where there is one
  const name = el('div', 'ts-name', '', logo);
  const sub = el('div', 'ts-sub', '', logo); const tag = el('div', 'ts-tag', '', logo);
  // loading
  const load = el('div', 'ts-load', null, mid);
  const bar = el('div', 'ts-bar', null, load); const fill = el('div', 'ts-fill', null, bar);
  const stage = el('div', 'ts-stage', '', load); const tip = el('div', 'ts-tip', '', load);
  // menu
  const menu = el('div', 'ts-menu', null, mid); menu.style.display = 'none';
  const row = el('div', 'ts-row', null, menu);
  // left of the big button: the races and the garage (0.21.0)
  const left = el('div', 'ts-side', null, row);
  const raceBtn = el('button', 'ts-mid-btn', null, left); raceBtn.id = 'raceBtn'; const raceTxt = el('span', null, '', raceBtn); const raceSub = el('small', null, '', raceBtn);
  raceBtn.addEventListener('click', () => api.openRaces());
  const garBtn = el('button', 'ts-mid-btn', null, left); garBtn.id = 'garageBtn'; const garTxt = el('span', null, '', garBtn); const garSub = el('small', null, '', garBtn);
  garBtn.addEventListener('click', () => api.openGarage());
  const main = el('div', 'ts-main', null, row);
  const big = el('button', 'ts-big', null, main); big.id = 'start';
  const bigTxt = el('span', null, '', big); const bigSub = el('small', null, '', big);
  big.addEventListener('click', (e) => api.play('arcade', e));
  // the level line under the big button: the text shows the level, an invisible select over it opens the list on a tap
  const level = el('label', 'ts-level', null, main); const levelTxt = el('span', null, '', level); el('span', null, '▾', level);
  const levelSel = el('select', null, null, level); levelSel.id = 'levelSel';
  levelSel.addEventListener('change', () => { if (unfoldIfHardRow(levelSel.value)) { fillPickers(); if (levelSel.showPicker) { try { levelSel.showPicker(); } catch (e) { /* no gesture */ } } return; } api.setLevel(levelSel.value); fillPickers(); refreshBest(); });
  const side = el('div', 'ts-side', null, row);
  const tourBtn = el('button', 'ts-mid-btn', null, side); tourBtn.id = 'tourBtn'; const tourTxt = el('span', null, '', tourBtn); const tourSub = el('small', null, '', tourBtn);
  tourBtn.addEventListener('click', (e) => api.play('tour', e));
  const freeBtn = el('button', 'ts-mid-btn', null, side); freeBtn.id = 'freeBtn'; const freeTxt = el('span', null, '', freeBtn); const freeSub = el('small', null, '', freeBtn);
  freeBtn.addEventListener('click', (e) => api.play('free', e));
  const under = el('div', 'ts-under', null, menu), friends = el('button', 'ts-friends', '', under); friends.id = 'friendsBtn'; friends.addEventListener('click', () => api.openFriends());
  const town = el('button', 'ts-friends', ''); town.id = 'townBtn'; under.insertBefore(town, friends); friends.classList.add('second'); town.addEventListener('click', () => api.openTown());
  const goOn = el('button', 'ts-friends', ''); goOn.id = 'resumeBtn'; goOn.style.display = 'none'; menu.insertBefore(goOn, row); goOn.addEventListener('click', (e) => api.resume(e));   // after a reload in the middle of a free ride
  const best = el('div', 'ts-best', '', under); best.id = 'best';
  const rotate = el('div', 'ts-rotate', '', menu);
  // bottom bar: the short credits (the full list in a drawer), the landing page, Settings, Help, the VR button
  const bottom = el('div', 'ts-bottom', null, root);
  const credits = el('div', 'ts-credits', null, bottom);
  const small = el('div', 'ts-small', null, bottom);
  const about = home() && el('a', null, '', small);
  const setBtn = el('button', null, '', small); setBtn.id = 'settingsBtn'; setBtn.addEventListener('click', () => openDrawer(settings));
  const helpBtn = el('button', null, '', small); helpBtn.id = 'helpBtn'; helpBtn.addEventListener('click', () => openDrawer(help));
  // drawers
  const drawer = () => { const d = el('div', 'ts-drawer', null, root); const card = el('div', 'card', null, d); const h = el('h2', null, null, card); const title = el('span', null, '', h); const close = el('button', null, '✕', h); close.addEventListener('click', () => closeDrawers()); d.addEventListener('click', (e) => { if (e.target === d) closeDrawers(); }); return { d, card, title }; };
  const S = drawer(); const settings = S.d; const setTitle = S.title; const rows = el('div', null, null, S.card);
  const H = drawer(); const help = H.d; const helpTitle = H.title; const helpBody = el('div', 'ts-help', null, H.card);
  const C = drawer(); const creditsDrawer = C.d; const creditsTitle = C.title; const creditsFull = el('div', 'ts-creditsFull', null, C.card);
  function openDrawer(d) { closeDrawers(); d.classList.add('open'); if (d === settings) fillSettings(); if (d === creditsDrawer) creditsFull.innerHTML = api.credit || ''; }
  function closeDrawers() { for (const d of [settings, help, creditsDrawer]) d.classList.remove('open'); }
  const tourDef = { label: 'set.tour', group: 'game', options: () => (api.tours ? api.tours() : []), get: () => (api.tour ? api.tour() : ''), set: (v) => { api.setTour(v); refreshBest(); } };
  function fillSettings() { fillSettingsPanel(rows, [...(api.hasTour && api.hasTour() && api.tours && api.tours().length > 1 ? [tourDef] : []), ...(api.settingsDefs || [])]); }
  function fillHelp() { fillHelpTables(helpBody, isPhone); }
  function fillPickers() {
    if (api.vrButton && api.vrButton.parentNode !== small) small.prepend(api.vrButton);   // the three.js VR button (it exists after the renderer)
    const lv = api.levels(); levelSel.textContent = ''; for (const [id, nm, dis] of levelOptions(lv, api.level())) { const o = new Option(nm, id); o.disabled = !!dis; levelSel.add(o); } levelSel.value = api.level() || '';
    levelTxt.textContent = (lv.find(([id]) => id === levelSel.value) || [, ''])[1];
    const has = api.hasTour ? api.hasTour() : true; tourBtn.disabled = !has; big.disabled = !has; raceBtn.disabled = town.disabled = friends.disabled = !has; level.style.display = has ? '' : 'none';
  }
  const garageLine = () => { garSub.textContent = t('title.garageSub', { v: `${api.wallet ? api.wallet() : 0} €` }); };
  function refreshBest() { goOn.style.display = api.canResume && api.canResume() ? '' : 'none'; best.textContent = api.best ? api.best() : ''; garageLine(); }
  function relabel() {
    name.textContent = GAME.name.toUpperCase(); sub.textContent = GAME.city && t('title.sub'); tag.textContent = t('title.tag');
    bigTxt.textContent = '🛺 ' + t('title.crazy'); bigSub.textContent = t('title.crazySub');
    tourTxt.textContent = '🏛 ' + t('title.tour'); tourSub.textContent = t('title.tourSub');
    raceTxt.textContent = '🏁 ' + t('title.race'); raceSub.textContent = t('title.raceSub'); garTxt.textContent = '🔧 ' + t('title.garage'); garageLine();
    freeTxt.textContent = '🌴 ' + t('title.free'); freeSub.textContent = t('title.freeSub');
    goOn.textContent = '▶ ' + (api.resumeLabel ? api.resumeLabel() : t('title.resume'));
    town.textContent = '🌍 ' + t('town.title'); friends.textContent = '👥 ' + t('title.friends');
    rotate.textContent = t('title.rotate');
    if (about) { logo.href = about.href = home(); about.textContent = t('title.about'); }
    setBtn.textContent = t('title.settings'); helpBtn.textContent = t('title.help');
    setTitle.textContent = t('title.settings').replace(' ⚙', ''); helpTitle.textContent = t('ph.help'); creditsTitle.textContent = t('title.creditsTitle');
    credits.textContent = ''; credits.append('© OpenStreetMap contributors · © IGN · ');
    const link = el('button', null, t('title.creditsLink'), credits); link.id = 'creditsBtn'; link.addEventListener('click', () => openDrawer(creditsDrawer));
    for (const b of langBtns) b.classList.toggle('on', b.dataset.lang === getLang());
    fillPickers(); refreshBest(); fillHelp(); if (settings.classList.contains('open')) fillSettings();
    showTip();
  }
  function showTip() { tip.innerHTML = t(`tip.${(ui.tip % TIPS) + 1}`); }
  addEventListener('tuktuk-lang', () => { relabel(); if (ui.onLang) ui.onLang(); });
  relabel();

  // the loading progress: never backwards; the text is the stage, the number the share done
  function setProgress(frac, text) {
    if (frac != null) ui.progress = Math.max(ui.progress, Math.min(1, frac));
    ui.progress = Math.max(ui.progress, boot.share); fill.style.width = `${Math.round(ui.progress * 100)}%`;
    if (text != null) stage.textContent = `${text} ${Math.round(ui.progress * 100)} %`;
  }
  const tipInterval = setInterval(() => { if (ui.state !== 'loading') return; ui.tip++; showTip(); }, 3500);
  function ready() {
    if (ui.state !== 'loading') return;
    setProgress(1, t('st.ready')); fill.classList.add('done');
    dispatchEvent(new Event('tuktuk-ready'));   // index.html: the service worker may keep the files now
    setTimeout(() => { ui.state = 'menu'; clearInterval(tipInterval); load.style.display = 'none'; menu.style.display = ''; fillPickers(); refreshBest(); }, 300);
  }
  function show(open) {
    if (ui.open === open) return;
    ui.open = open; root.style.display = open ? 'flex' : 'none'; closeDrawers();
    if (open) { fillPickers(); refreshBest(); if (ui.onOpen) ui.onOpen(); } else if (ui.onClose) ui.onClose();
  }
  // Enter on the title: Crazy Tuk (PC); Esc closes a drawer
  addEventListener('keydown', (e) => {
    if (!ui.open || ui.state !== 'menu' || e.repeat || (e.target && /^(input|select|textarea)$/i.test(e.target.tagName))) return;
    if (root.classList.contains('garage') || document.querySelector('.rs.on')) return;
    if (e.code === 'Enter' && !big.disabled) { e.preventDefault(); api.play('arcade', e); }
    else if (e.code === 'Escape') closeDrawers();
  });

  return {
    setProgress, ready, show, refresh: () => { fillPickers(); refreshBest(); }, relabel,
    openHelp: () => { show(true); openDrawer(help); },
    menuEl: menu, setGarage: (on) => { root.classList.toggle('garage', !!on); garageLine(); },
    setLive: (live) => root.classList.toggle('live', !!live),
    get isOpen() { return ui.open; }, get state() { return ui.state; },
    set onOpen(f) { ui.onOpen = f; }, set onClose(f) { ui.onClose = f; }, set onLang(f) { ui.onLang = f; },
    levelSel,
  };
}
