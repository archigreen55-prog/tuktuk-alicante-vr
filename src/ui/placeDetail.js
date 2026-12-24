// The full description of a place (0.20.2, "Read more" on the card of a stop of the Real tour): the photo with its author and licence, the short and the
// long text of TukTuk OS, the guests' questions and the sources. The game stands still while it is open (like the full map). Close: the button, a tap
// beside the card, Esc, or the Back button of the phone. Texts come in the language of the interface (main.js localizedSpec).
// 0.60.0: the same card for every story of the town (src/game/storyBook.js): it can be read aloud with the sentence marked, has what to look for and the
// legend apart from the facts, and leads to the neighbours of its group and to the map.
// 0.78.0: the card of a poster column (src/game/agenda.js): the events of the next days beside their poster; the one that is in view, tapped or read aloud shows its own.
import { t } from '../i18n.js';
import { sentences } from '../game/stories.js';
import { POSTER, drawPoster } from './posters.js';
import { bookLine, bookButton, bookPill } from './bookButton.js';

const CSS = /* css */ `
.pd-layer { position: fixed; inset: 0; z-index: 97; display: none; align-items: center; justify-content: center; padding: 0 env(safe-area-inset-right) 0 env(safe-area-inset-left); background: rgba(6, 10, 16, .78); color: #fff; font-family: system-ui, sans-serif; }
.pd-layer.open { display: flex; }
.pd-card { position: relative; width: min(96vw, 940px); max-height: 94vh; box-sizing: border-box; display: flex; gap: 16px; padding: 14px 16px; border-radius: 16px; background: rgba(15, 26, 40, .97); box-shadow: 0 10px 40px rgba(0, 0, 0, .55); overflow: hidden; }
.pd-photo { flex: 0 0 38%; display: flex; flex-direction: column; gap: 6px; align-self: flex-start; }
.pd-photo img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 10px; background: #1b2a3b; display: block; }
.pd-photo img.icon { object-fit: contain; background: #fffaf0; padding: 10%; box-sizing: border-box; }
.pd-credit { font-size: 12px; line-height: 1.35; color: #9fb3c8; } .pd-credit a { color: #9fd3ff; }
.pd-text { flex: 1; min-width: 0; overflow-y: auto; padding-right: 6px; max-height: calc(94vh - 28px); -webkit-overflow-scrolling: touch; }
.pd-head { position: sticky; top: 0; z-index: 2; display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; background: rgba(15, 26, 40, .97); padding-bottom: 6px; }
.pd-text h2 { margin: 4px 0 0; font-size: 21px; color: #ffd166; }
.pd-slot { display: none; flex: none; width: 44px; height: 44px; border-radius: 50%; background: rgba(255, 255, 255, .1); } .pd-slot.on { display: block; }
.pd-text p.mute { color: #ffd98a; font-size: 13px; margin: 0 0 6px; }
.pd-text p { margin: 0 0 9px; font-size: 15px; line-height: 1.45; color: #e8eef5; } .pd-text p.short { font-weight: 600; color: #fff; }
.pd-text h3 { margin: 14px 0 6px; font-size: 14px; letter-spacing: .04em; text-transform: uppercase; color: #9fb3c8; }
.pd-text details { margin: 0 0 6px; background: rgba(255, 255, 255, .07); border-radius: 8px; padding: 8px 10px; font-size: 14.5px; line-height: 1.4; }
.pd-text summary { cursor: pointer; font-weight: 700; color: #ffd166; } .pd-text details p { margin: 6px 0 0; }
.pd-text ul { margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.5; } .pd-text li a { color: #9fd3ff; word-break: break-word; }
.pd-text p.sub { margin: 1px 0 0; font-size: 13px; line-height: 1.3; color: #9fb3c8; } .pd-name { flex: 1; min-width: 0; } .pd-sign { flex: none; width: 46px; height: 46px; box-sizing: border-box; display: none; place-items: center; border-radius: 50%; background: #fffaf0; border: 3px solid #ffd166; font-size: 24px; line-height: 1; }
.pd-card.plain { width: min(94vw, 720px); } .pd-card.plain .pd-photo { display: none; } .pd-card.plain .pd-sign { display: grid; } .pd-text span.now { scroll-margin: 60px 0 76px; background: rgba(255, 209, 102, .3); border-radius: 4px; box-shadow: 0 0 0 3px rgba(255, 209, 102, .3); }
.pd-box { margin: 4px 0 10px; padding: 9px 12px; border-radius: 10px; background: rgba(255, 255, 255, .07); border-left: 4px solid #7cc4ff; } .pd-box.legend { border-left-color: #c99bff; } .pd-text .pd-box b { display: block; margin-bottom: 2px; font-size: 13px; color: #9fd3ff; } .pd-text .pd-box.legend b { color: #d9bdff; } .pd-text .pd-box p { margin: 0; }
.pd-card.agenda .pd-photo { flex: 0 0 auto; width: min(34%, calc((94vh - 26px) * .667)); } .pd-photo canvas { display: block; width: 100%; aspect-ratio: 2 / 3; border-radius: 8px; box-shadow: 0 2px 12px rgba(0, 0, 0, .5); }
.pd-ev { margin: 0 0 9px; padding: 9px 12px 8px; border-radius: 12px; background: rgba(255, 255, 255, .06); border-left: 5px solid rgba(255, 255, 255, .16); cursor: pointer; -webkit-tap-highlight-color: transparent; } .pd-ev.on { background: rgba(255, 255, 255, .11); border-left-color: #ffd166; }
.pd-ev h4 { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0; font-size: 17px; line-height: 1.2; } .pd-ev h4 i { flex: none; padding: 3px 9px; border-radius: 11px; background: #ffd166; color: #2a2008; font: 700 12.5px/1.2 system-ui, sans-serif; } .pd-ev h4 i.now { background: #58d68d; }
.pd-text .pd-ev p { margin: 0 0 4px; } .pd-text .pd-ev p.when { margin: 2px 0 5px; font-size: 13.5px; line-height: 1.35; color: #ffd98a; }
.pd-ev .go { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; } .pd-ev .go button { min-height: 40px; padding: 4px 14px; border-radius: 20px; border: 2px solid rgba(255, 255, 255, .3); background: none; color: #fff; font: 700 13.5px system-ui, sans-serif; cursor: pointer; touch-action: manipulation; } .pd-ev .go a { display: inline-flex; align-items: center; min-height: 40px; font-size: 13.5px; color: #9fd3ff; }
.pd-text p.soon { margin: 0 0 5px; font-size: 14px; } .pd-text p.small { margin: 8px 0 0; font-size: 12.5px; color: #9fb3c8; } .pd-text > .bk { display: flex; margin-top: 12px; } .pd-text > .bk-who { margin-top: 12px; }
.pd-hear { flex: none; font: 800 15px system-ui, sans-serif; min-height: 44px; padding: 8px 14px; border: 2px solid #ffd166; border-radius: 12px; background: none; color: #ffd166; cursor: pointer; touch-action: manipulation; white-space: nowrap; }
.pd-foot { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 4px; } .pd-foot button { flex: 1 1 30%; min-width: 0; min-height: 44px; padding: 6px 12px; border-radius: 12px; border: 2px solid rgba(255, 255, 255, .3); background: none; color: #fff; font: 700 14px/1.15 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; overflow: hidden; text-overflow: ellipsis; }
.pd-foot button.go { border-color: #ffd166; color: #ffd166; } .pd-foot button.bk.pill { min-height: 44px; border-radius: 12px; }
.pd-close { flex: none; font: 800 15px system-ui, sans-serif; min-height: 44px; padding: 8px 14px; border: 0; border-radius: 12px; background: #ffd166; color: #222; cursor: pointer; touch-action: manipulation; }
@media (max-height: 460px) and (orientation: landscape) { .pd-card { padding: 10px 12px; gap: 12px; } .pd-photo { flex-basis: 34%; } .pd-text h2 { font-size: 18px; } .pd-text p { font-size: 14px; margin-bottom: 7px; } .pd-close, .pd-hear { min-height: 40px; padding: 6px 12px; } }
@media (orientation: portrait) { .pd-card { flex-direction: column; overflow-y: auto; } .pd-photo { flex-basis: auto; align-self: stretch; } .pd-card.agenda .pd-photo { align-self: center; width: 44vw; } .pd-text { overflow: visible; max-height: none; } }
.pd-flash { position: fixed; inset: 0; z-index: 69; background: #fff; opacity: 0; pointer-events: none; }
.pd-flash.on { animation: pdflash .32s ease-out; } @keyframes pdflash { 0% { opacity: .75; } 100% { opacity: 0; } }
`;
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };

// "Photo: Choinowski, CC BY-SA 4.0" with the links to the file and to the licence (the licence asks for the author's name)
export function photoCreditHtml(photo) {
  const c = photo && photo.credit; if (!c || !c.author) return '';
  const lic = c.licenseUrl ? `<a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener">${esc(c.license)}</a>` : esc(c.license);
  const who = c.sourceUrl ? `<a href="${esc(c.sourceUrl)}" target="_blank" rel="noopener">${esc(c.author)}</a>` : esc(c.author);
  return t(byKey(photo), { a: who, l: lic });
}
const byKey = (photo) => (photo.kind === 'portrait' ? 'place.portraitBy' : 'place.photoBy');   // a painted portrait of the person has a painter, not a photographer
export const photoCreditText = (photo) => (photo && photo.credit && photo.credit.author ? t(byKey(photo), { a: photo.credit.author, l: photo.credit.license }) : '');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// book(): the story book, or null while it loads; onMap(x, z, id): shows a story on the full map; canGo(story): he may be taken there now, onGo(id): takes him
export function createPlaceDetail({ setPaused, book = () => null, onMap = null, canGo = () => false, onGo = null }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const layer = el('div', 'pd-layer', null, document.body), card = el('div', 'pd-card', null, layer);
  const flashEl = el('div', 'pd-flash', null, document.body);
  const closeBtn = document.createElement('button'); closeBtn.className = 'pd-close'; closeBtn.id = 'placeClose';
  const hear = document.createElement('button'); hear.className = 'pd-hear'; hear.id = 'placeHear'; let spans = [], mute = null; const slot = document.createElement('div'); slot.className = 'pd-slot';
  const photoBox = el('div', 'pd-photo', null, card), text = el('div', 'pd-text', null, card);
  let open = false, pushed = false, ignorePop = false, since = 0, boxes = [], hung = null;

  // a paragraph by sentences: the one that is being read is marked
  const say = (cls, body, parent) => { const p = el('p', cls, null, parent); for (const q of sentences(body)) { spans.push(el('span', null, q, p)); p.append(' '); } return p; };
  // the photo of a place; if it does not come, once more, then the drawing of the place, then the card without a picture
  function picture(pl) {
    const ph = pl.photo, img = el('img', '', null, photoBox), credit = el('div', 'pd-credit', null, photoBox), ways = [ph && [ph.src, ph], ph && [`${ph.src}?again`, ph], pl.icon && [pl.icon, null]].filter(Boolean); img.decoding = 'async';
    const next = () => { if (img.parentNode !== photoBox) return; const w = ways.shift(), p = w && w[1]; card.classList.toggle('plain', !w); if (!w) return; img.className = p ? '' : 'icon'; img.alt = (p && p.alt) || pl.title; credit.innerHTML = p ? photoCreditHtml(p) : ''; img.src = w[0]; };
    img.onerror = next; next();
  }
  // a poster in the place of the photo, drawn here as on the column: what is an event, or the map
  function poster(what) {
    if (hung === what && photoBox.firstChild) return; hung = what; const c = document.createElement('canvas'), k = devicePixelRatio > 1.4 ? 1.25 : 0.75, g = c.getContext('2d'), B = book(); c.width = POSTER.w * k; c.height = POSTER.h * k; g.scale(k, k); drawPoster(g, what, (B && B.world) || {}); photoBox.textContent = ''; photoBox.appendChild(c); c.addEventListener('click', () => { if (what === 'map') toMap(null); });
  }
  const toMap = (id) => { const B = book(), S = B && B.data, s = S && S.byId.get(id ? S.of(id) : api.place.id); if (!s || !onMap) return; B.stop(); doClose(false); onMap(s.at[0], s.at[1], s.id); };
  const choose = (box) => { for (const b of boxes) b.d.classList.toggle('on', b === box); if (box) poster(box.e.event); };
  // while he turns the pages the poster is that of the event he sees most of; while it is read aloud, that of the sentence
  text.addEventListener('scroll', () => { const B = book(); if (boxes.length < 2 || (B && B.talker.on)) return; const v = text.getBoundingClientRect(); let best = null, most = 0; for (const b of boxes) { const r = b.d.getBoundingClientRect(), h = Math.min(r.bottom, v.bottom) - Math.max(r.top, v.top + 50); if (h > most + 4) { most = h; best = b; } } if (best && !best.d.classList.contains('on')) choose(best); }, { passive: true });
  // the events of the next days, one box for each, and what comes later in a line
  function events(pl) {
    boxes = []; hung = null; poster(pl.events.length ? pl.events[0].event : 'map');
    for (const e of pl.events) {
      const d = el('div', 'pd-ev', null, text), h = el('h4', null, null, d), n = el('span', null, `${e.icon} ${e.name}`, h), box = { d, e }; n._line = e.head; spans.push(n); el('i', e.now ? 'now' : '', e.soon, h); el('p', 'when', `${e.when} · ${e.place}`, d); say(null, e.text.join(' '), d);
      const go = el('div', 'go', null, d); if (onMap && e.story) { const b = el('button', null, `🗺 ${t('sto.map')}`, go); b.addEventListener('click', (q) => { q.stopPropagation(); toMap(e.story); }); } for (const s of e.sources.slice(0, 1)) { const a = el('a', null, `${new URL(s.url).host.replace('www.', '')} ↗`, go); a.href = s.url; a.title = s.title; a.target = '_blank'; a.rel = 'noopener'; }
      boxes.push(box); d.addEventListener('click', () => choose(box));
    }
    if (boxes.length) choose(boxes[0]);
    if (pl.later.length) { el('h3', null, t('ag.later'), text); for (const e of pl.later) el('p', 'soon', `${e.icon} ${e.name} · ${e.when}`, text); }
    el('p', 'small', t('ag.check'), text); bookLine(text); bookButton(text);
  }
  function fill(pl) {
    const B = book(), story = B && pl.story ? pl.story : null; spans = []; boxes = []; card.classList.toggle('agenda', !!pl.events);
    closeBtn.textContent = t('place.close');
    photoBox.textContent = ''; text.textContent = '';
    if (pl.events) card.classList.remove('plain'); else picture(pl);
    const head = el('div', 'pd-head', null, text); if (story) head.appendChild(slot); if (story) el('div', 'pd-sign', pl.sign || '📍', head); const name = el('div', 'pd-name', null, head); el('h2', null, pl.title, name); const under = pl.events ? pl.album : [pl.name && pl.name !== pl.title ? pl.name : '', pl.sub].filter(Boolean).join(' · '); if (under) el('p', 'sub', under, name); if (story) head.appendChild(hear); head.appendChild(closeBtn);
    mute = el('p', 'mute', null, text); mute.style.display = 'none';
    if (pl.fact) say('short', pl.fact, text);
    if (pl.events) events(pl);
    for (const para of pl.long || []) say(null, para, text);
    for (const [k, v] of [['look', pl.look], ['legend', pl.legend]]) if (v) { const d = el('div', `pd-box ${k}`, null, text); el('b', null, t('sto.' + k), d); say(null, v, d); }
    if (pl.questions && pl.questions.length) {
      el('h3', null, t('place.questions'), text);
      for (const q of pl.questions) { const d = el('details', null, null, text); el('summary', null, q.q, d); el('p', null, q.a, d); }
    }
    if (pl.sources && pl.sources.length) {
      el('h3', null, t('place.sources'), text);
      const ul = el('ul', null, null, text);
      for (const s of pl.sources) { const li = el('li', null, null, ul), a = el('a', null, s.title || s.url, li); a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; }
    }
    if (story) {
      const foot = el('div', 'pd-foot', null, text), to = (id, sign) => { const q = id && B.text(id); if (!q) return; const b = el('button', null, sign < 0 ? `‹ ${q.name || q.title}` : `${q.name || q.title} ›`, foot); b.addEventListener('click', () => { B.stop(); api.show(q); }); };
      if (!pl.events) to(B.step(pl.id, -1), -1); if (onMap && !story.room) { const b = el('button', null, `🗺 ${t(pl.events ? 'ag.map' : 'sto.map')}`, foot); b.addEventListener('click', () => { B.stop(); doClose(false); onMap(story.at[0], story.at[1], pl.id); }); } if (story.album) { const b = el('button', null, `⛪ ${t('sto.inside')}`, foot); b.addEventListener('click', () => { B.stop(); doClose(false); B.album(story.album); }); } if (!pl.events) to(B.step(pl.id, 1), 1); else { const b = el('button', null, t('sto.album'), foot); b.addEventListener('click', () => { B.stop(); doClose(false); B.album(); }); }
      if (onGo && canGo(story)) { const b = el('button', 'go', `🛺 ${t('sto.go2')}`, foot); b.addEventListener('click', () => { B.stop(); doClose(false); onGo(pl.id); }); }
      if (!pl.events) bookPill(foot, { text: 'book.see', place: pl.real, id: pl.id });   // he has read about it: the way to the real tuk-tuk
    }
    voice(); text.scrollTop = 0;
  }
  // the button and the marked sentence follow the narrator
  function voice() {
    const B = book(), s = B && B.talker.state, on = !!s && api.place && s.id === api.place.id; if (mute) { const say0 = on && s.voice === 'text'; mute.style.display = say0 ? '' : 'none'; if (say0) mute.textContent = t(B.talker.sound === false ? 'sto.soundOn' : 'sto.noVoice'); } slot.classList.toggle('on', on && B.talker.sound !== null); hear.textContent = on && !s.paused ? `❚❚ ${t('sto.pause')}` : `🔊 ${t(on ? 'sto.go' : 'sto.listen')}`;
    const line = on ? s.lines[s.line] : null; let hit = null; for (const e of spans) { const now = !!line && !hit && (e._line || e.textContent) === line; e.classList.toggle('now', now); if (now) hit = e; } if (hit && open) { hit.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); const box = boxes.find((b) => b.d.contains(hit)); if (box) choose(box); }
  }
  hear.addEventListener('click', () => { const B = book(); if (!B || !api.place) return; const s = B.talker.state; if (s && s.id === api.place.id) { if (s.paused) B.talker.resume(); else B.talker.pause(); } else B.listen(api.place.id, 'all'); });
  function doClose(fromPop) {
    if (!open) return;
    open = false; layer.classList.remove('open'); setPaused(false);
    if (pushed && !fromPop) { pushed = false; ignorePop = true; setTimeout(() => { ignorePop = false; }, 600); try { history.back(); } catch (_) { ignorePop = false; } } else pushed = false;
  }
  closeBtn.addEventListener('click', () => doClose(false));
  // a tap on the map opens the card before the click of the same finger comes: that click must not press what has just appeared under it
  layer.addEventListener('click', (e) => { if (performance.now() - since < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  layer.addEventListener('click', (e) => { if (e.target === layer) doClose(false); });
  // registered before the phone menu's popstate handler (created later), like the full map's: the Back button closes this first
  addEventListener('popstate', (e) => {
    if (ignorePop) { ignorePop = false; e.stopImmediatePropagation(); return; }
    if (open) { pushed = false; doClose(true); e.stopImmediatePropagation(); }
  });
  addEventListener('keydown', (e) => { if (open && e.code === 'Escape') { doClose(false); e.preventDefault(); e.stopImmediatePropagation(); } });   // and no pause menu
  addEventListener('tuktuk-lang', () => { if (open && api.place) fill(api.place); });
  const api = {
    place: null, voice, get slot() { return open ? slot : null; },   // the place for the sound button of the Claude app
    // another text in the open card
    show(pl) { if (!pl) return; if (!open) { api.open(pl); return; } api.place = pl; fill(pl); const B = book(); if (B) B.seen(pl.id); },
    open(pl) {
      if (open || !pl) return;
      api.place = pl; fill(pl); open = true; since = performance.now(); layer.classList.add('open'); text.scrollTop = 0; setPaused(true);   // a hidden box does not forget where the last text was left
      try { history.pushState({ placeDetail: true }, ''); pushed = true; } catch (_) { pushed = false; }
    },
    close: () => doClose(false),
    get isOpen() { return open; },
    // the flash of the tourists' cameras: a white veil that fades in a third of a second
    flash() { flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on'); },
  };
  return api;
}
