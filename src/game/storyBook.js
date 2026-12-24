// The stories of the town in the ride (0.60.0): offers the story of what he looks at or is beside, finds what his finger is on, opens the card or reads aloud, and
// keeps what he has found. The things and their places: stories.js; the line on the screen and the album: ui/storyUi.js; the signs in the city: storyMarks.js; the
// frame round the chosen thing: ui/aim.js; how often a place speaks to one who drives: calm.js; the voice: audio/narrator.js; the card: ui/placeDetail.js. The round bell on the
// screen (0.87.0) switches all of it off that comes by itself: the line, the frame and the signs; a tap still opens a story. Nothing here stops the ride except the card and the album.
import * as THREE from 'three';
import { t, getLang } from '../i18n.js';
import { loadSetting, saveSetting } from '../settings.js';
import { Stories, NEAR, GAZE, TAP, sentences } from './stories.js';
import { Agenda } from './agenda.js';
import { Calm } from './calm.js';
import { StoryMarks } from './storyMarks.js';
import { saw } from './seen.js';
import { Narrator } from '../audio/narrator.js';
import { createStoryUi } from '../ui/storyUi.js';
import { createAim } from '../ui/aim.js';
import { iconOf } from '../ui/placeIcons.js';

export const PRIZE = { one: 5, group: 50 };   // €: for a story read or heard at its place, for a whole group of them
const SLOW = 40, FAST = 47, KEEP = 12, HERE = 70, SIGNS = { drive: 85, foot: 55, room: 16 };   // km/h; s a tapped story stays; m from the thing that count as "there"; m from which the signs are drawn
const SIGHTS = ['castle', 'mercado', 'luceros', 'santaMaria', 'postiguet', 'explanada', 'townHall', 'rambla', 'canalejas', 'plazaDeToros'];   // the signs on the map of a poster column, the first ones if two are too near
const GONE = { out: 60, room: 7, held: 90 }, NEXT = 1.2;   // m: he has left the thing a story is about, outside and in a room; he has gone on since he stopped the voice; s beside another thing before its story is offered under the one that is told
// The aim goes over to what he looks at (stories.js, aim). lead: s another thing must have been the best one before it is chosen; stay: s a chosen one stays at least; what he has chosen himself, by a tap
// or with the arrow, stays until he turns away (turn, rad), looks at it and then at another thing, or goes on (move, m), at least `held` s, never farther than `lost`, m; again: s before a story he has put away is offered once more, and nothing else is until he has turned (rest, rad) or gone on (step, m);
// slow: km/h, up to it a tap on the chosen thing opens the card
const AIM = { lead: { foot: 0.3, drive: 0.6 }, stay: { foot: 0, drive: 2 }, turn: 0.49, move: { foot: 8, drive: 25 }, held: { foot: 1.5, drive: 8, offer: 10 }, lost: 60, again: 25, rest: 0.2, step: { foot: 3, drive: 12 }, slow: 12, hints: 4 }, BELL = 4;   // BELL: the offer on the go with which the bell is explained, once on a device
const REST = { stop: 3, go: 8, after: 1 };   // km/h, km/h, s: the small stories (stories.js, minor) are offered to one who walks, and in the tuk-tuk only after it has stood for a moment

// g: { scene, camera, version, city, groundY, when ('navidad' or ''), day (a fixed date for the posters, or null), hang(faces, world): puts them on the columns, or null, spec(), monuments, foot, phys, isPhone, setPaused, flash, buzz, earn, sound(name), whisper(on), showOnMap(x, z), page(open) }
export function createStoryBook(g) {
  let S = null, agenda = null, world = null, cur = null, how = '', until = 0, left = null, wait = 0, beside = 0, time = 0, live = null, after = null, nowNear = null, room = null, still = 0, next = null, kept = false, held = null; let around = [], pick = null, lead = null, leadAt = 0, since = 0, taught = +loadSetting('stories.aimed', 0) || 0, arrow = +loadSetting('stories.arrow', 0) || 0, hintAt = 0, hinted = null, calm = new Calm(), hints = loadSetting('stories.hints', true) !== false, offers = 0, going = false; const found = new Set(loadSetting('stories.found', []) || []), v3 = new THREE.Vector3(), eye = new THREE.Vector3(), ray = new THREE.Vector3(), marks = new StoryMarks(g.scene);
  const get = (f) => fetch(`data/${f}?v=${g.version}`).then((r) => (r.ok ? r.json() : null)).catch(() => null), text = (id) => { const q = S.text(id, getLang(), (g.spec() || {}).places); if (q) q.found = found.has(id); return q; };
  const ready = Promise.all([get('stories.json'), get('stories-map.json'), get('stories-voice.json'), g.hang && get('events.json')]).then(([data, map, voice, events]) => {
    if (!data || !map) return null; if (events) agenda = new Agenda(events, g.day); S = new Stories({ live: agenda && ((s, lang) => ({ ...agenda.text(lang, t), album: t('ag.k.' + s.id) })), data, map, when: g.when, spec: g.spec(), places: g.city.tour ? g.city.tour.places : {}, buildings: g.city.buildings, walls: g.city.walls, monuments: g.monuments, H: g.groundY }); S.clips = voice && voice.clips; if (S.missing.length) console.warn('stories:', S.missing.join('; ')); world = { city: g.city, pins: SIGHTS.map((id) => S.byId.get(id)).filter(Boolean).map((s) => [...s.at, s.icon]) }; if (agenda) g.hang(agenda.faces(), world); return S;
  });

  const talker = new Narrator({ onChange: () => { const mute = talker.on && talker.state.voice === 'text'; g.whisper(talker.on && !talker.state.paused && !mute); if (mute && !told0) { told0 = true; g.flash(t(talker.sound === false ? 'sto.soundOn' : 'sto.noVoice'), 5); } draw(); if (card.onVoice) card.onVoice(); }, onEnd: (id) => { find(id); if (follow && follow.id === id && follow.lines.length) { const { lines, lang } = follow; follow = null; talker.play({ id, lang, lines }); return; } after = { id, until: time + 9, long: heardLong }; draw(); } }); let heardLong = false, follow = null, told0 = false;
  const ui = createStoryUi({ isPhone: g.isPhone, setPaused: g.setPaused, onRead: () => offered() && read(offered()), onListen: () => offered() && listen(offered()), onHold: () => (talker.state && talker.state.paused ? talker.resume() : talker.pause()), onStop: () => { talker.stop(); next = null; drop(); }, onMore: () => { if (after) listen(after.id, true); }, onClose: drop, onNext: () => turn(1), onPick: (id) => read(id), onBell: () => setHints(!hints) });
  const card = {}, aim = createAim();

  // the story on the line with "read" and "listen": while another one is told, only the one of the next place
  const offered = () => (live && live.shut ? null : talker.on ? next : cur);
  function drop() { if (going) { calm.hush(time); nowNear = null; } const away = (id) => { left = id && { id, at: time, rest: true, yaw: null, x: me().x, z: me().z }; }; if (next) { away(next); next = null; draw(); return; } away(cur); cur = null; how = ''; after = pick = null; draw(); }
  function draw() {
    const on = !!(S && live), id = offered(), q = on && id ? text(id) : null, told = on && talker.on ? text(talker.id) : null, own = talker.sound !== null && talker.on, inCard = own && card.slot ? card.slot() : null; ui.room(own && !inCard); talker.slot(own ? inCard || ui.slot : null);
    ui.set({ offer: q, others: !!q && !talker.on && time - many < 1, more: !!(after && after.id === id && !after.long && q && q.long.length), talk: told && { ...talker.state, q: told, how: talker.told, button: talker.sound === false } });
  }
  // the metres from him to a story; 0 in the same room
  const away = (s) => (s.room ? (room && room.id === s.room ? 0 : 1e9) : S.distance(s, me().x, me().z)), me = () => (g.foot.on ? g.foot : g.phys);
  // read or heard where it stands: the tick, the money, and more for a whole group
  function find(id) {
    const s = S && S.byId.get(id); if (!s) return; if (!s.live) saw(((s.room && S.outside(s)) || s).id); if (found.has(id) || away(s) > HERE) return; found.add(id); saveSetting('stories.found', [...found]); const all = S.group(s.group), n = all.filter((q) => found.has(q.id)).length, whole = n === all.length; g.earn(PRIZE.one + (whole ? PRIZE.group : 0)); g.sound(whole ? 'combo' : 'gate.exact'); g.buzz(whole ? 80 : 30);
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

  // the camera as numbers: where the finger points (or the middle of the screen), and where a point of the city is on the screen
  function view(px = innerWidth / 2, py = innerHeight / 2) {
    g.camera.getWorldPosition(eye); const m = g.camera.matrixWorld.elements, l = Math.hypot(m[0], m[2]) || 1; ray.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(g.camera).sub(eye).normalize(); const inv = g.camera.matrixWorldInverse;
    return { px, py, w: innerWidth, h: innerHeight, f: innerHeight / 2 / Math.tan(g.camera.fov * Math.PI / 360), right: [m[0] / l, m[2] / l], eye: [eye.x, eye.y, eye.z], ray: [ray.x, ray.y, ray.z], ground: g.groundY(me().x, me().z), see: (x, y, z) => { if (v3.set(x, y, z).applyMatrix4(inv).z > -0.3) return null; v3.applyMatrix4(g.camera.projectionMatrix); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; } };
  }
  // a sign that would be above the screen (he is close, the phone lies on its side) slides down along the thing, under the line with the name
  const LOW = () => Math.min(122, innerHeight * 0.4), row = (x, y, z) => { if (v3.set(x, y, z).applyMatrix4(g.camera.matrixWorldInverse).z > -0.3) return null; return (1 - v3.applyMatrix4(g.camera.projectionMatrix).y) / 2 * innerHeight; };
  function lift(q, dt, at = q.at, hi = q.signY, lo = q.ground + 1.3) { const a = row(at[0], hi, at[1]), b = a == null ? null : row(at[0], lo, at[1]), want = a == null || b == null || a >= LOW() || b - a < 1 ? hi : hi - Math.min(1, (LOW() - a) / (b - a)) * (hi - lo); q.shown = q.shown == null || Math.abs(q.shown - want) > 6 ? want : q.shown + (want - q.shown) * Math.min(1, dt * 7); return q.shown; }
  const spot = () => (room ? { id: room.id, at: room.made.at, y: room.made.y, me: [me().x, me().z] } : null);
  let signs = [], mark = null, many = 0;
  // the things the arrow goes through: those on the screen from the left to the right, then the street or the square he is in
  function sights() { const mid = (q) => (q.f ? (q.f.x0 + q.f.x1) / 2 : 1e6); return around.filter((q) => q.f || (q.s.wide && q.d === 0) || q.s.id === cur).sort((a, b) => mid(a) - mid(b)); }
  // he has chosen a thing himself
  function choose(id) { if (talker.on && talker.id !== id) talker.stop(); after = left = null; cur = id; how = 'tap'; until = time + KEEP; pick = { id, at: time, held: 0, yaw: null, x: me().x, z: me().z }; wait = 0; g.buzz(12); g.sound('tap'); draw(); }
  function turn(d) { const all = talker.on ? [] : sights(), i = all.findIndex((q) => q.s.id === cur); if (all.length < 2) return false; choose(all[(i + d + all.length) % all.length].s.id); if (arrow < 9) saveSetting('stories.arrow', arrow = 9); return true; }
  function tap(px, py) {
    if (!S || !live) return false; const r = S.pick(view(px, py), signs, spot()), told = talker.on && talker.id, id = r && r.story ? r.story.id : aim.over(px, py) ? offered() || told : null;
    if (id && (id === offered() || id === told) && (g.foot.on || live.kmh < AIM.slow)) { if (taught < 9) saveSetting('stories.aimed', taught = 9); g.buzz(12); read(id); return true; }   // it is chosen already
    if (id) { choose(id); return true; }
    if (r && r.house && r.t < TAP.house && live.kmh < SLOW) { let best = null, bd = 400; for (const s of S.list) { if (s.room || found.has(s.id)) continue; const d = Math.hypot(s.at[0] - me().x, s.at[1] - me().z); if (d < bd) { bd = d; best = s; } } if (best) { const q = text(best.id); g.flash(t('sto.none', { v: `${best.icon || '📍'} ${q.name}`, n: Math.max(5, Math.round(bd / 5) * 5) }), 3.2); } }
    return false;
  }
  // the bell: do the places speak by themselves? on: the one in front of him at once, so that he sees what it does
  function setHints(on, silent = false) { if (hints === on) return; hints = on; saveSetting('stories.hints', on); saveSetting('stories.bell', 1); offers = BELL + 1; calm = new Calm(); wait = 0; if (silent) return; g.buzz(12); if (on) g.sound('tap'); g.flash(t(on ? 'sto.hintsOn' : 'sto.hintsOff'), on ? 2.5 : 4.5); }
  // on the go: the offer that is up, or the first thing ahead that may be offered now (calm.js; the poster columns are one thing to it). free: nothing else has the line
  const as = (id) => (id && S.byId.get(id).live ? 'live' : id);
  function ride(free) {
    if (calm.now !== as(nowNear)) calm.set(as(nowNear), time); if (!free) return null; if (nowNear) return calm.holds(time, away(S.byId.get(nowNear))) ? nowNear : null; const guide = loadSetting('stories.auto', false) === true;
    const q = around.find((q) => !q.side && calm.allows(as(q.s.id), time, { sight: !!q.s.place, read: found.has(q.s.id), rest: !guide })); return q ? q.s.id : null;
  }
  // which of the things around him is the chosen one now (nowNear); v: the view; way: 'foot' or 'drive'; free: see ride(), null when the aim chooses freely
  function seek(v, way, free) {
    const has = (id) => around.find((q) => q.s.id === id), yaw = Math.atan2(v.ray[0], v.ray[2]), turned = (a) => Math.abs(Math.atan2(Math.sin(yaw - a), Math.cos(yaw - a))), gone = (q) => Math.hypot(me().x - q.x, me().z - q.z);
    if (left) { left.yaw ??= yaw; if (turned(left.yaw) > AIM.rest || gone(left) > AIM.step[way]) left.rest = false; if (!left.rest && time - left.at > AIM.again) left = null; else if (!left.rest) around = around.filter((q) => q.s.id !== left.id); }
    if (pick) {
      const q = has(pick.id), past = time - pick.at; if (pick.yaw == null && past > 0.5) pick.yaw = yaw;   // the camera may still be turning to the thing
      const at = !!q && q.looks < GAZE.free, o = around[0]; if (at) pick.met = true;   // once he has looked at it, a look at another thing is enough
      const off = (pick.yaw != null && turned(pick.yaw) > AIM.turn && !(q && q.looks < GAZE.cone)) || (pick.met && !at && !!o && !o.side && o.s.id !== pick.id && o.looks < GAZE.free), over = (time > until && (!q || gone(pick) > AIM.move[way])) || gone(pick) > AIM.lost;
      if (past > Math.max(pick.held, AIM.held[way]) && (off || over)) pick = null;
    }
    const own = pick && has(pick.id), best = own ? pick.id : free !== null ? ride(free) : around.length && !around[0].side ? around[0].s.id : null; if (best === nowNear) { lead = null; return; }
    if (best && !own && nowNear && has(nowNear)) { if (lead !== best) { lead = best; leadAt = time; } if (time - leadAt < AIM.lead[way] || time - since < AIM.stay[way]) return; }   // not at once: the eye only passes over many things
    nowNear = best; lead = null; since = time; beside = 0; if (!live.quiet) { calm.set(as(best), time); if (best && free && ++offers === BELL && !loadSetting('stories.bell', 0)) { saveSetting('stories.bell', 1); g.flash(t(g.isPhone ? 'sto.bellHint' : 'sto.bellKey'), 5); } }
  }
  // s: null (the title, VR, a pause of the mode) or { quiet: only by a tap, low: the top of the screen is taken, kmh, held: another card is up, shut: the card of a stop is up, it opens the story itself }
  function frame(dt, s) {
    time += dt; if (!S) return; if (!s) { if (live) { live = null; talker.stop(); cur = next = null; how = ''; after = pick = left = nowNear = mark = null; around = []; draw(); marks.hide(); signs = []; aim.set(null); ui.bell(false); } return; }
    const fresh = !live; live = s; ui.bell(!s.quiet, hints); if (!hints) s.quiet = true; const inside = g.foot.on && g.foot.inside; room = inside && inside.made ? inside : null; const v = view(), at = spot();
    if ((wait -= dt) <= 0) {
      wait = 0.15; const foot = g.foot.on, way = foot ? 'foot' : 'drive', slow = s.kmh < (cur && how === 'near' ? FAST : SLOW), fly = foot && !room && g.foot.walker.mode === 'fly', range = room ? NEAR.room : NEAR[way]; let who = { x: me().x, z: me().z, y: foot ? g.foot.walker.y : undefined, dir: foot ? g.foot.cam.yaw : g.phys.heading };
      still = foot ? REST.after : s.kmh < REST.stop ? still + 0.15 : s.kmh > REST.go ? 0 : still; const all = still >= REST.after; going = !all;
      if (room) { const [e, v] = room.made.local(who.x, who.z), d = room.door; who = { room: room.id, e, v, dir: Math.atan2(d.nx, d.nz) - who.dir }; }
      around = s.held || (!foot && !slow) ? [] : S.aim(who, v, { range, far: GAZE.far[room ? 'room' : fly ? 'air' : way], was: (nowNear && S.byId.get(nowNear)) || null, all, room: at }); for (const q of around) q.s.on = q.q;
      // the story he hears is about a thing he has left: beside another one its story is offered as well; and one he has stopped and walked away from does not stay on the screen
      const tale = talker.on ? S.byId.get(talker.id) : null, gone = !!tale && (tale.room ? !room || room.id !== tale.room || Math.hypot(tale.e - who.e, tale.v - who.v) > GONE.room : S.distance(tale, me().x, me().z) > GONE.out);
      seek(v, way, going && !s.quiet ? !s.held && slow && (!tale || gone) : null); beside += 0.15; const near = around.find((q) => q.s.id === nowNear), shut = !!left && left.rest;
      next = gone && nowNear && nowNear !== talker.id && !shut && !s.quiet && !s.low && all && beside > NEXT && !S.byId.get(nowNear).minor ? nowNear : null;
      if (!tale || !talker.state.paused) held = null; else if (!held) held = [me().x, me().z]; else if (gone && Math.hypot(held[0] - me().x, held[1] - me().z) > GONE.held) { talker.stop(); cur = null; how = ''; }
      if (after && time > after.until) after = null; const more = !!after && after.id === cur;   // "more" stays for its seconds, wherever he looks
      if (how === 'tap' && !talker.on && !more && (time > until || (!pick && nowNear && nowNear !== cur && !s.quiet))) { if (nowNear === cur && !s.quiet) how = 'near'; else { cur = null; how = ''; } } if (how === 'near' && !talker.on && (s.quiet || (nowNear !== cur && !more))) { cur = null; how = ''; } if (!cur && nowNear && !shut && !s.quiet) { cur = nowNear; how = 'near'; }
      if (!talker.on && how === 'near' && near && near.d <= range && beside > 0.9 && !after && !found.has(cur) && (foot || !S.byId.get(cur).minor) && loadSetting('stories.auto', false) === true && told !== cur) { told = cur; listen(cur); }   // the guide who talks by himself
      // the signs: the nearest things ahead, a small one only from half as far; the one that is offered always
      const far = room ? SIGNS.room : foot ? SIGNS.foot : SIGNS.drive, list = []; if (loadSetting('stories.marks', true) !== false && !s.quiet) for (const q of S.list) { if ((q.room || null) !== (who.room || null) || (q.minor && !all && q.id !== cur)) continue; const dx = q.room ? q.e - who.e : q.at[0] - who.x, dz = q.room ? q.v - who.v : q.at[1] - who.z, d = Math.hypot(dx, dz) * (q.minor ? 1.8 : 1); if (d > far) continue; const to = q.room ? Math.atan2(dx, dz) : Math.atan2(-dx, -dz); if (q.id === cur || q.id === next || d < 6 || Math.cos(to - who.dir) > 0.1) list.push([q.id === cur || q.id === next ? -1 : d, q]); }
      const old = signs; signs = list.sort((a, b) => a[0] - b[0]).slice(0, 6).map((x) => x[1]); for (const q of old) if (!signs.includes(q)) { q.hang = null; q.shift = 0; }
      // the frame: round the thing of the line; round the middle of the screen when he looks at the wall of its house and its sign is somewhere else
      const q = S.byId.get(next || cur), c = q && around.find((x) => x.s === q); mark = !q || s.shut || s.held || (q.room || null) !== (at ? at.id : null) || loadSetting('stories.marks', true) === false ? null : c ? (c.f ? { s: q, q: c.q || undefined } : c.looks ? null : { mid: true }) : !q.room && S.hidden(v, ...S.hung(q)) ? null : { s: q };
      if (sights().length > 1) many = time; draw();
    } else if (fresh) draw();
    const veil = (q, top) => q.id === (next || cur) && aim.on && !!mark && !mark.mid && q.hang[1] < top - 0.15;   // the sign came down into the thing itself, which has the frame now
    marks.update(dt, g.camera, signs.map((q) => { const place = (q.place || q.picture) && (g.spec() || {}).places[q.place || q.picture], o = { id: q.id, sign: q.icon, img: place && place.icon ? iconOf(place) : null, found: found.has(q.id), small: q.minor, of: q }; if (q.room) { const at = room.made.at(q.e, q.v), y = room.made.y, hi = y + q.y + q.h + 0.15; q.hang = [at[0], lift(q, dt, at, hi, Math.min(hi, y + 1.7)), at[1]]; return { ...o, x: at[0], y: q.hang[1], z: at[1], d: 6, veil: veil(q, hi - 0.15) }; }
      const one = q.on && q.on.sign, p = one ? [one[0], one[2]] : q.at; q.hang = [p[0], one ? lift(q, dt, p, one[1], q.on.y + 1.3) : lift(q, dt), p[1]]; return { ...o, x: p[0], y: q.hang[1], z: p[1], d: Math.hypot(p[0] - me().x, p[1] - me().z), veil: !!q.on && q.on.fig && !q.on.bare && veil(q, q.on.y + q.on.h) }; }), next || cur, room ? 1 : 0);
    // the frame and, for the first few times, the word that a tap opens the story
    const id = next || cur, f = !mark ? null : mark.mid ? { x0: v.w / 2 - 26, x1: v.w / 2 + 26, y0: v.h / 2 - 26, y1: v.h / 2 + 26 } : S.frame(mark.s, v, at, mark.q), tip = (taught < AIM.hints || hinted === id) && taught < 9 && id === offered() && (g.foot.on || s.kmh < AIM.slow) ? t(g.isPhone ? 'sto.tap' : 'sto.click') : '';
    if (aim.set(f, dt, id, found.has(id), tip) && tip) { if (hinted !== id) { hinted = id; hintAt = 0; } if (hintAt < 1.5 && (hintAt += dt) >= 1.5) saveSetting('stories.aimed', ++taught); }
    if (arrow < 2 && !arrowTold && g.foot.on && id && id === offered() && time - many < 0.2 && beside > 3) { arrowTold = true; saveSetting('stories.arrow', ++arrow); g.flash(t('sto.nextHint'), 4.5); }
  }
  let told = null, arrowTold = false;
  function album(group = null) {
    if (!S) return; const row = (s) => { const q = text(s.id), d = s.room ? null : S.distance(s, me().x, me().z); return { id: s.id, name: q.album || q.name, title: q.title, sub: q.sub, icon: q.icon, sign: q.sign, found: q.found, away: d == null ? '' : d < 1000 ? t('sto.away', { n: Math.max(5, Math.round(d / 5) * 5) }) : t('sto.awayKm', { n: (d / 1000).toFixed(1) }) }; };
    ui.album({ found: S.list.filter((s) => found.has(s.id)).length, total: S.list.length, groups: S.groups.map((id) => { const all = S.group(id); return { id, found: all.filter((s) => found.has(s.id)).length, items: all.map(row) }; }) }, group);
  }
  addEventListener('tuktuk-lang', () => { talker.stop(); draw(); });
  return {
    get hints() { return hints; }, setHints,
    ready, tap, frame, read, listen, album, step, ui, found, talker, card,
    get data() { return S; }, get agenda() { return agenda; }, get world() { return world; }, get texts() { return S && { stories: [...S.texts.values()] }; }, get near() { return nowNear; }, get around() { return around; }, get frameNow() { return aim.at; }, get current() { return talker.id || cur; }, text: (id) => (S && S.of(id) ? text(S.of(id)) : null),
    key(code) { if (code === 'KeyO') return !!live && turn(1); if (code === 'KeyI') { if (!live || !ui.bellUp) return false; setHints(!hints); return true; } const id = next || talker.id || cur; if (code === 'KeyV' && talker.on && !next) { talker.stop(); return true; } if (!id) return false; if (code === 'KeyB') read(id); else if (code === 'KeyV') listen(id); else return false; return true; },
    // the pause menu: the voice stops with the game and goes on with it, unless he had stopped it himself
    hold() { kept = talker.on && !talker.state.paused; talker.pause(); }, goOn() { if (kept) talker.resume(); kept = false; }, stop() { talker.stop(); }, seen: find,
    offer(id) { if (!S || !S.of(id)) return false; let s = S.byId.get(S.of(id)); if (s.room && !room) s = S.outside(s); if (!s) return false; cur = s.id; how = 'tap'; until = time + KEEP * 2; left = null; pick = { id: cur, at: time, held: AIM.held.offer, yaw: null, x: me().x, z: me().z }; draw(); return true; },
    halt: (id, fits, open) => (S ? S.stop(id, g.city.roads, fits, open) : null), middle: (id) => (S ? S.middle(id) : null),
    signOf(id) { const s = S && S.byId.get(S.of(id) || id); return s ? s.icon || '' : ''; },   // the small picture character of a place
    // the pins of the full map: { id, x, z, sign, small, found, title }
    pins: () => (S ? S.list.filter((s) => !s.room && !s.place && !(s.picture && ((g.spec() || {}).places[s.picture] || {}).icon)).map((s) => ({ id: s.id, x: s.at[0], z: s.at[1], sign: s.icon, small: s.minor, found: found.has(s.id), title: text(s.id).name })) : []),
  };
}
