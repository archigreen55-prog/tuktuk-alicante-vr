// The landing page (tools/landing): the language, the tuk-tuk who hosts it, the ten places as a photograph and in the game, the ticket and its message, the way into the game. Nothing is
// stored and nothing is sent but what the guest himself sends from his WhatsApp; the numbers of visitors go to the counter as sums of the day (server/count.js).
const D = JSON.parse(document.getElementById('data').textContent), $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, spare = !!navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
const query = new URLSearchParams(location.search), atHome = D.home !== false && /^\/(es|en|de|uk)?$/.test(location.pathname);   // on the address of the game itself: / and /es
const game = query.get('game'), from = game === null ? 'page' : game === '1' ? '' : game;   // he comes out of the game (sitePage in src/config.js): the card that has led him there, '1' for none, or 'google': he has read a page about a place or a ship (docs/pages.md)
let lang = root.lang;
const t = (key, v = {}) => String((D.text[lang] || D.text.en)[key] ?? key).replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');

// ---- who plays now and how many rides there have been, on the first picture (server/count.js, /now): asked when the page comes and once a minute while it is seen
let crowd = { now: 0, played: 0 };
function paintCrowd() {
  const box = $('#crowd'); if (!box) return; let any = false;
  for (const [e, key, n] of [[$('.now', box), 'crowd.now', crowd.now], [$('.all', box), 'crowd.played', crowd.played]]) { e.hidden = !(n > 0); any ||= n > 0; e.textContent = t(key, { n: String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f') }); }
  box.hidden = !any;
}
if (D.count) {
  const ask = () => { if (!document.hidden) fetch(D.count.replace(/count$/, 'now')).then((r) => r.json()).then((o) => { if (Number.isFinite(o.now) && Number.isFinite(o.played)) { crowd = o; paintCrowd(); } }).catch(() => {}); };
  ask(); setInterval(ask, 60e3); document.addEventListener('visibilitychange', ask);
}

// ---- the language: every text of the page has its key
const PLAY = D.play || (atHome ? '/play' : '../');
const playHref = (extra) => { const q = new URLSearchParams(extra); q.set('lang', lang); if (atHome && from) q.set('from', from); return `${PLAY}?${q}`; };
function speak(l, byHand = false) {
  if (!D.text[l]) return; lang = root.lang = l;
  for (const e of $$('[data-t]')) e.textContent = t(e.dataset.t, D.who);
  for (const e of $$('[data-a]')) { const [name, key] = e.dataset.a.split(/:(.*)/); e.setAttribute(name, t(key)); }
  for (const e of $$('[data-n]')) e.textContent = D.places[e.dataset.n][l];
  for (const e of $$('[data-l]')) e.setAttribute('aria-label', D.places[e.dataset.l][l]);
  for (const e of $$('[data-play]')) e.href = playHref(e.dataset.play);
  for (const e of $$('[data-about]')) e.href = D.about[e.dataset.about][l];
  document.title = t('doc.title'); $('.lang span').textContent = D.langs[l]; $('.lang select').value = l; titles(front, here); say(line.dataset.t); paintCrowd();
  if (byHand && atHome) history.replaceState(null, '', `/${l}${location.search}${location.hash}`);
  ticket();
}
$('.lang select').addEventListener('change', (e) => speak(e.target.value, true));

// ---- the tuk-tuks: every one of them lives while he is on the screen. A state of the face is that of tools/landing/tuk.js; the moods ease into one another
const cast = [], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pointer = { x: 0, y: 0, at: -9 }; let beat = 0, last = 0;
class Actor {
  constructor(el, mood) {
    Object.assign(this, { el, svg: $('.tuk', el), mood, now: { x: 0, y: 0, b: 1, t: 0, c: 0, g: 0, wink: 0 }, yaw: 0, seen: false, next: 1 + Math.random() * 2, shut: -9, y: 0, vy: 0, s: 1, vs: 0, lean: 0, thin: 1 });
    this.tuk = new Tuk.Live(this.svg); this.yaw = this.tuk.yaw; Object.assign(this.now, mood); cast.push(this);
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) wake(); }, { rootMargin: '40px' }).observe(el);
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { this.tuk.load(); o.disconnect(); } }, { rootMargin: '700px' }).observe(el);   // his pictures
  }
  hop(k = 1) { if (!calm && !this.y) { this.vy = 150 * k; this.vs -= 2.4 * k; } }
  blink(t = last / 1000) { this.shut = t; }
  step(t, dt) {
    const m = this.mood, n = this.now, k = 1 - Math.exp(-dt * 10), live = t - pointer.at < 2.5 && m.c !== 1, sway = m.sway ? Math.sin(t * (m.pace || 2.4)) * m.sway : 0;
    let x = (m.x || 0) + sway, y = m.y || 0;
    if (live) { const r = this.svg.getBoundingClientRect(); x = clamp((pointer.x - r.left - r.width / 2) / 260, -.62, .62); y = clamp((r.top + r.height * .25 - pointer.y) / 260, -.5, .5); }
    for (const [p, v] of [['x', x], ['y', y], ['b', m.b ?? 1], ['t', m.t || 0], ['c', m.c || 0], ['g', m.g || 0], ['wink', m.wink || 0]]) n[p] += (v - n[p]) * k;
    if (t > this.next) { this.blink(t); this.next = t + (Math.random() < .2 ? .32 : 1.8 + Math.random() * 3.4); }
    const u = (t - this.shut) / .21, lids = u < 0 || u > 1 ? 0 : u < .35 ? u / .35 : 1 - (u - .35) / .65;
    // the body: a hop, the squash on landing, a breath
    if (this.y || this.vy) { this.vy -= 620 * dt; this.y += this.vy * dt; if (this.y <= 0) { this.vs -= Math.min(4, -this.vy * .02); this.y = this.vy = 0; } }
    this.vs += ((m.tall || 1) - this.s) * 420 * dt; this.vs *= Math.exp(-dt * 11); this.s = clamp(this.s + this.vs * dt, .72, 1.3); this.thin += ((m.thin || 1) - this.thin) * k;
    const breath = 1 + .008 * Math.sin(t * (m.c === 1 ? 1.7 : 3.1)), shake = m.shake ? Math.sin(t * 61) * m.shake : 0;
    this.svg.style.transform = `translate(${shake.toFixed(2)}%,${(-this.y).toFixed(2)}%) rotate(${this.lean.toFixed(2)}deg) scale(${(this.thin / Math.sqrt(this.s)).toFixed(4)},${(this.s * breath).toFixed(4)})`;
    this.draw(Math.max(n.c, lids));
  }
  draw(c = this.now.c) { const n = this.now, yaw = this.mood.yaw ?? this.yaw; this.tuk.set({ yaw, x: n.x, y: n.y, b: n.b, t: n.t, g: n.g, cl: c, cr: Math.max(c, n.wink) }); }
}
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; beat = 0; let on = false;
  for (const a of cast) if (a.seen) { on = true; if (a.before) a.before(now / 1000, dt); a.step(now / 1000, dt); }
  if (on && !document.hidden) beat = requestAnimationFrame(tick);
}
function wake() { if (!beat && !calm) { last = performance.now(); beat = requestAnimationFrame(tick); } }
document.addEventListener('visibilitychange', wake);
addEventListener('pointermove', (e) => Object.assign(pointer, { x: e.clientX, y: e.clientY, at: performance.now() / 1000 }), { passive: true });
// a word that jumps out of him
function shout(el, text) { const b = $('b', el); b.textContent = text; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(el.off); el.off = setTimeout(() => { el.hidden = true; }, 1300); }

// ---- the first scene: he stands on the line between the photograph (left) and the game (right) and pulls it; the ten places come one after another until the guest takes him himself
const show = $('#show'), knob = $('#me'), line = $('#say span'), thumbs = $$('#ten button'), pairs = $$('.pair', show), me = new Actor(knob, { b: 1.2, t: -.1, y: .1 });
// how he plays every place: see Actor.step
const ACTS = {
  casaCarbonell: { c: .34, t: .16, b: .5, x: .3, y: .05 }, luceros: { b: 2.2, t: -.2, y: .2, shake: .7 }, mercado: { b: 1.5, t: -.1, y: .5, sway: .16, tall: 1.05 }, castle: { b: 1.9, t: -.12, y: .62, tall: 1.07 },
  sanFrancisco: { b: 2, t: -.22, y: .5, x: .34 }, santaMaria: { b: .7, t: .1, c: .2, sway: .5, pace: 3.4, y: .28 }, adivinador: { b: 1.4, wink: 1, y: .06 }, santacruzbarrio: { b: 2, t: -.3, thin: .78, tall: 1.06 },
  townHall: { b: 1.6, y: .3, tall: 1.08 }, explanada: { b: .5, t: .14, c: .16, y: -.42, sway: .34, pace: 5 },
};
let here = 0, front = pairs[0], turn = 0, X = .5, V = 0, goal = .5, held = false, alone = !calm && !spare, clock = -3.8, turned = 0, words = [], said = 0;
const place = () => thumbs[here].dataset.id, titles = (pair, i) => { const v = D.places[thumbs[i].dataset.id][lang]; $('.g', pair).alt = t('alt.game', { v }); $('.r', pair).alt = t('alt.real', { v }); };
function cut(x) { X = clamp(x, .03, .97); show.style.setProperty('--x', `${(X * 100).toFixed(2)}%`); knob.setAttribute('aria-valuenow', Math.round(X * 100)); show.classList.toggle('noreal', X < .2); show.classList.toggle('nogame', X > .8); show.classList.toggle('late', X > .56); }
function say(key) {
  line.dataset.t = key; line.textContent = t(key); if (calm) return;
  words = line.textContent.split(' ').map((w) => { const i = document.createElement('i'); i.textContent = w; return i; }); line.replaceChildren(...words.flatMap((w, i) => (i ? [' ', w] : [w]))); said = 0;
}
// the word he is saying now is yellow, as under the cartoons
function voice(dt) { if (!words.length) return; said += dt; let at = .12, i = -1; for (const w of words) { if (said < at) break; i++; at += .17 + w.textContent.length * .028; } words.forEach((w, k) => w.classList.toggle('on', k === i && said < at)); if (i === words.length - 1 && said >= at) words = []; }
const fill = (pair, i) => { const b = thumbs[i].dataset; titles(pair, i); return Promise.all([['.g', b.g], ['.r', b.r]].map(([c, set]) => { const img = $(c, pair); if (img.srcset !== set) img.srcset = set; return img.decode(); })); };
const ahead = new Set([0]), soon = (i) => { if (ahead.has(i)) return; ahead.add(i); for (const set of [thumbs[i].dataset.g, thumbs[i].dataset.r]) { const img = new Image(); img.sizes = $('.g', front).sizes; img.srcset = set; } };
async function visit(i) {
  const n = ++turn, back = pairs.find((p) => p !== front); await Promise.race([fill(back, i).catch(() => {}), new Promise((ok) => { setTimeout(ok, 6000); })]); if (n !== turn) return;
  front.classList.remove('on'); back.classList.add('on'); front = back; here = i; ahead.add(i);
  thumbs.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); $('#where').dataset.n = place(); $('#where').textContent = D.places[place()][lang];
  me.blink(); me.hop(.7); me.mood = ACTS[place()]; say(`s.${place()}`); clock = 0; if (calm) me.draw(); if (!spare) soon((i + 1) % thumbs.length);
}
const DRIVE = [[0, .5], [1.5, .16], [3.2, .84], [5.1, .5]], STAY = 6.8;
me.before = (t, dt) => {
  voice(dt);
  if (alone && !document.hidden) {
    const was = clock; clock += dt; if (was < 0 && clock >= 0) { me.mood = ACTS[place()]; say(`s.${place()}`); soon(1); }
    for (const [at, x] of DRIVE) if (was < at && clock >= at) goal = x;
    if (clock > STAY) { clock = -99; visit((here + 1) % thumbs.length); }
  }
  const k = held ? 420 : 24; V += ((goal - X) * k - V * 2 * Math.sqrt(k)) * dt; if (Math.abs(goal - X) + Math.abs(V) > .0006) cut(X + V * dt); else V = 0;
  const v = Math.abs(V), yaw = v > .3 ? 36 : v > .07 ? 18 : 0, to = Math.sign(V) * yaw; if (to !== me.yaw && t - turned > .07) { me.yaw = to; turned = t; }   // he turns to where he drives
  me.lean += (clamp(-V * 3.4, -5, 5) - me.lean) * (1 - Math.exp(-dt * 12)); if (v > .25 && !me.y) me.vy = 26 + v * 9;
};
const hands = () => { if (alone) { alone = false; me.mood = { b: 1.4, t: -.1, y: .1 }; } show.classList.add('met'); };
let grip = null;   // a finger that goes down the page is not for him: he follows it only after a move to the side
const drag = (e) => { const r = show.getBoundingClientRect(); held = true; goal = clamp((e.clientX - r.left) / r.width, .03, .97); if (calm) cut(goal); wake(); };
show.addEventListener('pointerdown', (e) => { if (e.button) return; grip = { x: e.clientX, y: e.clientY, on: false, him: !!e.target.closest('.me') }; show.setPointerCapture(e.pointerId); });
show.addEventListener('pointermove', (e) => { if (!grip) return; const dx = Math.abs(e.clientX - grip.x), dy = Math.abs(e.clientY - grip.y); if (!grip.on && dx > 6 && dx > dy) { grip.on = true; hands(); } if (grip.on) drag(e); });
show.addEventListener('pointerup', (e) => {
  if (!grip) return; const { on, him } = grip; grip = null; held = false; if (on) return; hands();
  if (him) { me.hop(); shout($('#wow'), t('beep')); visit((here + 1) % thumbs.length); } else { drag(e); held = false; }
});
show.addEventListener('pointercancel', () => { grip = null; held = false; });
knob.addEventListener('keydown', (e) => {
  const d = { ArrowLeft: -.08, ArrowDown: -.08, ArrowRight: .08, ArrowUp: .08, Home: -9, End: 9 }[e.key]; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hands(); visit((here + 1) % thumbs.length); }
  if (!d) return; e.preventDefault(); hands(); goal = clamp(goal + d, .03, .97); if (calm) cut(goal); wake();
});
thumbs.forEach((b, i) => b.addEventListener('click', () => { hands(); goal = .5; if (i !== here) visit(i); else me.hop(); if (calm) cut(.5); }));
setTimeout(() => me.hop(1.1), 450);

// ---- the way into the game stays at hand once the big button is gone
new IntersectionObserver(([e]) => { const past = !e.isIntersecting && e.boundingClientRect.top < 100; root.classList.toggle('past', past); $('#go').tabIndex = past ? 0 : -1; }, { rootMargin: '-60px 0px 0px' }).observe($('#yes'));

// ---- the ride on the phone: only while it is seen, and never on a connection that is being spared
const film = $('video'), hold = $('#hold');
let stopped = calm || spare;
const roll = (seen) => { hold.setAttribute('aria-pressed', stopped); $('.phone').classList.toggle('rolls', seen && !stopped); if (seen && !stopped) { if (!film.src) film.src = film.dataset.src; film.play().catch(() => {}); } else film.pause(); };
new IntersectionObserver(([e]) => { film.seen = e.isIntersecting; roll(film.seen); }, { threshold: .35 }).observe(film);
hold.addEventListener('click', () => { stopped = !stopped; roll(true); });

// ---- the others of him, further down
const MOODS = { self: { yaw: 36, x: .1, y: .06, b: 1.3, sway: .16, pace: 1.5 }, ride: { x: .1, y: .5, b: 1.7, t: -.08, sway: .12 }, tour: { yaw: -18, x: -.3, y: -.3, b: 1, sway: .14, pace: 1.3 }, think: { yaw: 18, x: .1, y: -.3, b: .9, c: .16, t: .08, sway: .2, pace: 1.1 }, sleep: { c: 1, b: -.2, t: -.12, y: -.2 }, bar: { b: 1.1 } };
const others = Object.fromEntries($$('[data-act]').map((e) => [e.dataset.act, new Actor(e, MOODS[e.dataset.act])]));
for (const d of $$('.asks details')) d.addEventListener('toggle', () => { if (d.open) { others.think.hop(.6); others.think.blink(); } });
{ const him = others.self, at = $('#self'); let n = 0, off = 0;   // his nose asks not to be pressed
  $('#nose').addEventListener('click', () => { him.mood = { yaw: 36, b: 2.3, t: -.2, g: .95, y: .1, shake: 1 }; him.hop(1.2); at.classList.add('met'); shout($('.wow', at), t(['beep', 'i.no.1', 'i.no.2'][n++ % 3])); clearTimeout(off); off = setTimeout(() => { him.mood = MOODS.self; }, 900); if (calm) { Object.assign(him.now, him.mood); him.draw(); } }); }
{ const him = others.sleep, bed = $('.bed'); let off = 0;   // he sleeps until someone touches him or the button
  const up = () => { bed.classList.add('up'); him.mood = { c: 0, b: 2.3, t: -.2, g: .9 }; him.hop(1.2); clearTimeout(off); off = setTimeout(() => { bed.classList.remove('up'); him.mood = MOODS.sleep; }, 4200); if (calm) { Object.assign(him.now, him.mood); him.draw(); } };
  bed.addEventListener('pointerenter', up); $('#sleeper').addEventListener('click', up); $('#wake').addEventListener('focus', up); }

// ---- the ticket: what is marked goes into the message, nothing has to be
const picked = [], ask = {}, form = $('#tour'), firms = D.firms || [];
// the length and the company make the price; the company of the message is the one marked, or the only one that does the length
const tourOf = (f, min) => f && f.tours.find((x) => x.min === min);
const able = () => (ask.long ? firms.filter((f) => !f.tours.length || tourOf(f, +ask.long)) : firms);
const chosen = () => (firms.length === 1 ? firms[0] : able().find((f) => String(firms.indexOf(f)) === ask.firm) || (ask.long && able().length === 1 ? able()[0] : null));
const length = (l, min) => D.text[l][`t.${min}`] || (min < 60 ? `${min} ${D.text[l]['t.min']}` : `${String(min / 60).replace('.', l === 'en' ? '.' : ',')} ${D.text[l]['t.hr']}`);
const money = (l, v) => (l === 'en' ? `€${v}` : `${v}\u00a0€`);
const price = (l) => { const x = ask.long && tourOf(chosen(), +ask.long); return x && x.price ? `${money(l, x.price)}${x.per ? ` ${D.text[l][`per.${x.per}`]}` : ''}` : ''; };
const names = {};   // places of the game beyond the ten of the page, in Spanish: fetched only for a guest who comes with them
const real = (id) => (D.places[id] ? D.places[id].real : names[id]), nameOf = (id, l) => (D.places[id] ? D.places[id][l] : names[id]);
const dayOf = (v) => { const d = new Date(); if (v === '1') d.setDate(d.getDate() + 1); return v === 'date' ? new Date(`${ask.date}T12:00`) : d; };
const dated = (l, long) => dayOf(ask.day).toLocaleDateString({ en: 'en-GB', uk: 'uk-UA' }[l] || l, long ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'numeric' });
function message(l) {
  const w = (key, v) => String(D.text[l][key]).replace('{v}', v), out = [w('m.hi', D.name)], f = chosen();
  if (f && firms.length > 1) out.push(`${w('m.firm')}: ${f.c}`);
  if (ask.long) out.push(`${w('m.long')}: ${length(l, +ask.long)}`);
  if (price(l)) out.push(`${w('m.price')}: ${price(l)}`);
  const day = ask.day && [ask.day === '0' ? `${w('t.today').toLowerCase()}, ${dated(l)}` : ask.day === '1' ? `${w('t.tomorrow').toLowerCase()}, ${dated(l)}` : dated(l, true), ask.when && w(`t.${ask.when}`).toLowerCase()].filter(Boolean).join(', ');
  if (day || ask.when) out.push(`${w('m.day')}: ${day || w(`t.${ask.when}`).toLowerCase()}`);
  if (ask.people) out.push(`${w('m.people')}: ${ask.people}`);
  if (picked.length) out.push(`${w('m.see')}: ${picked.map(real).join(', ')}`);
  return out;
}
// the lengths in the guest's language, the companies that offer the marked one, each with its price for it
function offers() {
  for (const o of $$('[data-ask="long"] .opt')) o.textContent = length(lang, +o.dataset.v);
  const wait = !ask.long && firms.length > 1 && firms.some((f) => f.tours.length), list = able(), f = chosen(), hint = $('#firmHint');
  if (hint) hint.hidden = !wait;
  for (const b of $$('.firm')) {
    const x = firms[b.dataset.f], tour = ask.long && tourOf(x, +ask.long), known = !!(tour && tour.price), sum = $('span', b);
    b.hidden = wait || !list.includes(x); b.setAttribute('aria-pressed', x === f);
    sum.textContent = known ? money(lang, tour.price) : ask.long ? t('t.price.firm') : ''; sum.classList.toggle('sum', known);
  }
  if (!$('#price')) return;
  const x = ask.long && tourOf(f, +ask.long), known = !!(x && x.price);
  $('#sum').textContent = known ? money(lang, x.price) : t(f && ask.long ? 't.price.firm' : 't.price.none'); $('#sum').classList.toggle('words', !known);
  $('#per').textContent = known && x.per ? t(`per.${x.per}`) : '';
}
function ticket() {
  if (!form) return;
  for (const p of $$('.place')) $('.pick', p).setAttribute('aria-pressed', picked.includes(p.dataset.id));
  $('#none').hidden = picked.length > 0;
  $('#chips').replaceChildren(...picked.map((id) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = nameOf(id, lang); b.setAttribute('aria-label', t('t.drop', { v: nameOf(id, lang) })); b.addEventListener('click', () => { toggle(id); const next = $('#chips button') || $('#tour .opt'); if (next) next.focus({ preventScroll: true }); }); li.append(b); return li; }));
  for (const g of $$('[data-ask]')) for (const o of $$('.opt', g)) { const on = ask[g.dataset.ask] === o.dataset.v; if (o.tagName === 'BUTTON') o.setAttribute('aria-pressed', on); else o.classList.toggle('on', on); }
  $('#dateText').textContent = ask.day === 'date' ? dated(lang, true) : t('t.date');
  offers();
  const f = chosen(), need = firms.length > 1 && !f;   // several companies and none yet: the message waits for one
  if (firms.length > 1) $('#who').textContent = f ? t('book.who', { c: f.c, n: f.n }) : t('a.5.many');
  const mine = message(lang).join('\n'), es = lang === 'es' ? '' : message('es').join('\n'), href = need ? '#firmAsk' : `https://wa.me/${(f || firms[0] || {}).phone || ''}?text=${encodeURIComponent((es ? `${mine}\n\n${es}` : mine).replace(/\u2011/g, '-').replace(/\u00a0/g, ' '))}`;
  $('#mine').textContent = mine; $('#theirs').textContent = es; $('#send').href = $('#barGo').href = href; $('#barT').textContent = price(lang) ? `${ask.long < 60 ? `${ask.long}\u00a0${t('t.min')}` : `${String(ask.long / 60).replace('.', lang === 'en' ? '.' : ',')}\u00a0${t('t.hr')}`}\u00a0· ${money(lang, tourOf(f, +ask.long).price)}` : picked.length ? t('b.n', { v: picked.length }) : t('t.h');
}
function toggle(id) {
  const i = picked.indexOf(id); if (i < 0) picked.push(id); else picked.splice(i, 1); count('ask'); ticket();
  for (const a of [others.tour, others.bar]) { a.hop(i < 0 ? .8 : .3); a.blink(); } shout($(others.tour.seen ? '#guide .wow' : '#bar .wow'), t(i < 0 ? `r.yes.${1 + (picked.length - 1) % 3}` : 'r.no'));
}
if (form) {
  for (const p of $$('.place')) $('.pick', p).addEventListener('click', () => toggle(p.dataset.id));
  for (const g of $$('[data-ask]')) g.addEventListener('click', (e) => { const o = e.target.closest('button.opt'); if (!o) return; ask[g.dataset.ask] = ask[g.dataset.ask] === o.dataset.v ? undefined : o.dataset.v; count('ask'); ticket(); });
  const date = $('#date'), iso = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); date.min = iso(new Date()); date.max = iso(new Date(Date.now() + 366 * 864e5));
  date.addEventListener('change', () => { ask.date = date.value; ask.day = date.value ? 'date' : undefined; count('ask'); ticket(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  for (const b of $$('.firm')) b.addEventListener('click', () => { ask.firm = b.dataset.f; count('ask'); ticket(); });
  // WhatsApp with no company marked leads to what is still to be marked
  for (const a of [$('#send'), $('#barGo')]) a.addEventListener('click', (e) => {
    if (firms.length < 2 || chosen()) return count('book');
    e.preventDefault(); const box = ask.long ? $('#firmAsk') : $('[data-ask="long"]').parentNode;
    box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); box.classList.add('nudge'); setTimeout(() => box.classList.remove('nudge'), 1800); $('.opt', box).focus({ preventScroll: true });
  });
  // the bar with WhatsApp: beside the places and the ticket, until its own button is on the screen
  let near = false, own = false; const bar = () => $('#bar').classList.toggle('on', near && !own);
  new IntersectionObserver(([e]) => { near = e.isIntersecting; bar(); }, { rootMargin: '-35% 0px -35% 0px' }).observe($('.trip'));
  new IntersectionObserver(([e]) => { own = e.isIntersecting; bar(); }).observe($('#send'));
  // from the game: ?see=mercado,townHall, the places he asks about on the way; from the page of a place the same, from the page of a ship ?day=2027-04-05
  const on = query.get('day') || ''; if (/^\d{4}-\d\d-\d\d$/.test(on) && on >= date.min && on <= date.max) { date.value = on; if (date.value) { ask.date = on; ask.day = 'date'; } }   // the field itself refuses a day that does not exist
  const see = (query.get('see') || '').split(',').filter((id) => /^[\w-]{2,40}$/.test(id)).slice(0, 12), take = () => { for (const id of see) if (real(id) && !picked.includes(id)) picked.push(id); const n = $('#rp'); if (picked.length && game !== null && from !== 'google') n.dataset.t = 'r.came'; speak(lang); };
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
