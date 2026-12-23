// The line of a walk on foot (src/game/walks.js): where to, how far, one button and a cross. It looks like the line of a story (storyUi.js) and stands under it
// when both are up.
import { t } from '../i18n.js';

const CSS = /* css */ `
.sb.wk { z-index: 42; } .sb.wk .n { min-width: 118px; } .sb.wk .sg { font-size: 19px; }
body.sb-on .sb.wk { top: 66px; } body.wk-on .ft-shop { top: 64px; } body.sb-on.wk-on .ft-shop { top: 122px; } body.wk-on .ft-say, body.wk-on .ph-toast { top: 44%; }
`;
export function createWalkUi({ onMain, onClose }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const mk = (tag, parent, cls = '') => { const e = document.createElement(tag); if (cls) e.className = cls; parent.appendChild(e); return e; }, put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  const bar = mk('div', document.body, 'sb wk'), row = mk('div', bar, 'r'), sign = mk('div', row, 'sg'), text = mk('div', row, 'n'), title = mk('b', text), sub = mk('span', text), main = mk('button', row, 'main'), hide = mk('button', row, 'ic'); hide.textContent = '✕'; bar.setAttribute('role', 'status'); let on = false;
  for (const [b, f] of [[main, onMain], [hide, onClose]]) { b.type = 'button'; b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); f(); }); }
  return {
    // q: null or { sign, title, sub, main: the words on the big button or null }
    set(q) {
      if (on !== !!q) { on = !!q; bar.classList.toggle('on', on); document.body.classList.toggle('wk-on', on); if (on) hide.setAttribute('aria-label', t('wk.hide')); } if (!q) return;
      put(sign, q.sign); put(title, q.title); put(sub, q.sub); put(main, q.main || ''); main.style.display = q.main ? '' : 'none';
    },
  };
}
