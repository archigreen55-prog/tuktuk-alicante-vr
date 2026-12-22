// The settings as one panel for the title screen and the pause menu (0.33.0): rows gathered into groups, switches instead of tick boxes, the choices as
// buttons side by side instead of lists. A row: { label (key), group, check | options, get, set } (phoneUi.js defs, main.js pcDefs).
import { t } from '../i18n.js';

const CSS = `
.sp { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-items: start; } .sp section { padding: 8px 14px 10px; border-radius: 14px; background: rgba(255, 255, 255, .05); } .sp .spc { display: grid; gap: 10px; }
.sp h3 { margin: 2px 0 4px; font: 800 13px/1.3 system-ui, sans-serif; letter-spacing: .04em; color: #ffd166; }
.sp .sr { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 46px; box-sizing: border-box; font: 500 15px/1.25 system-ui, sans-serif; color: #fff; } .sp .sr + .sr { border-top: 1px solid rgba(255, 255, 255, .08); } .sp .sr.wide { flex-wrap: wrap; padding: 7px 0; gap: 6px 10px; }
.sp button.sr { width: 100%; padding: 0; border: 0; background: none; text-align: left; cursor: pointer; touch-action: manipulation; border-radius: 10px; }
.sp .sw { flex: none; position: relative; width: 50px; height: 30px; border-radius: 15px; background: rgba(255, 255, 255, .2); transition: background .15s; } .sp .sw::after { content: ''; position: absolute; left: 3px; top: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform .15s; } .sp [aria-checked=true] .sw { background: #58d68d; } .sp [aria-checked=true] .sw::after { transform: translateX(20px); }
.sp .ch { display: flex; flex: 1 1 auto; justify-content: flex-end; padding: 3px; border-radius: 12px; background: rgba(0, 0, 0, .28); gap: 2px; } .sp .wide .ch { flex-basis: 100%; } .sp .ch button { flex: 1 1 auto; min-height: 36px; padding: 4px 10px; border: 0; border-radius: 9px; background: none; color: #cfe3f5; font: 600 14px/1.15 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; } .sp .ch button.on { background: #ffd166; color: #222; }
@media (orientation: portrait) { .sp { grid-template-columns: 1fr; } }
`;
export const GROUPS = ['drive', 'sound', 'picture', 'game', 'vr'];
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
let styled = false;

export function fillSettingsPanel(box, defs) {
  if (!styled) { styled = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
  box.textContent = ''; box.classList.add('sp'); const cols = [el('div', 'spc', null, box), el('div', 'spc', null, box)], high = [0, 0];
  for (const id of GROUPS) {
    const list = defs.filter((d) => d.group === id); if (!list.length) continue;
    const k = high[0] <= high[1] ? 0 : 1, s = el('section', null, null, cols[k]); el('h3', null, t('set.g.' + id), s); high[k] += 1;
    for (const d of list) {
      if (d.check) {
        const b = el('button', 'sr', t(d.label), s); b.type = 'button'; b.setAttribute('role', 'switch'); el('span', 'sw', null, b); const show = () => b.setAttribute('aria-checked', String(!!d.get())); show(); high[k] += 1;
        b.addEventListener('click', () => { d.set(!d.get()); show(); });
      } else {
        const opts = (typeof d.options === 'function' ? d.options() : d.options).filter((o) => !o[2]), wide = opts.map((o) => String(o[1])).join('').length + t(d.label).length > 34, r = el('div', `sr${wide ? ' wide' : ''}`, null, s); el('span', null, t(d.label), r); high[k] += wide ? 1.8 : 1;
        const c = el('div', 'ch', null, r); c.setAttribute('role', 'group'); c.setAttribute('aria-label', t(d.label)); const show = () => { for (const b of c.children) { const on = b.dataset.v === String(d.get()); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } };
        for (const [v, text] of opts) { const b = el('button', null, text, c); b.type = 'button'; b.dataset.v = v; b.addEventListener('click', () => { if (String(d.get()) !== String(v)) d.set(v); show(); }); } show();
      }
    }
  }
}
