// The common town on the screen: how many are here, the ready phrases, who is who, the invitation. There is no field to write in on purpose.
import { t } from '../i18n.js';
import { TOWN } from '../game/townRules.js';

const CSS = `
.tw { position: fixed; z-index: 43; left: calc(max(8px, env(safe-area-inset-left)) + 54px); top: 8px; display: none; gap: 8px; font-family: system-ui, sans-serif; } .tw.on { display: flex; }
.tw button { min-height: 44px; min-width: 48px; padding: 4px 13px; border-radius: 14px; border: 2px solid rgba(255, 255, 255, .4); background: rgba(16, 22, 28, .62); color: #fff; font: 800 16px system-ui, sans-serif; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; } .tw button.open { border-color: #ffd166; color: #ffd166; }
.tw-p { position: fixed; z-index: 44; left: calc(max(8px, env(safe-area-inset-left)) + 240px); top: 60px; display: none; width: min(440px, calc(100vw - 494px)); min-width: 280px; max-height: calc(100vh - 76px); overflow: auto; box-sizing: border-box; padding: 12px; border-radius: 16px; background: rgba(15, 30, 45, .96); color: #fff; font: 600 15px/1.3 system-ui, sans-serif; } .tw-p.on { display: block; }
.tw-p .say { display: grid; grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); gap: 8px; } .tw-p .all { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0 16px; } .tw-p button { min-height: 46px; padding: 6px 12px; border: 0; border-radius: 12px; background: rgba(255, 255, 255, .12); color: #fff; font: 700 15px system-ui, sans-serif; text-align: left; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.tw-p .row { display: flex; align-items: center; gap: 10px; min-height: 34px; } .tw-p .row i { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(255, 255, 255, .6); flex: none; } .tw-p .row span { flex: 1; } .tw-p .row small { color: #b9cadb; } .tw-p p { margin: 8px 0 0; font-weight: 500; font-size: 13px; color: #b9cadb; } .tw-p .inv { width: 100%; margin-top: 10px; text-align: center; background: #ffd166; color: #222; }
`;
// api: { say(i), invite() -> Promise<'shared' | 'copied' | link>, people() -> [{ name, color, me, bot, off, n }], canInvite }
export function createTownUi(api) {
  const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
  el('style', null, CSS, document.head); const bar = el('div', 'tw', null, document.body), who = el('button', null, '', bar), talk = el('button', null, '💬', bar), box = el('div', 'tw-p', null, document.body); let view = null;
  const show = (v) => { view = view === v ? null : v; draw(); };
  who.addEventListener('click', () => show('who')); talk.addEventListener('click', () => show('say'));
  addEventListener('pointerdown', (e) => { if (view && !box.contains(e.target) && !bar.contains(e.target)) { view = null; draw(); } }, { capture: true });
  function draw() {
    const list = api.people(); who.textContent = `👥 ${list.filter((p) => !p.off).length}`; who.setAttribute('aria-label', t('town.who')); talk.setAttribute('aria-label', t('town.talk')); who.classList.toggle('open', view === 'who'); talk.classList.toggle('open', view === 'say');
    box.classList.toggle('on', !!view); box.textContent = ''; if (!view) return;
    if (view === 'say') { const g = el('div', 'say', null, box); TOWN.say.forEach(([icon, id], i) => el('button', null, `${icon} ${t('town.say.' + id)}`, g).addEventListener('click', () => { api.say(i); view = null; draw(); })); return; }
    const all = el('div', 'all', null, box); for (const p of list) { const r = el('div', 'row', null, all); el('i', null, null, r).style.background = p.color; el('span', null, p.name, r); el('small', null, [p.me ? t('live.you') : '', p.off ? t('live.away') : '', p.n ? `✓ ${p.n}` : ''].filter(Boolean).join(' · '), r); }
    if (api.canInvite) { const b = el('button', 'inv', `📤 ${t('live.invite')}`, box), n = el('p', null, t('town.nick'), box); b.addEventListener('click', async () => { const k = await api.invite(); n.textContent = k === 'copied' ? t('live.copied') : k === 'shared' ? t('town.nick') : k; }); } else el('p', null, t('town.bots'), box);
  }
  addEventListener('tuktuk-lang', () => draw());
  return { show(on) { bar.classList.toggle('on', on); view = null; draw(); }, refresh: draw };
}
