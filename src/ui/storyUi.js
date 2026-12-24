// The line of a story (0.60.0): the name of what he is beside or has tapped, "read" and "listen". While a story is read aloud a line of its own has the name, the
// words in two rows like subtitles, a pause and a cross; it is never higher than the other one, so nothing under it moves, and the story of the next place is
// offered below it. When there is more than one thing on the screen, an arrow beside the round sign goes to the next one. The bell under the round buttons switches the
// lines and signs that come by themselves off and on (0.87.0). And the album: all the stories of the town by groups, the found ones with a tick. In the top middle (topColumn.js): the tuk-tuk, the pedals
// and the card of the passengers stay free on a low phone screen (880 x 307 in the Claude app).
import { t } from '../i18n.js';
import { inColumn, place } from './topColumn.js';

const CSS = /* css */ `
.sb { position: fixed; z-index: 43; left: 50%; top: max(8px, env(safe-area-inset-top)); width: max-content; max-width: min(478px, 53vw); box-sizing: border-box; padding: 4px 5px 4px 7px; border-radius: 27px; background: rgba(16, 22, 28, .86); box-shadow: 0 2px 10px rgba(0, 0, 0, .4); color: #fff; font-family: system-ui, sans-serif;
  opacity: 0; visibility: hidden; transform: translate(-50%, -18px); transition: transform .2s ease-out, opacity .2s, visibility 0s .2s; pointer-events: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.sb.on { opacity: 1; visibility: visible; transform: translate(-50%, 0); transition: transform .2s ease-out, opacity .2s; pointer-events: auto; }
.sb .r { display: flex; align-items: center; gap: 6px; }
.sg { flex: none; display: grid; place-items: center; width: 38px; height: 38px; box-sizing: border-box; border-radius: 50%; background: #fffaf0; border: 2.5px solid #ffd166; font-size: 20px; line-height: 1; overflow: hidden; } .sg img { width: 118%; height: 118%; object-fit: contain; } .sg.ok { border-color: #58d68d; }
.sb button.go { display: flex; align-items: center; gap: 4px; padding: 0 7px 0 1px; border-color: transparent; background: none; cursor: default; } .sb button.go i { width: 10px; font: 800 17px/1 system-ui, sans-serif; color: #ffd166; visibility: hidden; } .sb button.go.two { border-color: rgba(255, 255, 255, .45); background: rgba(255, 255, 255, .08); cursor: pointer; } .sb button.go.two i { visibility: visible; } .sb button.go:disabled:active { filter: none; }
.sb .n { flex: 1 1 auto; min-width: 84px; padding: 0 4px 0 2px; } .sb .n b, .sb .n span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .sb .n b { font-size: 15px; line-height: 1.16; } .sb .n b.two { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; white-space: normal; } .sb .n span { font-size: 12px; line-height: 1.25; color: #c9d6e2; }
.sb button { flex: none; min-height: 44px; padding: 4px 11px; border-radius: 22px; border: 2px solid rgba(255, 255, 255, .45); background: rgba(255, 255, 255, .08); color: #fff; font: 800 14px/1.1 system-ui, sans-serif; white-space: nowrap; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.sb button.main { background: #ffd166; border-color: #ffd166; color: #2a2008; } .sb button.ic { width: 44px; padding: 0; font-size: 17px; } .sb button:active { filter: brightness(1.25); }
.sb.tell { width: min(478px, 53vw); padding: 3px 5px 1px 7px; } .sb.tell .n { height: 46px; } .sb.tell .n b { font-size: 11.5px; line-height: 13px; color: #ffd166; } .sb.tell p { margin: 0; height: 33px; overflow: hidden; font-size: 14px; line-height: 16.5px; font-weight: 600; }
.sb .slot { display: none; flex: none; width: 44px; height: 44px; border-radius: 50%; background: rgba(255, 255, 255, .1); } .sb.snd .slot { display: block; } .sb.snd .sg { display: none; }   /* the Claude app draws its own sound button here */
.sb .bar { height: 3px; margin: 1px 104px 0 46px; border-radius: 2px; background: rgba(255, 255, 255, .2); overflow: hidden; } .sb .bar i { display: block; height: 100%; width: 0; background: #ffd166; transition: width .3s linear; }
@media (min-width: 941px) { .sb { max-width: min(600px, 60vw); } .sb.tell { width: min(600px, 60vw); } }   /* a computer: the keys are written on the buttons */
@media (max-height: 480px) and (min-width: 701px) { .sb { left: calc(50% + 41px); max-width: clamp(300px, 100vw - 414px, 478px); } .sb.tell { width: clamp(300px, 100vw - 414px, 478px); } }   /* between the map with "get out" and the round buttons */
@media (max-height: 350px) and (min-width: 701px) { .sb { max-width: clamp(300px, 100vw - 432px, 478px); } .sb.tell { width: clamp(300px, 100vw - 432px, 478px); } }   /* under the clock of a tour it stands beside the hand brake */
@media (max-width: 700px) { .sb { max-width: 74vw; } .sb.tell { width: 74vw; } }
@media (max-width: 800px) { .sb.tell:not(.snd) .sg { display: none; } .sb.tell .n { padding-left: 9px; } .sb.tell:not(.snd) .bar { margin-left: 9px; } }   /* a narrow line: the words need the place of the picture */
@media (prefers-reduced-motion: reduce) { .sb, .sb.on { transition: none; } }
.sb-bell { position: fixed; z-index: 41; right: 12px; top: 12px; display: none; place-items: center; width: 46px; height: 46px; box-sizing: border-box; padding: 0; border-radius: 14px; border: 2px solid rgba(255, 255, 255, .5); background: rgba(16, 22, 28, .5); color: #fff; font: 20px/1 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; -webkit-user-select: none; user-select: none; } .sb-bell.on { display: grid; }
.sb-bell.phone { top: 60px; right: calc(max(8px, env(safe-area-inset-right)) + 104px); } .sb-bell.off { border-color: rgba(255, 255, 255, .3); background: rgba(16, 22, 28, .75); } .sb-bell:active { filter: brightness(1.4); }   /* on a phone under the map button: the row above is as wide as the line of a story leaves it */
.al { position: fixed; inset: 0; z-index: 96; display: none; flex-direction: column; background: rgba(10, 16, 24, .97); color: #fff; font-family: system-ui, sans-serif; } .al.on { display: flex; }
.al header { flex: none; display: flex; align-items: center; gap: 12px; padding: 8px max(12px, env(safe-area-inset-right)) 8px max(14px, env(safe-area-inset-left)); } .al h2 { flex: 1; margin: 0; font-size: 19px; line-height: 1.15; color: #ffd166; } .al h2 small { display: block; font-size: 13px; font-weight: 400; color: #b9c8d6; }
.al header button { min-height: 44px; padding: 6px 16px; border: 0; border-radius: 12px; background: #ffd166; color: #222; font: 800 15px system-ui, sans-serif; cursor: pointer; }
.al nav { flex: none; display: flex; gap: 8px; overflow-x: auto; padding: 0 max(14px, env(safe-area-inset-right)) 8px max(14px, env(safe-area-inset-left)); scrollbar-width: none; } .al nav::-webkit-scrollbar { display: none; } .al nav button { flex: none; min-height: 40px; padding: 4px 14px; border-radius: 20px; border: 2px solid rgba(255, 255, 255, .28); background: none; color: #fff; font: 700 14px system-ui, sans-serif; cursor: pointer; } .al nav button.on { background: #fffaf0; border-color: #fffaf0; color: #22303c; }
.al .li { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 max(12px, env(safe-area-inset-right)) 16px max(12px, env(safe-area-inset-left)); display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 8px; align-content: start; }
.al .it { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 6px 10px; border: 0; border-radius: 14px; background: rgba(255, 255, 255, .07); color: #fff; font-family: inherit; text-align: left; cursor: pointer; } .al .it:active, .al .it:hover { background: rgba(255, 255, 255, .14); } .al .it div { min-width: 0; } .al .it b { display: block; font-size: 15px; line-height: 1.2; } .al .it span { display: block; font-size: 12.5px; color: #b9c8d6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
const mk = (tag, parent, cls = '', text = null) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
// the round sign: the illustration of TukTuk OS or a small picture character
function sign(e, s) { const key = s ? (s.icon || s.sign) : ''; if (e._key === key) return; e._key = key; e.textContent = ''; if (s && s.icon) { const i = mk('img', e); i.alt = ''; i.src = s.icon; i.onerror = () => { e.textContent = s.sign || '📍'; }; } else e.textContent = (s && s.sign) || '📍'; }

export function createStoryUi({ isPhone, onRead, onListen, onHold, onStop, onMore, onClose, onNext, onPick, onBell, setPaused }) {
  const st = mk('style', document.head, '', CSS); void st;
  // a tap must stay a "click" here: the voice of a phone only starts from one; the other thumb on the pedals does not disturb it
  const line = (cls) => { const bar = mk('div', document.body, `sb ${cls}`); bar.setAttribute('role', 'status'); bar.addEventListener('contextmenu', (e) => e.preventDefault()); return [bar, mk('div', bar, 'r')]; }, key = (k) => (isPhone ? '' : ` (${k})`);
  const press = (row, cls, f, s = '') => { const b = mk('button', row, cls, s); b.type = 'button'; b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); f(); }); return b; }, put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  const [bar, row] = line('tell'), slot = mk('div', row, 'slot'), face = mk('div', row, 'sg'), told = mk('div', row, 'n'), who = mk('b', told), words = mk('p', told), hold = press(row, 'ic hold', () => onHold()), stop = press(row, 'ic stop', () => onStop(), '✕'), fill = mk('i', mk('div', bar, 'bar')); words.setAttribute('aria-live', 'polite');
  const [ask, line2] = line('ask'), go = press(line2, 'go', () => onNext()), disc = mk('div', go, 'sg'), name = mk('div', line2, 'n'), title = mk('b', name), sub = mk('span', name), read = press(line2, 'read', () => onRead()), hear = press(line2, 'hear main', () => onListen()), more = press(line2, 'more main', () => onMore()), hide = press(line2, 'ic', () => onClose(), '✕');
  const bell = press(document.body, 'sb-bell' + (isPhone ? ' phone' : ''), () => onBell()); let rung = '';
  // a long sentence goes in parts of two rows: about as long as one another, rather cut after a comma or a dash than behind a short word
  let cut = { of: '', parts: [''] }; const wide = document.createRange(); const fits = (s) => { words.textContent = s; return words.scrollHeight <= words.clientHeight + 1; };
  function split(s) {
    if (fits(s)) return [s]; const w = s.split(' '); let out = [s];
    for (let n = 2; n <= Math.min(9, w.length); n++) {
      out = []; let i = 0, rest = s.length;
      for (let k = n; k > 1; k--) { const goal = rest / k; let end = i + 1, cost = 1e9; for (let j = i + 1, l = w[i].length; j <= w.length - k + 1; l += w[j].length + 1, j++) { const a = w[j - 1], q = Math.abs(l - goal) + (/[,;:—–)»”“]$/.test(a) ? -goal * 0.25 : /^[^\p{L}\d]?[\p{L}\d]{1,3}$/u.test(a) ? goal * 0.15 : 0); if (q < cost) { cost = q; end = j; } } const part = w.slice(i, end).join(' '); out.push(part); rest -= part.length + 1; i = end; }
      out.push(w.slice(i).join(' ')); if (out.every(fits)) break;
    }
    return out;
  }
  // how: how far the voice is in the sentence, 0..1
  function part(s, how) { if (cut.of !== s) cut = { of: s, parts: split(s) }; let n = 0, i = 0; for (; i < cut.parts.length - 1; i++) { n += cut.parts[i].length + 1; if (how * s.length < n) break; } return cut.parts[i]; }
  addEventListener('resize', () => { cut.of = asked = ''; }); let shown = '', asked = '', body = '';
  const api = {
    root: ask, slot, room(on) { if (bar.classList.contains('snd') !== on) { bar.classList.toggle('snd', on); cut.of = ''; } }, get up() { return body !== '' && body !== '00'; }, get telling() { return body[1] === '1'; }, get bellUp() { return rung[0] === '1'; },
    // show: there are hints here; on: they come by themselves
    bell(show, on = true) { const k = `${show ? 1 : 0}${on ? 1 : 0}`; if (k === rung) return; rung = k; bell.classList.toggle('on', !!show); bell.classList.toggle('off', !on); put(bell, on ? '🔔' : '🔕'); bell.setAttribute('aria-pressed', String(!!on)); bell.setAttribute('aria-label', t('sto.hints')); bell.title = isPhone ? '' : `${t('sto.hints')} (I)`; },
    // offer: the text of the story that can be read here (stories.js, text()) with `found`, or null; others: there are more things on the screen, the arrow goes to them; more: its short text has just been heard, the long one is next;
    // talk: the narrator's state with `q`, the text of the story that is told, and `how`, or null
    set({ offer = null, others = false, more: next = false, talk = null }) {
      const b = `${offer ? 1 : 0}${talk ? 1 : 0}`; if (b !== body) { body = b; ask.classList.toggle('on', !!offer); bar.classList.toggle('on', !!talk); document.body.classList.toggle('sb-on', !!(offer || talk)); place(); }
      if (offer && go.disabled === !!others) { go.disabled = !others; go.classList.toggle('two', !!others); }
      if (offer) { const s = offer, k = `${s.id}|${s.name}|${s.found}|${next}`; if (k !== asked) { asked = k; sign(disc, s); disc.classList.toggle('ok', !!s.found); put(title, s.name); put(sub, s.sub || ''); put(read, `📖 ${t('sto.read')}${key('B')}`); put(hear, `🔊 ${t('sto.listen')}${key('V')}`); put(more, t('sto.more')); more.style.display = next ? '' : 'none'; hear.style.display = next ? 'none' : ''; hide.setAttribute('aria-label', t('sto.hide')); go.setAttribute('aria-label', t('sto.next')); go.title = isPhone ? '' : `${t('sto.next')} (O)`;
        title.classList.remove('two'); wide.selectNodeContents(title); const long = wide.getBoundingClientRect().width > title.getBoundingClientRect().width; title.classList.toggle('two', long); sub.style.display = s.sub && !long ? '' : 'none'; } } else asked = '';
      if (!talk) { shown = ''; return; } const s = talk.q, note = talk.voice === 'text' ? t(talk.button ? 'sto.soundOn' : 'sto.mute') : '', k = `${s.id}|${s.name}|${s.found}|${note}`; if (k !== shown) { shown = k; sign(face, s); face.classList.toggle('ok', !!s.found); put(who, note ? `${s.name} · ${note}` : s.name); hold.setAttribute('aria-label', t('sto.pause')); stop.setAttribute('aria-label', t('sto.stop')); }
      put(words, part(talk.lines[talk.line] || '', talk.how || 0)); put(hold, talk.paused ? '▶' : '❚❚'); fill.style.width = `${Math.round((talk.line + (talk.how || 0)) / talk.lines.length * 100)}%`;
    },
  }; mk('i', go, '', '▸'); go.disabled = true; const up = (e) => () => e.classList.contains('on'); inColumn(bar, 1, up(bar)); inColumn(ask, 2, up(ask));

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
