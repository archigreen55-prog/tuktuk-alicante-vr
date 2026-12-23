// The card of people who want a tour (0.48.0): it comes in from the side, "take", "not now" or, since 0.54.0, "let us talk about the price". On the left, beside the map: the people themselves stand on the right-hand pavement and must stay in view, and can be tapped too.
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
`;

export function createOfferUi({ onAnswer, onHaggle, onTurn, onName, isPhone }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const mk = (tag, parent, cls = '') => { const e = document.createElement(tag); e.className = cls; parent.appendChild(e); return e; };
  const root = mk('div', document.body, 'of'), title = mk('b', root), text = mk('p', root), num = mk('div', root, 'r n'), less = mk('button', num), price = mk('output', num), more = mk('button', num), row = mk('div', root, 'r'), say = mk('button', row, 'say'), ok = mk('button', row, 'ok'), hag = mk('button', row), no = mk('button', row, 'x'); let key = '';
  root.setAttribute('role', 'status'); root.addEventListener('contextmenu', (e) => e.preventDefault());
  // pointerdown, not click: the other thumb is on the steering, and a click may never come for a second finger
  less.textContent = '−'; more.textContent = '+';
  for (const [b, f] of [[ok, () => onAnswer(true)], [no, () => onAnswer(false)], [hag, onHaggle], [say, onName], [less, () => onTurn(-1)], [more, () => onTurn(1)]]) { b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); f(); }); b.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); f(); } }); }
  // o: { title, text, yes, take: '40 €', haggle: true | false, talk: { ask: '60 €', firm } } or null
  return { root, get open() { return root.classList.contains('on'); }, set(o) {
    const k = o ? `${o.title}|${o.text}|${o.yes}|${o.take}|${o.haggle}|${o.talk ? o.talk.ask + o.talk.firm : ''}` : ''; if (k === key) return; key = k; root.classList.toggle('on', !!o); document.body.classList.toggle('asked', !!o); document.body.classList.toggle('haggle', !!(o && o.talk)); if (!o) return;
    root.classList.toggle('yes', !!o.yes); title.textContent = o.title; text.textContent = o.text; root.classList.toggle('talk', !!o.talk);
    ok.textContent = t('fare.yes') + (o.take ? ' ' + o.take.replace(/\s/g, '\u00a0') : '') + (isPhone ? '' : ' (Y)'); no.textContent = t(o.take ? 'fare.nope' : 'fare.no'); hag.textContent = t('fare.haggle'); hag.style.display = o.haggle && !o.talk ? '' : 'none'; say.style.display = o.talk ? '' : 'none';
    if (o.talk) { price.textContent = o.talk.ask; say.textContent = t(o.talk.firm ? 'fare.firm' : 'fare.name'); }
  } };
}
