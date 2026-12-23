// The stories of the town in the ride (0.60.0): offers the story of what he is beside, finds what his finger is on, opens the card or reads aloud, and keeps
// what he has found. The things and their places: stories.js; the line on the screen and the album: ui/storyUi.js; the signs in the city: storyMarks.js; the
// voice: audio/narrator.js; the card: ui/placeDetail.js. Nothing here stops the ride except the card and the album.
import * as THREE from 'three';
import { t, getLang } from '../i18n.js';
import { loadSetting, saveSetting } from '../settings.js';
import { Stories, NEAR, TAP, sentences } from './stories.js';
import { Agenda } from './agenda.js';
import { StoryMarks } from './storyMarks.js';
import { Narrator } from '../audio/narrator.js';
import { createStoryUi } from '../ui/storyUi.js';
import { iconOf } from '../ui/placeIcons.js';

export const PRIZE = { one: 5, group: 50 };   // €: for a story read or heard at its place, for a whole group of them
const SLOW = 40, FAST = 47, KEEP = 12, HERE = 70, SIGNS = { drive: 85, foot: 55, room: 16 };   // km/h; s a tapped story stays; m from the thing that count as "there"; m from which the signs are drawn
const SIGHTS = ['castle', 'mercado', 'luceros', 'santaMaria', 'postiguet', 'explanada', 'townHall', 'rambla', 'canalejas', 'plazaDeToros'];   // the signs on the map of a poster column, the first ones if two are too near
const GONE = { out: 60, room: 7, held: 90 }, NEXT = 1.2;   // m: he has left the thing a story is about, outside and in a room; he has gone on since he stopped the voice; s beside another thing before its story is offered under the one that is told
const REST = { stop: 3, go: 8, after: 1 };   // km/h, km/h, s: the small stories (stories.js, minor) are offered to one who walks, and in the tuk-tuk only after it has stood for a moment

// g: { scene, camera, version, city, groundY, when ('navidad' or ''), day (a fixed date for the posters, or null), hang(faces, world): puts them on the columns, or null, spec(), monuments, foot, phys, isPhone, setPaused, flash, buzz, earn, sound(name), whisper(on), showOnMap(x, z), page(open) }
export function createStoryBook(g) {
  let S = null, agenda = null, world = null, cur = null, how = '', until = 0, left = null, wait = 0, beside = 0, time = 0, live = null, after = null, nowNear = null, room = null, still = 0, next = null, kept = false, held = null; const found = new Set(loadSetting('stories.found', []) || []), v3 = new THREE.Vector3(), eye = new THREE.Vector3(), ray = new THREE.Vector3(), marks = new StoryMarks(g.scene);
  const get = (f) => fetch(`data/${f}?v=${g.version}`).then((r) => (r.ok ? r.json() : null)).catch(() => null), text = (id) => { const q = S.text(id, getLang(), (g.spec() || {}).places); if (q) q.found = found.has(id); return q; };
  const ready = Promise.all([get('stories.json'), get('stories-map.json'), get('stories-voice.json'), g.hang && get('events.json')]).then(([data, map, voice, events]) => {
    if (!data || !map) return null; if (events) agenda = new Agenda(events, g.day); S = new Stories({ live: agenda && ((s, lang) => ({ ...agenda.text(lang, t), album: t('ag.k.' + s.id) })), data, map, when: g.when, spec: g.spec(), places: g.city.tour ? g.city.tour.places : {}, buildings: g.city.buildings, monuments: g.monuments, H: g.groundY }); S.clips = voice && voice.clips; if (S.missing.length) console.warn('stories:', S.missing.join('; ')); world = { city: g.city, pins: SIGHTS.map((id) => S.byId.get(id)).filter(Boolean).map((s) => [...s.at, s.icon]) }; if (agenda) g.hang(agenda.faces(), world); return S;
  });

  const talker = new Narrator({ onChange: () => { const mute = talker.on && talker.state.voice === 'text'; g.whisper(talker.on && !talker.state.paused && !mute); if (mute && !told0) { told0 = true; g.flash(t(talker.sound === false ? 'sto.soundOn' : 'sto.noVoice'), 5); } draw(); if (card.onVoice) card.onVoice(); }, onEnd: (id) => { find(id); if (follow && follow.id === id && follow.lines.length) { const { lines, lang } = follow; follow = null; talker.play({ id, lang, lines }); return; } after = { id, until: time + 9, long: heardLong }; draw(); } }); let heardLong = false, follow = null, told0 = false;
  const ui = createStoryUi({ isPhone: g.isPhone, setPaused: g.setPaused, onRead: () => offered() && read(offered()), onListen: () => offered() && listen(offered()), onHold: () => (talker.state && talker.state.paused ? talker.resume() : talker.pause()), onStop: () => { talker.stop(); next = null; drop(); }, onMore: () => { if (after) listen(after.id, true); }, onClose: drop, onPick: (id) => read(id) });
  const card = {};

  // the story on the line with "read" and "listen": while another one is told, only the one of the next place
  const offered = () => (live && live.shut ? null : talker.on ? next : cur);
  function drop() { if (next) { left = next; next = null; draw(); return; } left = cur; cur = null; how = ''; after = null; draw(); }
  function draw() {
    const on = !!(S && live), id = offered(), q = on && id ? text(id) : null, told = on && talker.on ? text(talker.id) : null, own = talker.sound !== null && talker.on, inCard = own && card.slot ? card.slot() : null; ui.room(own && !inCard); talker.slot(own ? inCard || ui.slot : null);
    ui.set({ offer: q, more: !!(after && after.id === id && !after.long && q && q.long.length), talk: told && { ...talker.state, q: told, how: talker.told, button: talker.sound === false } });
  }
  // the metres from him to a story; 0 in the same room
  const away = (s) => (s.room ? (room && room.id === s.room ? 0 : 1e9) : S.distance(s, me().x, me().z)), me = () => (g.foot.on ? g.foot : g.phys);
  // read or heard where it stands: the tick, the money, and more for a whole group
  function find(id) {
    const s = S && S.byId.get(id); if (!s || found.has(id) || away(s) > HERE) return; found.add(id); saveSetting('stories.found', [...found]); const all = S.group(s.group), n = all.filter((q) => found.has(q.id)).length, whole = n === all.length; g.earn(PRIZE.one + (whole ? PRIZE.group : 0)); g.sound(whole ? 'combo' : 'gate.exact'); g.buzz(whole ? 80 : 30);
    g.flash(whole ? t('sto.whole', { g: t('sto.g.' + s.group), v: PRIZE.one + PRIZE.group }) : t('sto.found', { v: PRIZE.one, g: t('sto.g.' + s.group), n, m: all.length }), whole ? 5 : 3, '#6fe06f');
  }
  // part: false the short text, true the long one, 'all' both (the card); a recording holds the short text only
  function listen(id, part = false) {
    const q = text(id); if (!q) return; after = null; next = null; heardLong = !!part; cur = id; if (how !== 'near') { how = 'tap'; until = time + KEEP; } const rest = part ? [...q.long, q.look, q.legend].filter(Boolean).flatMap(sentences) : [], clip = part === true ? null : q.clip; follow = clip && part ? { id, lang: q.lang, lines: rest } : null;
    talker.play({ id, lang: q.lang, lines: part === true ? rest : clip || !part ? q.say : [...q.say, ...rest], clip, spoken: part === true ? null : q.spoken }); g.buzz(12);
  }
  function read(place) { const id = S && S.of(place), q = id && text(id); if (!q) return; if (talker.on && talker.id !== id) talker.stop(); if (how === 'tap' && cur !== id) { cur = null; how = ''; } g.page(q); find(id); }   // the line of the game does not stay on a story he has left for another one
  // the neighbours of a story in its group, for the arrows of the card
  function step(id, d) { const s = S.byId.get(id), all = S.group(s.group), q = all[(all.indexOf(s) + d + all.length) % all.length]; return q && q !== s ? q.id : null; }

  // the camera as numbers: where the finger points, and where a point of the city is on the screen
  function view(px, py) {
    g.camera.getWorldPosition(eye); ray.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(g.camera).sub(eye).normalize(); const inv = g.camera.matrixWorldInverse;
    return { px, py, eye: [eye.x, eye.y, eye.z], ray: [ray.x, ray.y, ray.z], ground: g.groundY(me().x, me().z), see: (x, y, z) => { if (v3.set(x, y, z).applyMatrix4(inv).z > -0.3) return null; v3.applyMatrix4(g.camera.projectionMatrix); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; } };
  }
  // a sign that would be above the screen (he is close, the phone lies on its side) slides down along the thing, under the line with the name
  const LOW = () => Math.min(122, innerHeight * 0.4), row = (x, y, z) => { if (v3.set(x, y, z).applyMatrix4(g.camera.matrixWorldInverse).z > -0.3) return null; return (1 - v3.applyMatrix4(g.camera.projectionMatrix).y) / 2 * innerHeight; };
  function lift(q, dt, at = q.at, hi = q.signY, lo = q.ground + 1.3) { const a = row(at[0], hi, at[1]), b = a == null ? null : row(at[0], lo, at[1]), want = a == null || b == null || a >= LOW() || b - a < 1 ? hi : hi - Math.min(1, (LOW() - a) / (b - a)) * (hi - lo); q.shown = q.shown == null || Math.abs(q.shown - want) > 6 ? want : q.shown + (want - q.shown) * Math.min(1, dt * 7); return q.shown; }
  const spot = () => (room ? { id: room.id, at: room.made.at, y: room.made.y, me: [me().x, me().z] } : null);
  let signs = [];
  function tap(px, py) {
    if (!S || !live) return false; const r = S.pick(view(px, py), signs, spot());
    if (r && r.story) { const id = r.story.id; if (talker.on && talker.id !== id) talker.stop(); after = null; left = null; cur = id; how = nowNear === id && !live.quiet ? 'near' : 'tap'; until = time + KEEP; g.buzz(12); g.sound('gate.ok'); draw(); return true; }
    if (r && r.house && r.t < TAP.house && live.kmh < SLOW) { let best = null, bd = 400; for (const s of S.list) { if (s.room || found.has(s.id)) continue; const d = Math.hypot(s.at[0] - me().x, s.at[1] - me().z); if (d < bd) { bd = d; best = s; } } if (best) { const q = text(best.id); g.flash(t('sto.none', { v: `${best.icon || '📍'} ${q.name}`, n: Math.max(5, Math.round(bd / 5) * 5) }), 3.2); } }
    return false;
  }
  // s: null (the title, VR, a pause of the mode) or { quiet: only by a tap, low: the top of the screen is taken, kmh, held: another card is up, shut: the card of a stop is up, it opens the story itself }
  function frame(dt, s) {
    time += dt; if (!S) return; if (!s) { if (live) { live = null; talker.stop(); cur = next = null; how = ''; after = null; draw(); marks.hide(); signs = []; } return; }
    const fresh = !live; live = s; const inside = g.foot.on && g.foot.inside; room = inside && inside.made ? inside : null;
    if ((wait -= dt) <= 0) {
      wait = 0.15; const foot = g.foot.on, slow = s.kmh < (cur && how === 'near' ? FAST : SLOW); let who = { x: me().x, z: me().z, dir: foot ? g.foot.cam.yaw : g.phys.heading };
      still = foot ? REST.after : s.kmh < REST.stop ? still + 0.15 : s.kmh > REST.go ? 0 : still; const all = still >= REST.after;
      if (room) { const [e, v] = room.made.local(who.x, who.z), d = room.door; who = { room: room.id, e, v, dir: Math.atan2(d.nx, d.nz) - who.dir }; }
      const near = s.held || (!foot && !slow) ? null : S.near(who, room ? NEAR.room : foot ? NEAR.foot : NEAR.drive, nowNear && S.byId.get(nowNear), all); if ((near && near.id) !== nowNear) beside = 0; nowNear = near ? near.id : null; beside += 0.15; if (left && nowNear !== left) left = null;
      // the story he hears is about a thing he has left: beside another one its story is offered as well; and one he has stopped and walked away from does not stay on the screen
      const tale = talker.on ? S.byId.get(talker.id) : null, gone = !!tale && (tale.room ? !room || room.id !== tale.room || Math.hypot(tale.e - who.e, tale.v - who.v) > GONE.room : S.distance(tale, me().x, me().z) > GONE.out);
      next = gone && nowNear && nowNear !== talker.id && nowNear !== left && !s.quiet && !s.low && all && beside > NEXT && !S.byId.get(nowNear).minor ? nowNear : null;
      if (!tale || !talker.state.paused) held = null; else if (!held) held = [me().x, me().z]; else if (gone && Math.hypot(held[0] - me().x, held[1] - me().z) > GONE.held) { talker.stop(); cur = null; how = ''; }
      if (how === 'tap' && time > until && !talker.on) { cur = null; how = ''; } if (how === 'near' && !talker.on && (nowNear !== cur || s.quiet)) { cur = null; how = ''; } if (!cur && nowNear && nowNear !== left && !s.quiet) { cur = nowNear; how = 'near'; } if (after && time > after.until) after = null;
      if (!talker.on && how === 'near' && beside > 0.9 && !after && !found.has(cur) && (foot || !S.byId.get(cur).minor) && loadSetting('stories.auto', false) === true && told !== cur) { told = cur; listen(cur); }   // the guide who talks by himself
      // the signs: the nearest things ahead, a small one only from half as far; the one that is offered always
      const far = room ? SIGNS.room : foot ? SIGNS.foot : SIGNS.drive, list = []; if (loadSetting('stories.marks', true) !== false && !s.quiet) for (const q of S.list) { if ((q.room || null) !== (who.room || null) || (q.minor && !all && q.id !== cur)) continue; const dx = q.room ? q.e - who.e : q.at[0] - who.x, dz = q.room ? q.v - who.v : q.at[1] - who.z, d = Math.hypot(dx, dz) * (q.minor ? 1.8 : 1); if (d > far) continue; const to = q.room ? Math.atan2(dx, dz) : Math.atan2(-dx, -dz); if (q.id === cur || q.id === next || d < 6 || Math.cos(to - who.dir) > 0.1) list.push([q.id === cur || q.id === next ? -1 : d, q]); }
      signs = list.sort((a, b) => a[0] - b[0]).slice(0, 6).map((x) => x[1]); draw();
    } else if (fresh) draw();
    marks.update(dt, g.camera, signs.map((q) => { const place = (q.place || q.picture) && (g.spec() || {}).places[q.place || q.picture], o = { id: q.id, sign: q.icon, img: place && place.icon ? iconOf(place) : null, found: found.has(q.id), small: q.minor }; if (q.room) { const at = room.made.at(q.e, q.v), y = room.made.y, hi = y + q.y + q.h + 0.15; q.mark = [at[0], lift(q, dt, at, hi, Math.min(hi, y + 1.7)), at[1]]; return { ...o, x: at[0], y: q.mark[1], z: at[1], d: 6 }; } return { ...o, x: q.at[0], y: lift(q, dt), z: q.at[1], d: Math.hypot(q.at[0] - me().x, q.at[1] - me().z) }; }), next || cur, room ? 1 : 0);
  }
  let told = null;
  function album(group = null) {
    if (!S) return; const row = (s) => { const q = text(s.id), d = s.room ? null : S.distance(s, me().x, me().z); return { id: s.id, name: q.album || q.name, title: q.title, sub: q.sub, icon: q.icon, sign: q.sign, found: q.found, away: d == null ? '' : d < 1000 ? t('sto.away', { n: Math.max(5, Math.round(d / 5) * 5) }) : t('sto.awayKm', { n: (d / 1000).toFixed(1) }) }; };
    ui.album({ found: S.list.filter((s) => found.has(s.id)).length, total: S.list.length, groups: S.groups.map((id) => { const all = S.group(id); return { id, found: all.filter((s) => found.has(s.id)).length, items: all.map(row) }; }) }, group);
  }
  addEventListener('tuktuk-lang', () => { talker.stop(); draw(); });
  return {
    ready, tap, frame, read, listen, album, step, ui, found, talker, card,
    get data() { return S; }, get agenda() { return agenda; }, get world() { return world; }, get texts() { return S && { stories: [...S.texts.values()] }; }, get near() { return nowNear; }, get current() { return talker.id || cur; }, text: (id) => (S && S.of(id) ? text(S.of(id)) : null),
    key(code) { const id = next || talker.id || cur; if (code === 'KeyV' && talker.on && !next) { talker.stop(); return true; } if (!id) return false; if (code === 'KeyB') read(id); else if (code === 'KeyV') listen(id); else return false; return true; },
    // the pause menu: the voice stops with the game and goes on with it, unless he had stopped it himself
    hold() { kept = talker.on && !talker.state.paused; talker.pause(); }, goOn() { if (kept) talker.resume(); kept = false; }, stop() { talker.stop(); }, seen: find,
    offer(id) { if (!S || !S.of(id)) return false; let s = S.byId.get(S.of(id)); if (s.room && !room) s = S.outside(s); if (!s) return false; cur = s.id; how = 'tap'; until = time + KEEP * 2; left = null; draw(); return true; },
    halt: (id, fits, open) => (S ? S.stop(id, g.city.roads, fits, open) : null), middle: (id) => (S ? S.middle(id) : null),
    signOf(id) { const s = S && S.byId.get(S.of(id) || id); return s ? s.icon || '' : ''; },   // the small picture character of a place
    // the pins of the full map: { id, x, z, sign, small, found, title }
    pins: () => (S ? S.list.filter((s) => !s.room && !s.place && !(s.picture && ((g.spec() || {}).places[s.picture] || {}).icon)).map((s) => ({ id: s.id, x: s.at[0], z: s.at[1], sign: s.icon, small: s.minor, found: found.has(s.id), title: text(s.id).name })) : []),
  };
}
