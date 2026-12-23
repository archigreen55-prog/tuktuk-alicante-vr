// The line of a walk on foot (src/game/walks.js): where to, how far, one button and a cross. It looks like the line of a story (storyUi.js) and stands under it
// when both are up (topColumn.js); then a walk that is already on is only a narrow strip: two cards would hide the street on a low phone screen.
import { t } from '../i18n.js';
import { inColumn, place } from './topColumn.js';

const CSS = /* css */ `
.sb.wk { z-index: 42; } .sb.wk .n { min-width: 118px; } .sb.wk .sg { font-size: 19px; }
body.sb-on .sb.wk:not(.big) { padding: 0 0 0 9px; border-radius: 17px; } body.sb-on .sb.wk:not(.big) .r { gap: 4px; } body.sb-on .sb.wk:not(.big) .sg { width: 24px; height: 24px; border: 0; background: none; font-size: 17px; }
body.sb-on .sb.wk:not(.big) .n { display: flex; align-items: baseline; gap: 8px; } body.sb-on .sb.wk:not(.big) .n b { flex: 0 1 auto; min-width: 0; font-size: 14px; } body.sb-on .sb.wk:not(.big) .n span { flex: none; font-size: 13px; }
body.sb-on .sb.wk:not(.big) .ic { position: relative; min-height: 34px; border: 0; background: none; font-size: 15px; } body.sb-on .sb.wk:not(.big) .ic::after { content: ''; position: absolute; inset: 0 0 -10px; }   /* the finger still has 44 px */
`;
export function createWalkUi({ onMain, onClose }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const mk = (tag, parent, cls = '') => { const e = document.createElement(tag); if (cls) e.className = cls; parent.appendChild(e); return e; }, put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  const bar = mk('div', document.body, 'sb wk'), row = mk('div', bar, 'r'), sign = mk('div', row, 'sg'), text = mk('div', row, 'n'), title = mk('b', text), sub = mk('span', text), main = mk('button', row, 'main'), hide = mk('button', row, 'ic'); hide.textContent = '✕'; bar.setAttribute('role', 'status'); let on = false;
  for (const [b, f] of [[main, onMain], [hide, onClose]]) { b.type = 'button'; b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); f(); }); }
  inColumn(bar, 3, () => on);
  return {
    // q: null or { sign, title, sub, main: the words on the big button or null }
    set(q) {
      if (on !== !!q) { on = !!q; bar.classList.toggle('on', on); place(); if (on) hide.setAttribute('aria-label', t('wk.hide')); } if (!q) return;
      put(sign, q.sign); put(title, q.title); put(sub, q.sub); put(main, q.main || ''); main.style.display = q.main ? '' : 'none'; bar.classList.toggle('big', !!q.main);
    },
  };
}
