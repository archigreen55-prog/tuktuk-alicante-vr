// The landing page (tools/landing): the language, the wiper, the ticket and its message, the way into the game. Nothing is stored and nothing is sent but what the guest
// himself sends from his WhatsApp; the numbers of visitors go to the counter as sums of the day (server/count.js).
const D = JSON.parse(document.getElementById('data').textContent), $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const query = new URLSearchParams(location.search), atHome = D.home !== false && /^\/(es|en|de|uk)?$/.test(location.pathname);   // on the address of the game itself: / and /es
const game = query.get('game'), from = game === null ? 'page' : game === '1' ? '' : game;   // he comes out of the game (sitePage in src/config.js): the card that has led him there, or '1' for none
let lang = root.lang;
const t = (key, v = {}) => String((D.text[lang] || D.text.en)[key] ?? key).replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');

// ---- the language: every text of the page has its key
const PLAY = D.play || (atHome ? '/play' : '../');
const playHref = (extra) => { const q = new URLSearchParams(extra); q.set('lang', lang); if (atHome && from) q.set('from', from); return `${PLAY}?${q}`; };
function speak(l, byHand = false) {
  if (!D.text[l]) return; lang = root.lang = l;
  for (const e of $$('[data-t]')) e.textContent = t(e.dataset.t, D.who);
  for (const e of $$('[data-a]')) { const [name, key] = e.dataset.a.split(/:(.*)/); e.setAttribute(name, t(key)); }
  for (const e of $$('[data-n]')) e.textContent = D.places[e.dataset.n][l][0];
  for (const e of $$('[data-f]')) e.textContent = D.places[e.dataset.f][l][1];
  for (const e of $$('[data-play]')) e.href = playHref(e.dataset.play);
  document.title = t('doc.title'); $('.lang span').textContent = D.langs[l]; $('.lang select').value = l;
  if (byHand && atHome) history.replaceState(null, '', `/${l}${location.search}${location.hash}`);
  ticket();
}
$('.lang select').addEventListener('change', (e) => speak(e.target.value, true));

// ---- the wiper: the ray from the foot of the glass parts the photograph (left) from the game (right); angle in degrees from upright
const glass = $('#glass'), photo = $('.true', glass), knob = $('.knob', glass), END = 80;
let angle = 0, sweep = 0;
function wipe(a) {
  angle = Math.max(-END, Math.min(END, a)); const w = glass.clientWidth, h = glass.clientHeight, k = Math.tan(angle * Math.PI / 180), x = w / 2 + h * k, pc = (px, py) => `${(px / w * 100).toFixed(2)}% ${(py / h * 100).toFixed(2)}%`;
  const at = x > w ? [pc(w, h - w / 2 / k), '100% 0', '0 0'] : x < 0 ? [pc(0, h + w / 2 / k)] : [pc(x, 0), '0 0'];
  photo.style.clipPath = `polygon(50% 100%, ${at.join(', ')}, 0 100%)`; glass.style.setProperty('--a', `${angle.toFixed(2)}deg`);
  knob.setAttribute('aria-valuenow', Math.round((angle + END) / END * 50)); $('.side.a').classList.toggle('off', x < w * .34); $('.side.b').classList.toggle('off', x > w * .74);
}
const point = (e) => { cancelAnimationFrame(sweep); const r = glass.getBoundingClientRect(); wipe(Math.atan2(e.clientX - r.left - r.width / 2, Math.max(r.bottom - e.clientY, r.height * .3)) * 180 / Math.PI); };
let grip = null;   // a finger that goes down the page is not for the wiper: it takes hold only after a move to the side
glass.addEventListener('pointerdown', (e) => { if (e.button) return; grip = { x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' }; glass.setPointerCapture(e.pointerId); if (grip.on) point(e); });
glass.addEventListener('pointermove', (e) => { if (!grip || !glass.hasPointerCapture(e.pointerId)) return; const dx = Math.abs(e.clientX - grip.x), dy = Math.abs(e.clientY - grip.y); if (!grip.on && dx > 6 && dx > dy) grip.on = true; if (grip.on) point(e); });
for (const end of ['pointerup', 'pointercancel']) glass.addEventListener(end, () => { grip = null; });
glass.addEventListener('click', (e) => { if (e.detail) point(e); });
knob.addEventListener('keydown', (e) => { const d = { ArrowLeft: -6, ArrowDown: -6, ArrowRight: 6, ArrowUp: 6, Home: -999, End: 999 }[e.key]; if (!d) return; e.preventDefault(); cancelAnimationFrame(sweep); wipe(angle + d); });
addEventListener('resize', () => wipe(angle));
const REST = 7, START = -72; wipe(calm ? REST : START);
// once, when both pictures are there: the game, one stroke of the wiper, and the real street is behind it
if (!calm) Promise.all($$('.shot', glass).map((i) => i.decode())).then(() => {
  const path = [[0, START], [.5, START], [1.4, 66], [2.2, REST]], from = performance.now(), ease = (x) => x * x * (3 - 2 * x);
  const step = (now) => { const s = Math.max(0, (now - from) / 1000), i = path.findIndex(([at]) => at > s); if (i < 0) return wipe(REST); const [a, p] = path[i - 1] || path[0], [b, q] = path[i]; wipe(p + (q - p) * ease((s - a) / (b - a || 1))); sweep = requestAnimationFrame(step); };
  sweep = requestAnimationFrame(step);
}).catch(() => wipe(REST));

// ---- the roof: the way into the game stays at hand once the big button is gone, and the fringe swings with the road
new IntersectionObserver(([e]) => { const past = !e.isIntersecting && e.boundingClientRect.top < 100; root.classList.toggle('past', past); $('#go').tabIndex = past ? 0 : -1; }, { rootMargin: '-60px 0px 0px' }).observe($('.dash .play'));
if (!calm) {
  let last = scrollY, sway = 0, speed = 0, run = false; const fringe = $('.fringe');
  const swing = () => { speed = (speed - sway * .09) * .9; sway += speed; fringe.style.setProperty('--sway', `${sway.toFixed(2)}deg`); if (Math.abs(sway) + Math.abs(speed) > .05) requestAnimationFrame(swing); else { run = false; fringe.style.setProperty('--sway', '0deg'); } };
  addEventListener('scroll', () => { speed += Math.max(-2.4, Math.min(2.4, (last - scrollY) * .03)); last = scrollY; if (!run) { run = true; requestAnimationFrame(swing); } }, { passive: true });
}

// ---- the film: only while it is seen, and never on a connection that is being spared
const film = $('video'), hold = $('#hold'), spare = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
let stopped = calm || spare;
const roll = (seen) => { hold.setAttribute('aria-pressed', stopped); if (seen && !stopped) { if (!film.src) film.src = film.dataset.src; film.play().catch(() => {}); } else film.pause(); };
new IntersectionObserver(([e]) => { film.seen = e.isIntersecting; roll(film.seen); }, { threshold: .35 }).observe(film);
hold.addEventListener('click', () => { stopped = !stopped; roll(true); });

// ---- the ticket: what is marked goes into the message, nothing has to be
const picked = [], ask = {}, form = $('#tour');
const names = {};   // places of the game beyond the eight of the page, in Spanish: fetched only for a guest who comes with them
const real = (id) => (D.places[id] ? D.places[id].real : names[id]), nameOf = (id, l) => (D.places[id] ? D.places[id][l][0] : names[id]);
const dayOf = (v) => { const d = new Date(); if (v === '1') d.setDate(d.getDate() + 1); return v === 'date' ? new Date(`${ask.date}T12:00`) : d; };
const dated = (l, long) => dayOf(ask.day).toLocaleDateString({ en: 'en-GB', uk: 'uk-UA' }[l] || l, long ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'numeric' });
function message(l) {
  const w = (key, v) => String(D.text[l][key]).replace('{v}', v), out = [w('m.hi', D.name)];
  if (picked.length) out.push(`${w('m.see')}: ${picked.map(real).join(', ')}`);
  const day = ask.day && [ask.day === '0' ? `${w('t.today').toLowerCase()}, ${dated(l)}` : ask.day === '1' ? `${w('t.tomorrow').toLowerCase()}, ${dated(l)}` : dated(l, true), ask.when && w(`t.${ask.when}`).toLowerCase()].filter(Boolean).join(', ');
  if (day || ask.when) out.push(`${w('m.day')}: ${day || w(`t.${ask.when}`).toLowerCase()}`);
  if (ask.long) out.push(`${w('m.long')}: ${w(`t.${ask.long}`)}`);
  if (ask.people) out.push(`${w('m.people')}: ${ask.people}`);
  return out;
}
function ticket() {
  if (!form) return;
  for (const p of $$('.place')) $('.pick', p).setAttribute('aria-pressed', picked.includes(p.dataset.id));
  $('#none').hidden = picked.length > 0;
  $('#chips').replaceChildren(...picked.map((id) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = nameOf(id, lang); b.setAttribute('aria-label', t('t.drop', { v: nameOf(id, lang) })); b.addEventListener('click', () => { toggle(id); const next = $('#chips button') || $('#tour .opt'); if (next) next.focus({ preventScroll: true }); }); li.append(b); return li; }));
  for (const g of $$('[data-ask]')) for (const o of $$('.opt', g)) { const on = ask[g.dataset.ask] === o.dataset.v; if (o.tagName === 'BUTTON') o.setAttribute('aria-pressed', on); else o.classList.toggle('on', on); }
  $('#dateText').textContent = ask.day === 'date' ? dated(lang, true) : t('t.date');
  const mine = message(lang).join('\n'), es = lang === 'es' ? '' : message('es').join('\n'), href = `https://wa.me/${D.phone}?text=${encodeURIComponent((es ? `${mine}\n\n${es}` : mine).replace(/\u2011/g, '-'))}`;
  $('#mine').textContent = mine; $('#theirs').textContent = es; $('#send').href = $('#barGo').href = href; $('#barT').textContent = picked.length ? t('b.n', { v: picked.length }) : t('t.h');
}
function toggle(id) { const i = picked.indexOf(id); if (i < 0) picked.push(id); else picked.splice(i, 1); count('ask'); ticket(); }
if (form) {
  for (const p of $$('.place')) $('.pick', p).addEventListener('click', () => toggle(p.dataset.id));
  for (const g of $$('[data-ask]')) g.addEventListener('click', (e) => { const o = e.target.closest('button.opt'); if (!o) return; ask[g.dataset.ask] = ask[g.dataset.ask] === o.dataset.v ? undefined : o.dataset.v; count('ask'); ticket(); });
  const date = $('#date'), iso = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); date.min = iso(new Date()); date.max = iso(new Date(Date.now() + 366 * 864e5));
  date.addEventListener('change', () => { ask.date = date.value; ask.day = date.value ? 'date' : undefined; count('ask'); ticket(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  for (const a of [$('#send'), $('#barGo')]) a.addEventListener('click', () => count('book'));
  // the bar with WhatsApp: beside the places and the ticket, until its own button is on the screen
  let near = false, own = false; const bar = () => $('#bar').classList.toggle('on', near && !own);
  new IntersectionObserver(([e]) => { near = e.isIntersecting; bar(); }, { rootMargin: '-35% 0px -35% 0px' }).observe($('.trip'));
  new IntersectionObserver(([e]) => { own = e.isIntersecting; bar(); }).observe($('#send'));
  // from the game: ?see=mercado,townHall, the places he asks about on the way
  const see = (query.get('see') || '').split(',').filter((id) => /^[\w-]{2,40}$/.test(id)).slice(0, 12), take = () => { for (const id of see) if (real(id) && !picked.includes(id)) picked.push(id); const n = $('#rp'); if (picked.length) n.dataset.t = 'r.came'; speak(lang); };
  if (see.length) (see.every((id) => D.places[id]) ? Promise.resolve() : fetch(D.names).then((r) => r.json()).then((o) => Object.assign(names, o))).catch(() => {}).then(take);
}

// ---- the counter: the page was opened by a new guest, the ticket was opened out of the game or begun here, WhatsApp was opened; only sums of the day, as in the game (src/count.js)
// Not counted: robots and the owner's own devices, as there
const sent = new Set(), owner = () => { try { return localStorage.getItem('tuktuk.editor') === 'true'; } catch { return false; } };
function count(e) {
  if (!D.count || !atHome || navigator.webdriver || owner() || sent.has(e)) return; sent.add(e);
  const text = JSON.stringify({ e, from }); if (!(navigator.sendBeacon && navigator.sendBeacon(D.count, text))) fetch(D.count, { method: 'POST', body: text, keepalive: true, mode: 'no-cors' }).catch(() => {});
}
if (game === null) count('page'); else if (form && location.hash === '#tour') count('ask');

if (root.dataset.own) speak(root.dataset.own); else speak(lang);
root.style.visibility = '';
