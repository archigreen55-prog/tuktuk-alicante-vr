// Full-screen map (phone: tap the minimap; PC: click the minimap or press M). The game is paused while it is open.
// Drawn from the city vectors on one canvas at the device pixel ratio (crisp text and lines), only while open and only
// when something changed: nothing runs while the map is closed. North is up.
//   pan: one finger / mouse drag     zoom: two-finger pinch / wheel / + - buttons / double tap     "до мене": back to the tuk-tuk
// The level editor (0.17.0, src/ui/levelEditor.js) works on this same map: openEditor(editor) hands it the pointer (drag of a point, taps) and two
// drawing hooks; the tour, the trail and the route are not drawn then.
// Layers: sea, parks, plazas, buildings (from 0.25 px/m), roads, the walked trail (grey), the planned rest of the tour
// (arrows show the direction), the way to the next target (orange), names of streets, the drawn places and the pins of the stories, the tuk-tuk.
// Since 0.60.0 it looks like the drawn map of the TukTuk OS site (mapLook.js), and a tap on a picture or a pin opens its story: onPick(id).
import { t } from '../i18n.js';
import { COL, drawNames, drawPictures, drawPins, drawStreets, hitAt, picture, streets, tiles } from './mapLook.js';

const ROAD_W = { primary: 12, primary_link: 7, secondary: 10, secondary_link: 7, tertiary: 8, tertiary_link: 6, residential: 6.5, unclassified: 6, living_street: 5, service: 4, pedestrian: 5, busway: 7 };
const MAX_SCALE = 3.2;          // px per metre
const BUILDINGS_FROM = 0.25;    // px per metre
const FIRST = ['castle', 'santaMaria', 'casaCarbonell', 'explanada', 'townHall', 'luceros', 'mercado', 'canalejas', 'plazaDeToros', 'marq', 'postiguet', 'sanFernando', 'teatroPrincipal', 'rambla'];   // where two pictures do not fit, the earlier one stays
const FONT = '700 14px system-ui, sans-serif';

const CSS = `
.fm { position: fixed; inset: 0; z-index: 92; display: none; background: #f6f1e7; touch-action: none; user-select: none; -webkit-user-select: none; font-family: system-ui, sans-serif; }
.fm canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
.fm button { position: absolute; border: 2px solid #2b2d42; background: rgba(255, 250, 240, .96); color: #2b2d42; font: 700 16px system-ui, sans-serif; border-radius: 12px; min-width: 48px; min-height: 48px; padding: 0 14px; box-shadow: 0 2px 8px rgba(0, 0, 0, .35); touch-action: manipulation; }
.fm button:active { background: #ffd166; }
.fm .fm-close { top: max(8px, env(safe-area-inset-top)); right: max(8px, env(safe-area-inset-right)); font-size: 24px; width: 52px; height: 52px; padding: 0; }
.fm .fm-me { bottom: max(10px, env(safe-area-inset-bottom)); right: max(10px, env(safe-area-inset-right)); }
.fm .fm-zin, .fm .fm-zout { right: max(10px, env(safe-area-inset-right)); width: 48px; padding: 0; font-size: 26px; }
.fm .fm-zin { top: calc(50% - 54px); } .fm .fm-zout { top: calc(50% + 2px); }
.fm .fm-title { position: absolute; left: max(10px, env(safe-area-inset-left)); top: max(8px, env(safe-area-inset-top)); padding: 8px 14px; border-radius: 12px; background: rgba(43, 45, 66, .88); color: #fff; font: 700 15px system-ui, sans-serif; pointer-events: none; }
.fm .fm-title small { display: block; font: 500 13px system-ui, sans-serif; opacity: .85; margin-top: 1px; } .fm .fm-title small:empty { display: none; }
.fm .fm-book { bottom: max(10px, env(safe-area-inset-bottom)); right: calc(max(10px, env(safe-area-inset-right)) + 128px); }
@media (max-height: 460px) { .fm .fm-title { padding: 5px 12px; font-size: 13px; } .fm .fm-title small { font-size: 12px; } }
`;

export function createFullMap({ city, getTour, getTrail, getWalk = () => null, getTuk, graph, setPaused, canOpen = () => true, placeTitle = () => '', placeSpec = () => null, shortName = () => '', standsAt = () => null, pins = () => [], signOf = () => '', onPick = () => {}, onBook = null, busy = () => false }) {
  let root = null, cv = null, g = null, built = null;
  let open = false, pushed = false, ignorePop = false, dirty = false, raf = 0;
  const view = { cx: 0, cz: 0, s: 0.5, W: 0, H: 0, dpr: 1 };
  const ptrs = new Map();
  let pinch = null, lastTap = 0, moved = 0;
  let plan = null, planVersion = -9, planNext = -9;   // remaining planned route, recomputed when the route or target changes
  let anim = null, pulse = 0;
  let editor = null, drag = null, titleEl = null;   // the level editor (or null) and the pointer that drags one of its points
  let hits = [], mark = null, waiting = false, bookBtn = null;   // what can be tapped now; the story the map was opened for; a picture is still loading

  // ------------------------------------------------------------------ static layers (Path2D in world metres)
  function build() {
    const poly = (path, flat) => { path.moveTo(flat[0], flat[1]); for (let i = 2; i < flat.length; i += 2) path.lineTo(flat[i], flat[i + 1]); path.closePath(); };
    const sea = new Path2D(), parks = new Path2D(), plazas = new Path2D(), palms = new Path2D();
    poly(sea, city.sea);
    for (const p of city.parks) poly(parks, p);
    for (const pl of city.plazas) poly(plazas, Array.isArray(pl) ? pl : pl.p);
    for (const p of city.palms || []) { const x = p[0], z = p[1]; palms.moveTo(x + 1.9, z); palms.arc(x, z, 1.9, 0, 7); }
    const roads = new Map();   // kind -> Path2D
    for (const r of city.roads) {
      let p = roads.get(r.k); if (!p) roads.set(r.k, (p = new Path2D()));
      p.moveTo(r.p[0], r.p[1]); for (let i = 2; i < r.p.length; i += 2) p.lineTo(r.p[i], r.p[i + 1]);
    }
    for (const r of city.footways || []) {   // the footpaths of src/city/real
      let p = roads.get('pedestrian'); if (!p) roads.set('pedestrian', (p = new Path2D()));
      p.moveTo(r.p[0], r.p[1]); for (let i = 2; i < r.p.length; i += 2) p.lineTo(r.p[i], r.p[i + 1]);
    }
    const R = city.meta.rect;
    built = { sea, parks, plazas, palms, houses: tiles(city.buildings), names: streets(city.roads), roads, rect: R };
  }

  function ensureDom() {
    if (root) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.className = 'fm';
    cv = document.createElement('canvas'); root.appendChild(cv); g = cv.getContext('2d');
    const btn = (cls, text, fn) => { const b = document.createElement('button'); b.className = cls; b.textContent = text; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); b.addEventListener('pointerdown', (e) => e.stopPropagation()); root.appendChild(b); return b; };
    btn('fm-close', '✕', () => close());
    const meBtn = btn('fm-me', t('map.me'), () => toMe());
    btn('fm-zin', '+', () => zoomAt(view.W / 2, view.H / 2, 1.6));
    btn('fm-zout', '−', () => zoomAt(view.W / 2, view.H / 2, 1 / 1.6));
    if (onBook) bookBtn = btn('fm-book', '', () => onBook());
    titleEl = document.createElement('div'); titleEl.className = 'fm-title'; root.appendChild(titleEl);
    addEventListener('tuktuk-lang', () => { meBtn.textContent = t('map.me'); if (!editor) heading(); invalidate(); });
    document.body.appendChild(root);
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    addEventListener('resize', () => { if (open) { resize(); invalidate(); } });
  }

  // the words of the map: what it is, that the pictures can be tapped, and how many stories he has found
  function heading() {
    titleEl.textContent = t('map.title'); const all = pins(), n = all.filter((q) => q.found).length; const e = document.createElement('small'); e.textContent = all.length ? t('map.tap') : ''; titleEl.appendChild(e); if (bookBtn) { bookBtn.textContent = `📖 ${t('map.book')}`; bookBtn.style.display = all.length ? '' : 'none'; } return n;
  }

  // ------------------------------------------------------------------ view
  const fitScale = () => { const R = built.rect; return Math.min(view.W / (R.maxX - R.minX), view.H / (R.maxZ - R.minZ)) * 0.95; };
  const clampView = () => {
    view.s = Math.max(fitScale() * 0.8, Math.min(MAX_SCALE, view.s));
    const R = built.rect;
    view.cx = Math.max(R.minX, Math.min(R.maxX, view.cx)); view.cz = Math.max(R.minZ, Math.min(R.maxZ, view.cz));
  };
  function resize() {
    view.W = root.clientWidth || innerWidth; view.H = root.clientHeight || innerHeight;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(view.W * view.dpr); cv.height = Math.round(view.H * view.dpr);
  }
  function zoomAt(px, py, k) {
    const wx = view.cx + (px - view.W / 2) / view.s, wz = view.cz + (py - view.H / 2) / view.s;
    view.s = Math.max(fitScale() * 0.8, Math.min(MAX_SCALE, view.s * k));
    view.cx = wx - (px - view.W / 2) / view.s; view.cz = wz - (py - view.H / 2) / view.s;
    clampView(); invalidate();
  }
  function toMe() {
    const tk = getTuk();
    anim = { t0: performance.now(), from: { cx: view.cx, cz: view.cz, s: view.s }, to: { cx: tk.x, cz: tk.z, s: Math.max(view.s, 0.9) } };
    invalidate();
  }

  // ------------------------------------------------------------------ pointers: pan and pinch
  function onDown(e) {
    cv.setPointerCapture && (() => { try { cv.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointer */ } })();
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    anim = null; moved = 0;
    if (editor) {
      if (drag !== null && ptrs.size >= 2) { editor.dragCancel(); drag = null; }   // a second finger: the map, not the point
      else if (ptrs.size === 1) { const w = toWorld(e.clientX, e.clientY); if (editor.hit(w.x, w.z, e, view)) { drag = e.pointerId; return; } }
    }
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
  }
  function onMove(e) {
    const p = ptrs.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse' && !editor) cv.style.cursor = hitAt(hits, e.clientX, e.clientY) ? 'pointer' : ''; return; }
    const ox = p.x, oy = p.y; p.x = e.clientX; p.y = e.clientY;
    if (drag === e.pointerId) { const w = toWorld(e.clientX, e.clientY); moved += Math.abs(p.x - ox) + Math.abs(p.y - oy); editor.dragMove(w.x, w.z, e); invalidate(); return; }
    if (ptrs.size === 1) {
      view.cx -= (p.x - ox) / view.s; view.cz -= (p.y - oy) / view.s; moved += Math.abs(p.x - ox) + Math.abs(p.y - oy);
      clampView(); invalidate();
    } else if (ptrs.size >= 2 && pinch) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      // the world point that was under the old midpoint stays under the new one, at the new scale
      const wx = view.cx + (pinch.mx - view.W / 2) / view.s, wz = view.cz + (pinch.my - view.H / 2) / view.s;
      view.s = Math.max(fitScale() * 0.8, Math.min(MAX_SCALE, view.s * d / pinch.d));
      view.cx = wx - (mx - view.W / 2) / view.s; view.cz = wz - (my - view.H / 2) / view.s;
      pinch = { d, mx, my }; moved += 99;
      clampView(); invalidate();
    }
  }
  function onUp(e) {
    const had = ptrs.delete(e.pointerId);
    if (drag === e.pointerId) { drag = null; if (e.type === 'pointerup') editor.dragEnd(); else editor.dragCancel(); invalidate(); return; }
    if (ptrs.size < 2) pinch = null;
    if (editor) { if (had && ptrs.size === 0 && moved < 10 && e.type === 'pointerup') { const w = toWorld(e.clientX, e.clientY); editor.tap(w.x, w.z, e); invalidate(); } return; }
    if (had && ptrs.size === 0 && moved < 10 && e.type === 'pointerup') {   // a tap; two quick taps zoom in
      const hit = hitAt(hits, e.clientX, e.clientY); if (hit) { lastTap = 0; onPick(hit.id); return; }
      const now = performance.now();
      if (now - lastTap < 320) { zoomAt(e.clientX, e.clientY, 2); lastTap = 0; } else lastTap = now;
    }
  }

  // ------------------------------------------------------------------ drawing
  function invalidate() { dirty = true; if (!raf && open) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    if (!open) return;
    if (anim) {
      const k = Math.min(1, (performance.now() - anim.t0) / 350), e = 1 - Math.pow(1 - k, 3);
      view.cx = anim.from.cx + (anim.to.cx - anim.from.cx) * e; view.cz = anim.from.cz + (anim.to.cz - anim.from.cz) * e; view.s = anim.from.s + (anim.to.s - anim.from.s) * e;
      if (k >= 1) anim = null; else dirty = true;
    }
    if (dirty) { dirty = false; draw(); }
    if (anim) raf = requestAnimationFrame(frame);
  }

  function remainingPlan(tour, tuk) {
    if (!tour || !tour.items || tour.state === 'summary') return null;
    if (plan !== null && planVersion === tour.routeVersion && planNext === tour.next) return plan;
    planVersion = tour.routeVersion; planNext = tour.next;
    const pts = [[tuk.x, tuk.z]];
    for (let i = tour.next; i < tour.items.length; i++) pts.push(tour.items[i].place.p);
    const r = pts.length > 1 ? graph.routeVia(pts) : null;
    plan = r ? r.pts : null;
    return plan;
  }

  function stroke(path, width, color, minPx) { g.lineWidth = Math.max(width, minPx / view.s); g.strokeStyle = color; g.stroke(path); }

  function draw() {
    const { s, dpr, W, H } = view;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = COL.land; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (W / 2 - view.cx * s), dpr * (H / 2 - view.cz * s));
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = COL.sea; g.fill(built.sea);
    g.fillStyle = COL.park; g.fill(built.parks);
    g.fillStyle = COL.plaza; g.fill(built.plazas);
    stroke(built.sea, 3, COL.shore, 2);
    if (s >= 1) { g.fillStyle = COL.palm; g.fill(built.palms); }
    if (s >= BUILDINGS_FROM) {   // only the squares on the screen; close by the houses throw a short shade, as drawn
      const hw = W / 2 / s + 4, hh = H / 2 / s + 4, seen = built.houses.filter((q) => q.x1 > view.cx - hw && q.x0 < view.cx + hw && q.z1 > view.cz - hh && q.z0 < view.cz + hh);
      if (s >= 0.7) { g.save(); g.translate(1.3, 1.8); g.fillStyle = COL.shade; for (const q of seen) g.fill(q.path); g.restore(); }
      g.fillStyle = COL.building; for (const q of seen) g.fill(q.path); if (s >= 0.7) { g.lineWidth = 0.8 / s; g.strokeStyle = COL.buildingEdge; for (const q of seen) g.stroke(q.path); }
    }
    // roads: casing first, then the surface, small kinds under big ones
    const kinds = ['pedestrian', 'service', 'living_street', 'unclassified', 'residential', 'tertiary_link', 'tertiary', 'secondary_link', 'secondary', 'primary_link', 'busway', 'primary'].filter((k) => built.roads.has(k));
    for (const k of kinds) stroke(built.roads.get(k), ROAD_W[k] || 5, COL.roadEdge, 2.6);
    for (const k of kinds) stroke(built.roads.get(k), (ROAD_W[k] || 5) - 1.2, k === 'pedestrian' ? COL.ped : COL.road, 1.4);

    playEdge();
    const tour = editor ? null : getTour(), tuk = getTuk();
    const trail = editor ? null : getTrail();
    // the walked trail: grey
    if (trail && trail.length > 1) {
      g.beginPath(); trail.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z)));
      g.lineWidth = Math.max(5, 5 / s); g.strokeStyle = 'rgba(110, 118, 128, .85)'; g.stroke();
    }
    // the planned rest of the tour with direction chevrons, and the way to the next target on top
    const rest = remainingPlan(tour, tuk);
    if (rest && rest.length > 1) { pathLine(rest, 'rgba(46, 107, 214, .85)', 6); chevrons(rest, '#fff', 'rgba(46, 107, 214, .95)'); }
    const way = editor ? null : tour ? tour.route : getWalk(); if (way && way.length > 1) { pathLine(way, 'rgba(255, 150, 0, .95)', 8); chevrons(way, '#fff', '#e07b00'); }   // the route of a tour or a walk on foot

    if (editor) editor.drawWorld(g, view);
    // screen-space layer: places, tuk-tuk, scale
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPlaces(tour);
    if (editor) editor.drawScreen(g, toScreen, view);
    drawTuk(tuk);
    drawScale();
  }

  // the edge of the play area: everything outside is dimmed, the line itself is red and white (5 m inside the data, like the bounds in main.js)
  function playEdge() {
    const R = built.rect, x0 = R.minX + 5, z0 = R.minZ + 5, w = R.maxX - R.minX - 10, h = R.maxZ - R.minZ - 10, far = 6000, px = 1 / view.s;
    g.beginPath(); g.rect(x0 - far, z0 - far, w + 2 * far, h + 2 * far); g.rect(x0, z0, w, h); g.fillStyle = 'rgba(34, 42, 54, .86)'; g.fill('evenodd');
    g.save(); g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (const [c, l, dash] of [['#10161c', 8, []], ['#ffffff', 5, []], ['#dc1f1f', 5, [16 * px, 10 * px]]]) { g.setLineDash(dash); g.lineWidth = l * px; g.strokeStyle = c; g.strokeRect(x0, z0, w, h); }
    g.restore();
  }
  function pathLine(pts, color, px) {
    g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z)));
    g.lineWidth = Math.max(px / view.s, 0); g.strokeStyle = color; g.stroke();
  }
  // arrowheads along a polyline every ~70 screen px (screen-sized, drawn in world coordinates with the scale compensated)
  function chevrons(pts, fill, edge) {
    const step = 70 / view.s, size = 7 / view.s;
    let acc = step / 2;
    g.fillStyle = fill; g.strokeStyle = edge; g.lineWidth = 2 / view.s;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      if (!L) continue;
      const ux = dx / L, uz = dz / L;
      while (acc < L) {
        const x = a[0] + ux * acc, z = a[1] + uz * acc;
        g.beginPath();
        g.moveTo(x + ux * size, z + uz * size); g.lineTo(x - ux * size - uz * size * 0.9, z - uz * size + ux * size * 0.9); g.lineTo(x - ux * size * 0.3, z - uz * size * 0.3); g.lineTo(x - ux * size + uz * size * 0.9, z - uz * size - ux * size * 0.9);
        g.closePath(); g.fill(); g.stroke();
        acc += step;
      }
      acc -= L;
    }
  }

  const toScreen = (x, z) => [view.W / 2 + (x - view.cx) * view.s, view.H / 2 + (z - view.cz) * view.s];
  const toWorld = (px, py) => { const r = cv.getBoundingClientRect(); return { x: view.cx + (px - r.left - view.W / 2) / view.s, z: view.cz + (py - r.top - view.H / 2) / view.s }; };

  function drawPlaces(tour) {
    const spec = tour && tour.spec, items = tour ? tour.items : [], rows = [], inTour = new Map(), target = tour ? tour.target : null, low = view.H < 460, boxes = [], names = [], s = view.s, near = (x, y, m) => x > -m && y > -m && x < view.W + m && y < view.H + m * 1.6;
    items.forEach((it, i) => { if (it.kind !== 'finish') inTour.set(it.place.id, { kind: it.kind, state: tour.done[i] }); });
    const stopNo = new Map(); let n = 0; for (const it of items) if (it.kind === 'stop') stopNo.set(it.place.id, ++n);
    for (const [id, pl] of Object.entries(city.tour.places)) {
      const tk = inTour.get(id), start = !!tour && tour.start.id === id, isTarget = !!target && Math.hypot(target.x - pl.p[0], target.z - pl.p[1]) < 1, at = (!editor && !start && !isTarget && !(tk && tk.kind === 'stop') && standsAt(id)) || pl.p, [x, y] = toScreen(at[0], at[1]), first = FIRST.indexOf(id); if (!near(x, y, 50)) continue;   // a stop of the tour is drawn at the stop, any other place on its house
      const place = (spec && spec.places[id]) || placeSpec(id), sign = signOf(id); if (place && place.icon && !picture(place, sign)) waiting = true; if (place && !place.icon && !isTarget && !start && !tk) continue;   // a pin of a story stands there
      rows.push({ id, x, y, place, sign, title: shortName(id) || (place && place.title) || placeTitle(id) || pl.name || id, target: isTarget, start, stop: tk && tk.kind === 'stop' ? stopNo.get(id) : 0, passed: !!tk, state: tk && tk.state, pri: isTarget || id === mark ? 0 : start ? 1 : tk && tk.kind === 'stop' ? 2 : tk ? 3 : 4 + (first < 0 ? 50 : first) / 100 });
    }
    rows.sort((a, b) => a.pri - b.pri); hits = [];
    const list = editor ? [] : pins().map((q) => { const [x, y] = toScreen(q.x, q.z); return { ...q, x, y, now: q.id === mark }; }).filter((q) => near(q.x, q.y, 30)).sort((a, b) => !!a.small - !!b.small);
    drawPins(g, list.filter((q) => q.now), s, boxes, hits, names); drawPictures(g, rows, s, low, boxes, hits, names); drawPins(g, list.filter((q) => !q.now), s, boxes, hits, names); drawNames(g, names, boxes); drawStreets(g, built.names, view, toScreen, boxes);
    { const [x, y] = toScreen(860, 196); if (near(x, y, 60) && s > 0.3 && s < 2) { g.font = 'italic 600 16px system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = COL.water; g.fillText(t('map.sea'), x, y); } }
  }

  function drawTuk(tuk) {
    const [x, y] = toScreen(tuk.x, tuk.z);
    const fx = -Math.sin(tuk.heading), fz = -Math.cos(tuk.heading), ang = Math.atan2(fz, fx);
    g.save(); g.translate(x, y); g.rotate(ang);
    g.beginPath(); g.arc(0, 0, 17, 0, Math.PI * 2); g.fillStyle = 'rgba(51, 136, 255, .25)'; g.fill();
    g.beginPath(); g.moveTo(16, 0); g.lineTo(-11, 11); g.lineTo(-5, 0); g.lineTo(-11, -11); g.closePath();
    g.fillStyle = '#3388ff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = '#10161c'; g.stroke();
    g.restore();
  }

  function drawScale() {
    const nice = [10, 20, 50, 100, 200, 500, 1000]; let m = nice[0];
    for (const c of nice) if (c * view.s <= 150) m = c;
    const px = m * view.s, x0 = (titleEl ? titleEl.offsetLeft : 10) + 4, y0 = view.H - 22;   // under the title, clear of a notch
    g.fillStyle = 'rgba(255, 250, 240, .92)'; g.beginPath(); if (g.roundRect) g.roundRect(x0 - 8, y0 - 26, px + 78, 40, 10); else g.rect(x0 - 8, y0 - 26, px + 78, 40); g.fill();
    g.strokeStyle = '#10161c'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0 - 6); g.lineTo(x0, y0); g.lineTo(x0 + px, y0); g.lineTo(x0 + px, y0 - 6); g.stroke();
    g.font = FONT; g.fillStyle = '#10161c'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText(m >= 1000 ? t('map.km') : t('map.m', { n: m }), x0 + 2, y0 - 10);
    g.fillText(t('map.north'), x0 + px + 10, y0 - 10);
    g.textBaseline = 'middle';
  }

  // ------------------------------------------------------------------ open / close
  // at: { x, z, id }: the map opens there instead of round the player; id: the story it shows
  function doOpen(at = null) {
    if (open || !canOpen()) return;
    if (!built) build();
    ensureDom();
    open = true; root.style.display = 'block';
    resize();
    const tk = (editor && editor.initialView && editor.initialView()) || (at && Number.isFinite(at.x) ? at : getTuk());
    view.cx = tk.x; view.cz = tk.z; view.s = Math.min(MAX_SCALE, Math.max(editor && tk.s ? tk.s : 0.9, fitScale()));
    if (editor) { titleEl.textContent = editor.title || t('map.editor'); if (bookBtn) bookBtn.style.display = 'none'; } else heading();
    mark = (at && at.id) || null; hits = []; clampView(); plan = null; anim = null; ptrs.clear(); pinch = null; drag = null;
    setPaused(true);
    try { history.pushState({ fullMap: true }, ''); pushed = true; } catch (_) { pushed = false; }
    pulse = setInterval(() => { const q = editor ? null : getTour(); if ((q && q.target) || waiting) { waiting = false; invalidate(); } }, 140);   // the ring of the next target breathes; the pictures come in as they load
    invalidate();
  }
  function doClose(fromPop) {
    if (!open) return;
    open = false; root.style.display = 'none'; ptrs.clear(); pinch = null; anim = null; drag = null;
    if (editor) { const ed = editor; editor = null; if (ed.onClose) ed.onClose(); }
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    clearInterval(pulse); pulse = 0;
    setPaused(false);
    if (pushed && !fromPop) {   // take our history entry off again without the phone menu's Back handler reacting to it
      pushed = false; ignorePop = true; setTimeout(() => { ignorePop = false; }, 600);
      try { history.back(); } catch (_) { ignorePop = false; }
    } else pushed = false;
  }
  function close() { doClose(false); }
  // registered before the phone menu's popstate handler (created later), so it can keep the Back button for itself:
  // Back with the map open closes the map only
  addEventListener('popstate', (e) => {
    if (ignorePop) { ignorePop = false; e.stopImmediatePropagation(); return; }
    if (open) { pushed = false; doClose(true); e.stopImmediatePropagation(); }
  });
  addEventListener('keydown', (e) => {
    if ((e.target && /^(input|select|textarea)$/i.test(e.target.tagName)) || e.defaultPrevented || busy()) return;   // busy: a story lies open on the map
    if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey) { if (open) close(); else doOpen(); e.preventDefault(); }
    else if (e.code === 'Escape' && open) { close(); e.preventDefault(); e.stopImmediatePropagation(); }
  });

  // the level editor: the same map with the editor's points on it (see the header)
  const api = {
    open: doOpen, close, heading: () => { if (open && !editor) heading(); invalidate(); }, toggle: () => (open ? close() : doOpen()),
    get isOpen() { return open; },
    get view() { return view; },
    get root() { return root; },
    invalidate, toScreen, toWorld,
    show(at) { if (!open) { doOpen(at); return; } mark = at.id || null; api.centerOn(at.x, at.z, Math.max(view.s, 1.3)); },
    centerOn(x, z, s) { anim = { t0: performance.now(), from: { cx: view.cx, cz: view.cz, s: view.s }, to: { cx: x, cz: z, s: s || view.s } }; invalidate(); },
    setTitle(text) { if (titleEl) titleEl.textContent = text; },
    openEditor(ed) {
      if (open || !canOpen()) return false;
      ensureDom();
      if (!ed.attached) { ed.attached = true; ed.attach(root, api); }
      editor = ed; doOpen();
      if (!open) editor = null;
      return open;
    },
    get editing() { return !!editor; },
  };
  return api;
}
