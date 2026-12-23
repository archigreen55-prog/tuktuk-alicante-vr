// The card of people who want a tour (0.48.0): it comes in from the side, "take" or "not now". On the left, beside the map: the people themselves stand on the right-hand pavement and must stay in view, and can be tapped too.
import { t } from '../i18n.js';

const CSS = /* css */ `
.of { position: fixed; z-index: 42; top: 112px; left: calc(max(8px, env(safe-area-inset-left)) + 126px); width: 214px; box-sizing: border-box; padding: 6px 9px 8px; border-radius: 16px; background: rgba(16, 22, 28, .86); border: 2px solid #ffd166;
  color: #fff; font-family: system-ui, sans-serif; opacity: 0; visibility: hidden; transform: translateX(-40px); transition: transform .22s ease-out, opacity .22s, visibility 0s .22s; pointer-events: none; -webkit-user-select: none; user-select: none; }
.of.on { opacity: 1; visibility: visible; transform: none; transition: transform .22s ease-out, opacity .22s; pointer-events: auto; }
.of b { display: block; font-size: 16px; line-height: 1.2; } .of p { margin: 1px 0 6px; font-size: 13px; line-height: 1.25; opacity: .9; } .of.yes p { margin-bottom: 0; }
.of .r { display: flex; gap: 8px; } .of.yes .r { display: none; }
.of button { flex: 1; min-height: 44px; padding: 4px 6px; border-radius: 12px; border: 2px solid rgba(255, 255, 255, .45); background: rgba(255, 255, 255, .08); color: #fff; font: 800 15px system-ui, sans-serif; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.of button.ok { background: #58d68d; border-color: #58d68d; color: #10261a; } .of button:active { filter: brightness(1.25); }
@media (prefers-reduced-motion: reduce) { .of, .of.on { transition: none; } }
`;

export function createOfferUi({ onAnswer, isPhone }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const mk = (tag, parent, cls = '') => { const e = document.createElement(tag); e.className = cls; parent.appendChild(e); return e; };
  const root = mk('div', document.body, 'of'), title = mk('b', root), text = mk('p', root), row = mk('div', root, 'r'), ok = mk('button', row, 'ok'), no = mk('button', row); let key = '';
  root.setAttribute('role', 'status'); root.addEventListener('contextmenu', (e) => e.preventDefault());
  // pointerdown, not click: the other thumb is on the steering, and a click may never come for a second finger
  for (const [b, v] of [[ok, true], [no, false]]) { b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); onAnswer(v); }); b.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); onAnswer(v); } }); }
  // o: { title, text, yes } or null
  return { root, set(o) {
    const k = o ? `${o.title}|${o.text}|${o.yes}` : ''; if (k === key) return; key = k; root.classList.toggle('on', !!o); if (!o) return;
    root.classList.toggle('yes', !!o.yes); title.textContent = o.title; text.textContent = o.text; ok.textContent = t('fare.yes') + (isPhone ? '' : ' (Y)'); no.textContent = t('fare.no');
  } };
}
