// The line of a story (0.60.0): the name of what he is beside or has tapped, "read" and "listen"; while a story is read aloud the same line shows the
// sentence, a pause and a close button. And the album: all the stories of the town by groups, the found ones with a tick. In the top middle: the tuk-tuk, the
// pedals and the card of the passengers stay free on a low phone screen (880 x 307 in the Claude app).
import { t } from '../i18n.js';

const CSS = /* css */ `
.sb { position: fixed; z-index: 43; left: 50%; top: max(8px, env(safe-area-inset-top)); width: max-content; max-width: min(478px, 53vw); box-sizing: border-box; padding: 4px 5px 4px 7px; border-radius: 27px; background: rgba(16, 22, 28, .86); box-shadow: 0 2px 10px rgba(0, 0, 0, .4); color: #fff; font-family: system-ui, sans-serif;
  opacity: 0; visibility: hidden; transform: translate(-50%, -18px); transition: transform .2s ease-out, opacity .2s, visibility 0s .2s; pointer-events: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.sb.on { opacity: 1; visibility: visible; transform: translate(-50%, 0); transition: transform .2s ease-out, opacity .2s; pointer-events: auto; }
.sb .r { display: flex; align-items: center; gap: 6px; }
.sg { flex: none; display: grid; place-items: center; width: 38px; height: 38px; box-sizing: border-box; border-radius: 50%; background: #fffaf0; border: 2.5px solid #ffd166; font-size: 20px; line-height: 1; overflow: hidden; } .sg img { width: 118%; height: 118%; object-fit: contain; } .sg.ok { border-color: #58d68d; }
.sb .n { flex: 1 1 auto; min-width: 84px; padding: 0 4px 0 2px; } .sb .n b, .sb .n span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .sb .n b { font-size: 15px; line-height: 1.16; } .sb .n b.two { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; white-space: normal; } .sb .n span { font-size: 12px; line-height: 1.25; color: #c9d6e2; }
.sb button { flex: none; min-height: 44px; padding: 4px 11px; border-radius: 22px; border: 2px solid rgba(255, 255, 255, .45); background: rgba(255, 255, 255, .08); color: #fff; font: 800 14px/1.1 system-ui, sans-serif; white-space: nowrap; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.sb button.main { background: #ffd166; border-color: #ffd166; color: #2a2008; } .sb button.ic { width: 44px; padding: 0; font-size: 17px; } .sb button:active { filter: brightness(1.25); }
.sb .slot { display: none; flex: none; width: 44px; height: 44px; border-radius: 50%; background: rgba(255, 255, 255, .1); } .sb.talk.snd .slot { display: block; } .sb.talk.snd .sg { display: none; }   /* the Claude app draws its own sound button here */
.sb p { display: none; margin: 3px 10px 6px 8px; font-size: 15px; line-height: 1.32; font-weight: 600; } .sb.talk { width: min(478px, 53vw); border-radius: 22px; } .sb.talk p { display: block; } .sb.talk .read, .sb.talk .hear { display: none; } .sb:not(.talk) .stop, .sb:not(.talk) .hold, .sb:not(.talk) .more { display: none; }
.sb .bar { display: none; height: 3px; margin: 0 12px 4px 10px; border-radius: 2px; background: rgba(255, 255, 255, .2); overflow: hidden; } .sb.talk .bar { display: block; } .sb .bar i { display: block; height: 100%; width: 0; background: #ffd166; transition: width .3s; }
body.sb-on .ft-shop { top: 64px; } body.sb-talk .ft-say, body.sb-talk .ph-toast { top: 44%; } html.ui-phone body.sb-on #placeChip { top: 64px; }
@media (min-width: 941px) { .sb { max-width: min(600px, 60vw); } }   /* a computer: the keys are written on the buttons */
body.sb-low .sb { top: 108px; }   /* the clock and the way of a tour, a race or the common town are on top */
@media (max-height: 480px) and (min-width: 701px) { .sb { left: calc(50% + 41px); max-width: clamp(300px, 100vw - 414px, 478px); } .sb.talk { width: clamp(300px, 100vw - 414px, 478px); } }   /* between the map with "get out" and the round buttons */
@media (max-width: 700px) { .sb { max-width: 74vw; } .sb.talk { width: 74vw; } }
@media (prefers-reduced-motion: reduce) { .sb, .sb.on { transition: none; } }
.al { position: fixed; inset: 0; z-index: 96; display: none; flex-direction: column; background: rgba(10, 16, 24, .97); color: #fff; font-family: system-ui, sans-serif; } .al.on { display: flex; }
.al header { flex: none; display: flex; align-items: center; gap: 12px; padding: 8px max(12px, env(safe-area-inset-right)) 8px max(14px, env(safe-area-inset-left)); } .al h2 { flex: 1; margin: 0; font-size: 19px; line-height: 1.15; color: #ffd166; } .al h2 small { display: block; font-size: 13px; font-weight: 400; color: #b9c8d6; }
.al header button { min-height: 44px; padding: 6px 16px; border: 0; border-radius: 12px; background: #ffd166; color: #222; font: 800 15px system-ui, sans-serif; cursor: pointer; }
.al nav { flex: none; display: flex; gap: 8px; overflow-x: auto; padding: 0 14px 8px; scrollbar-width: none; } .al nav::-webkit-scrollbar { display: none; } .al nav button { flex: none; min-height: 40px; padding: 4px 14px; border-radius: 20px; border: 2px solid rgba(255, 255, 255, .28); background: none; color: #fff; font: 700 14px system-ui, sans-serif; cursor: pointer; } .al nav button.on { background: #fffaf0; border-color: #fffaf0; color: #22303c; }
.al .li { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 max(12px, env(safe-area-inset-right)) 16px max(12px, env(safe-area-inset-left)); display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 8px; align-content: start; }
.al .it { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 6px 10px; border: 0; border-radius: 14px; background: rgba(255, 255, 255, .07); color: #fff; font-family: inherit; text-align: left; cursor: pointer; } .al .it:active, .al .it:hover { background: rgba(255, 255, 255, .14); } .al .it div { min-width: 0; } .al .it b { display: block; font-size: 15px; line-height: 1.2; } .al .it span { display: block; font-size: 12.5px; color: #b9c8d6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
const mk = (tag, parent, cls = '', text = null) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
// the round sign: the illustration of TukTuk OS or a small picture character
function sign(e, s) { const key = s ? (s.icon || s.sign) : ''; if (e._key === key) return; e._key = key; e.textContent = ''; if (s && s.icon) { const i = mk('img', e); i.alt = ''; i.src = s.icon; i.onerror = () => { e.textContent = s.sign || '📍'; }; } else e.textContent = (s && s.sign) || '📍'; }

export function createStoryUi({ isPhone, onRead, onListen, onHold, onStop, onMore, onClose, onPick, setPaused }) {
  const st = mk('style', document.head, '', CSS); void st;
  const bar = mk('div', document.body, 'sb'), row = mk('div', bar, 'r'), slot = mk('div', row, 'slot'), disc = mk('div', row, 'sg'), name = mk('div', row, 'n'), title = mk('b', name), sub = mk('span', name), read = mk('button', row, 'read'), hear = mk('button', row, 'hear main'), more = mk('button', row, 'more main'), hold = mk('button', row, 'hold ic'), stop = mk('button', row, 'stop ic', '✕'), hide = mk('button', row, 'read ic', '✕'), line = mk('p', bar), track = mk('div', bar, 'bar'), fill = mk('i', track);
  bar.setAttribute('role', 'status'); bar.addEventListener('contextmenu', (e) => e.preventDefault()); line.setAttribute('aria-live', 'polite'); const key = (k) => (isPhone ? '' : ` (${k})`); let shown = '', body = '';
  // a tap must stay a "click" here: the voice of a phone only starts from one; the other thumb on the pedals does not disturb it
  for (const [b, f] of [[read, () => onRead()], [hear, () => onListen()], [more, () => onMore()], [hold, () => onHold()], [stop, () => onStop()], [hide, () => onClose()]]) { b.type = 'button'; b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); f(); }); }
  const put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  const api = {
    root: bar, slot, room(on) { bar.classList.toggle('snd', on); },
    // s: the text of a story (stories.js, text()) with `found`, or null; talk: the state of the narrator, or null; low: the top of the screen is taken
    set(s, talk = null, low = false, last = false) {
      const b = `${s ? 1 : 0}${talk ? 1 : 0}${low ? 1 : 0}`; if (b !== body) { body = b; bar.classList.toggle('on', !!s); bar.classList.toggle('talk', !!talk); document.body.classList.toggle('sb-on', !!s && !low); document.body.classList.toggle('sb-talk', !!talk && !low); document.body.classList.toggle('sb-low', low); }
      if (!s) { shown = ''; return; } const note = talk && talk.voice === 'text' ? t(talk.button ? 'sto.soundOn' : 'sto.mute') : '', k = `${s.id}|${s.name}|${s.found}|${last}|${note}`; if (k !== shown) { shown = k; sign(disc, s); disc.classList.toggle('ok', !!s.found); put(title, s.name); const long = s.name.length > 14 && !note; title.classList.toggle('two', long); put(sub, note || s.sub || ''); sub.style.display = note || (s.sub && !long) ? '' : 'none'; put(read, `📖 ${t('sto.read')}${key('B')}`); put(hear, `🔊 ${t('sto.listen')}${key('V')}`); put(more, t('sto.more')); more.style.display = last ? '' : 'none'; for (const [e, l] of [[hold, 'sto.pause'], [stop, 'sto.stop'], [hide, 'sto.hide']]) e.setAttribute('aria-label', t(l)); }
      if (talk) { put(line, talk.lines[talk.line] || ''); put(hold, talk.paused ? '▶' : '❚❚'); fill.style.width = `${Math.round((talk.line + 1) / talk.lines.length * 100)}%`; }
    },
  };

  // ---- the album
  const al = mk('div', document.body, 'al'), head = mk('header', al), h2 = mk('h2', head), closeBtn = mk('button', head), nav = mk('nav', al), list = mk('div', al, 'li'); closeBtn.type = 'button'; let open = false, pushed = false, ignore = false, group = null, data = null;
  function draw() {
    h2.textContent = t('sto.album'); mk('small', h2, '', t('sto.count', { n: data.found, m: data.total })); closeBtn.textContent = t('place.close'); nav.textContent = ''; list.textContent = '';
    for (const g of data.groups) { const b = mk('button', nav, g.id === group ? 'on' : '', `${t('sto.g.' + g.id)} ${g.found}/${g.items.length}`); b.type = 'button'; b.addEventListener('click', () => { group = g.id; draw(); list.scrollTop = 0; }); if (g.id === group) for (const s of g.items) { const e = mk('button', list, 'it'), d = mk('div', e, 'sg' + (s.found ? ' ok' : '')); e.type = 'button'; sign(d, s); const w = mk('div', e); mk('b', w, '', s.name); mk('span', w, '', (s.found ? '✓ ' + t('sto.seen') : s.away || t('sto.new')) + (s.title !== s.name ? ` · ${s.title}` : s.sub ? ` · ${s.sub}` : '')); e.addEventListener('click', () => onPick(s.id)); } }
    const on = nav.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function shut(fromPop) { if (!open) return; open = false; al.classList.remove('on'); setPaused(false); if (pushed && !fromPop) { pushed = false; ignore = true; setTimeout(() => { ignore = false; }, 600); try { history.back(); } catch { ignore = false; } } else pushed = false; }
  closeBtn.addEventListener('click', () => shut(false));
  addEventListener('popstate', (e) => { if (ignore) { ignore = false; e.stopImmediatePropagation(); return; } if (open) { pushed = false; shut(true); e.stopImmediatePropagation(); } });
  addEventListener('keydown', (e) => { if (open && e.code === 'Escape') { shut(false); e.preventDefault(); e.stopImmediatePropagation(); } });
  // d: { found, total, groups: [{ id, found, items: [{ id, name, title, sub, icon, sign, found, away }] }] }
  api.album = (d, g = null) => { data = d; group = g || (group && d.groups.some((q) => q.id === group) ? group : d.groups[0].id); al.classList.add('on'); draw(); if (open) return; open = true; setPaused(true); try { history.pushState({ stories: true }, ''); pushed = true; } catch { pushed = false; } };
  api.closeAlbum = () => shut(false); Object.defineProperty(api, 'albumOpen', { get: () => open }); return api;
}
