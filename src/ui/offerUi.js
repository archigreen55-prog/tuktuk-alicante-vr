// The card of people who want a tour (0.48.0): it comes in from the side, "take", "not now" or, since 0.54.0, "let us talk about the price". On the left, beside the map: the people themselves stand on the right-hand pavement and must stay in view, and can be tapped too.
// And the switch of the tours (0.99.0), beside the bell of the stories: whoever only wants to drive about turns it off and nobody asks any more.
import { t } from '../i18n.js';

const CSS = /* css */ `
.of { position: fixed; z-index: 42; top: 112px; left: calc(max(8px, env(safe-area-inset-left)) + 126px); width: 236px; box-sizing: border-box; padding: 6px 9px 8px; border-radius: 16px; background: rgba(16, 22, 28, .86); border: 2px solid #ffd166;
  color: #fff; font-family: system-ui, sans-serif; opacity: 0; visibility: hidden; transform: translateX(-40px); transition: transform .22s ease-out, opacity .22s, visibility 0s .22s; pointer-events: none; -webkit-user-select: none; user-select: none; }
.of.on { opacity: 1; visibility: visible; transform: none; transition: transform .22s ease-out, opacity .22s; pointer-events: auto; }
.of b { display: block; font-size: 16px; line-height: 1.2; } .of p { margin: 1px 0 6px; font-size: 13px; line-height: 1.25; opacity: .9; } .of.yes p { margin-bottom: 0; }
.of .r { display: flex; gap: 6px; } .of.yes .r { display: none; } .of .r + .r { margin-top: 7px; }
.of .n { display: none; align-items: center; } .of.talk .n { display: flex; } .of .n button { flex: 0 0 52px; font-size: 24px; } .of .n output { flex: 1; text-align: center; font: 800 24px system-ui, sans-serif; font-variant-numeric: tabular-nums; }
.of button { flex: 1; min-height: 44px; padding: 4px 3px; border-radius: 12px; border: 2px solid rgba(255, 255, 255, .45); background: rgba(255, 255, 255, .08); color: #fff; font: 800 14px/1.1 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.of button.ok { background: #58d68d; border-color: #58d68d; color: #10261a; } .of button.say { background: #ffd166; border-color: #ffd166; color: #2a2008; } .of button.x { flex: 0 0 auto; min-width: 46px; } .of button:active { filter: brightness(1.25); }
body.haggle .ft-root.phone .ft-act.ride { visibility: hidden; } @media (max-height: 405px) { .of.talk { top: 62px; } }   /* the talk needs the place of "get out"; on a low screen it goes up to the line of a story */
html.ui-phone body.asked .ah-slot { transform: translateX(106px); } html.ui-phone body.asked .ah-slot > * { max-width: calc(100vw - 540px); }   /* the news of the common town (arcadeHud.js) go between this card and the round buttons */
@media (prefers-reduced-motion: reduce) { .of, .of.on { transition: none; } }
.of-sw { position: fixed; z-index: 41; right: 64px; top: 12px; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 1px; width: 46px; height: 46px; box-sizing: border-box; padding: 0; border-radius: 14px; border: 2px solid rgba(255, 255, 255, .5); background: rgba(16, 22, 28, .5); color: #fff; font: 18px/1 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; -webkit-user-select: none; user-select: none; } .of-sw.on { display: flex; }
.of-sw span { max-width: 42px; overflow: hidden; font: 800 10px/1.1 system-ui, sans-serif; white-space: nowrap; } .of-sw.off { border-color: #ff7a5c; background: rgba(16, 22, 28, .8); } .of-sw.off i { opacity: .45; } .of-sw.off::after { content: ''; position: absolute; left: 5px; right: 5px; top: 20px; height: 3px; border-radius: 2px; background: #ff7a5c; transform: rotate(-45deg); }
.of-sw i { font-style: normal; } .of-sw.phone { top: 60px; right: calc(max(8px, env(safe-area-inset-right)) + 52px); } .of-sw:active { filter: brightness(1.4); }
`;

export function createOfferUi({ onAnswer, onHaggle, onTurn, onName, onSwitch, isPhone }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const mk = (tag, parent, cls = '') => { const e = document.createElement(tag); e.className = cls; parent.appendChild(e); return e; };
  const root = mk('div', document.body, 'of'), title = mk('b', root), text = mk('p', root), num = mk('div', root, 'r n'), less = mk('button', num), price = mk('output', num), more = mk('button', num), row = mk('div', root, 'r'), say = mk('button', row, 'say'), ok = mk('button', row, 'ok'), hag = mk('button', row), no = mk('button', row, 'x'); let key = '';
  root.setAttribute('role', 'status'); root.addEventListener('contextmenu', (e) => e.preventDefault());
  const sw = mk('button', document.body, 'of-sw' + (isPhone ? ' phone' : '')), face = mk('i', sw), word = mk('span', sw); let shown = ''; sw.type = 'button'; face.textContent = '🙋';
  sw.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); onSwitch(); }); sw.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); onSwitch(); } }); sw.addEventListener('contextmenu', (e) => e.preventDefault());
  // pointerdown, not click: the other thumb is on the steering, and a click may never come for a second finger
  less.textContent = '−'; more.textContent = '+';
  for (const [b, f] of [[ok, () => onAnswer(true)], [no, () => onAnswer(false)], [hag, onHaggle], [say, onName], [less, () => onTurn(-1)], [more, () => onTurn(1)]]) { b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); f(); }); b.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); f(); } }); }
  // o: { title, text, yes, take: '40 €', haggle: true | false, talk: { ask: '60 €', firm } } or null
  return { root, get open() { return root.classList.contains('on'); },
    // show: tours can be asked for here; on: people ask
    toggle(show, on = true) { const k = `${show ? 1 : 0}${on ? 1 : 0}${t('fare.btn')}`; if (k === shown) return; shown = k; sw.classList.toggle('on', !!show); sw.classList.toggle('off', !on); word.textContent = t('fare.btn'); sw.setAttribute('aria-pressed', String(!!on)); sw.setAttribute('aria-label', t('fare.setting')); sw.title = isPhone ? '' : t('fare.setting'); },
    set(o) {
    const k = o ? `${o.title}|${o.text}|${o.yes}|${o.take}|${o.haggle}|${o.talk ? o.talk.ask + o.talk.firm : ''}` : ''; if (k === key) return; key = k; root.classList.toggle('on', !!o); document.body.classList.toggle('asked', !!o); document.body.classList.toggle('haggle', !!(o && o.talk)); if (!o) return;
    root.classList.toggle('yes', !!o.yes); title.textContent = o.title; text.textContent = o.text; root.classList.toggle('talk', !!o.talk);
    ok.textContent = t('fare.yes') + (o.take ? ' ' + o.take.replace(/\s/g, '\u00a0') : '') + (isPhone ? '' : ' (Y)'); no.textContent = t(o.take ? 'fare.nope' : 'fare.no'); hag.textContent = t('fare.haggle'); hag.style.display = o.haggle && !o.talk ? '' : 'none'; say.style.display = o.talk ? '' : 'none';
    if (o.talk) { price.textContent = o.talk.ask; say.textContent = t(o.talk.firm ? 'fare.firm' : 'fare.name'); }
  } };
}
