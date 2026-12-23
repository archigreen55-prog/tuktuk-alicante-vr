// Out of the tuk-tuk (0.26.0), in the free ride: the man walks round the city, jumps, flies with the jetpack, lands on roofs and gets back in or calls the
// tuk-tuk to him. This file joins the parts: walker.js (movement), walkerView.js (figure), walkCam.js (camera), ../ui/footUi.js, ../audio/footSound.js.
// `shop` is the real shop whose door he stands at: the place to open its inside from, when there is one.
import { FootWorld, Walker, HeightGrid } from './walker.js';
import { WalkerView } from './walkerView.js';
import { WalkCam } from './walkCam.js';
import { Indoors } from './indoors.js';
import { FootSound } from '../audio/footSound.js';
import { createFootUi } from '../ui/footUi.js';
import { Valet, planWay } from './valet.js';
import { PAVED, ROOFED } from '../city/real/slim.js';
import { t } from '../i18n.js';

const JUMP = 3, THROW = 21;    // m/s: from this speed he jumps out and rolls; nobody is thrown faster
const NEAR = 7, SHOP = 3.2;   // m: to the tuk-tuk, to a shop door
const ICON = { cafe: '☕', restaurant: '🍽', bar: '🍺', pharmacy: '⚕', bakery: '🥐', food: '🛒', fruit: '🍊', fashion: '👗', hair: '💇', optic: '👓', books: '📚', tech: '📱', bank: '🏦', hotel: '🏨', icecream: '🍦', goods: '🛍' };

// The photoreal look draws some houses with domes, towers and stepped roofs, and raises the pavements of the Rambla: their real upper surface, from the meshes.
function surfaces(scene, city, ids, walk = []) {   // walk: meshes to climb (real.walkable)
  const near = [], pave = [], push = (out, m) => { const p = m.geometry.attributes.position, ix = m.geometry.index, e = m.matrixWorld.elements, from = m.geometry.drawRange.start, n = Math.min(from + m.geometry.drawRange.count, ix ? ix.count : p.count); for (let i = from; i < n; i++) { const k = ix ? ix.getX(i) : i, x = p.getX(k), y = p.getY(k), z = p.getZ(k); out.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); } };
  scene.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || !m.geometry.attributes.position) return; if (PAVED.test(m.name)) push(pave, m); else if (ROOFED.test(m.name)) push(near, m); });
  const roofs = new Map(), boxes = city.buildings.filter((b) => ids.has(b.id)).map((b) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < b.p.length; i += 2) { x0 = Math.min(x0, b.p[i]); x1 = Math.max(x1, b.p[i]); z0 = Math.min(z0, b.p[i + 1]); z1 = Math.max(z1, b.p[i + 1]); } return { b, x0, x1, z0, z1, list: [] }; });
  for (let i = 0; i < near.length; i += 9) {
    const lx = Math.min(near[i], near[i + 3], near[i + 6]), hx = Math.max(near[i], near[i + 3], near[i + 6]), lz = Math.min(near[i + 2], near[i + 5], near[i + 8]), hz = Math.max(near[i + 2], near[i + 5], near[i + 8]), hy = Math.max(near[i + 1], near[i + 4], near[i + 7]);
    if ((hx - lx) * (hz - lz) < 0.01) continue;   // a wall
    for (const q of boxes) if (hy > (q.b.y || 0) + q.b.h * 0.4 && lx < q.x1 && hx > q.x0 && lz < q.z1 && hz > q.z0) for (let k = 0; k < 9; k++) q.list.push(near[i + k]);
  }
  for (const q of boxes) if (q.list.length) roofs.set(q.b.id, new HeightGrid(q.list));
  const decks = walk.map((m) => { const l = []; m.updateWorldMatrix(true, false); push(l, m); return new HeightGrid(l, 0.25); });
  return { roofs, decks, paving: pave.length ? new HeightGrid(pave) : null };
}

export function createFoot({ scene, city, groundY, bounds, real, ownRoofs, phys, horn, isPhone, touch, color, call, drive, warm, buzz, allowed, onChange, onTap }) {
  let world = null, walker = null, view = null, ride = null, honk = 0, on = false, leaving = 0, rolling = false, shop = null, stepAt = 0; const cam = new WalkCam(), sound = new FootSound(horn);
  const ui = createFootUi({ isPhone, touch, buzz, onTap, onAct: () => api.act(), onDrag: (dx, dy) => cam.drag(dx, dy, isPhone ? 0.0062 : 0.0045) });
  function prepare() {   // on the first way out, not in the loading time of everybody
    if (world) return; const s = real ? surfaces(scene, city, ownRoofs(), real.walkable) : {};
    world = new FootWorld({ city, groundY, bounds, cars: real ? real.footprints : [], ...s }); walker = new Walker(world); view = new WalkerView(scene, real ? 0.34 : 0); if (warm) warm(view.group);
  }
  const rooms = new Indoors({ scene, list: (real && real.rooms) || [], isPhone, say: (s, sec) => ui.say(s, sec), swap: (w, at) => { walker.world = w || world; walker.place(at[0], at[1], at[2], at[3]); cam.room = !!w; cam.reset(at[2]); view.last = at[2]; stepAt = 0; } });
  const toTuk = () => Math.hypot(phys.x - walker.x, phys.z - walker.z), near = () => !rooms.inside && !ride && toTuk() < NEAR && Math.abs(walker.y - groundY(phys.x, phys.z)) < 2.5;
  // a free place beside the tuk-tuk: the driver's left, the right, behind, in front
  function place() {
    const h = phys.heading, f = [-Math.sin(h), -Math.cos(h)], r = [Math.cos(h), -Math.sin(h)];
    for (const [a, b] of [[-1.35, 0.1], [1.35, 0.1], [0, -2.9], [0, 2.4], [-1.35, -1.6], [1.35, -1.6]]) { const x = phys.x + r[0] * a + f[0] * b, z = phys.z + r[1] * a + f[1] * b, y = groundY(x, z), p = world.push(x, z, y); if (Math.hypot(p[0] - x, p[1] - z) < 0.15 && !world.solid(x, z, y + 1) && !world.overSea(x, z)) return [x, z]; }
    return null;
  }
  // can he see that place from where he is (a tuk-tuk's height above the ground): houses hide it, distance does not
  function hidden(x, z) {
    const y0 = walker.y + 1.7, y1 = groundY(x, z) + 1.6, dx = x - walker.x, dz = z - walker.z, n = Math.ceil(Math.hypot(dx, dz) / 1.5);
    for (let i = 1; i < n; i++) { const k = i / n; if (world.solid(walker.x + dx * k, walker.z + dz * k, y0 + (y1 - y0) * k)) return true; } return false;
  }
  // the called tuk-tuk comes by itself; where no street leads to him it stands on the nearest road, as before
  function come() {
    const way = planWay({ drive: drive(), tuk: [phys.x, phys.z], man: [walker.x, walker.z], fits: (x, z, h) => phys.fits(x, z, h), hidden, H: groundY });
    if (!way) { call(walker.x, walker.z); arrived(); return; }
    const [a, b] = [way.pts[0], way.pts[Math.min(4, way.pts.length - 1)]]; if (way.jump) phys.teleport(a[0], a[1], Math.atan2(a[0] - b[0], a[1] - b[1]));
    ride = new Valet(way.pts, phys, (x, z) => phys.world.resolveCircle(x, z, 0.8)); ui.say(t('ft.coming'));
  }
  function arrived() { ride = null; honk = 0.55; const d = toTuk(); ui.say(near() ? t('ft.came') : t('ft.cameAt', { v: Math.round(d) })); }
  function stopRide() { if (!ride) return; ride = null; if (!phys.fits(phys.x, phys.z, phys.heading)) call(phys.x, phys.z); }
  function out(jump = false) {
    const v = [phys.vx, phys.vz]; prepare(); const p = place(); leaving = 0; if (!p) { ui.say(t('ft.noRoom')); return; }
    walker.place(p[0], p[1], phys.heading); cam.reset(phys.heading); if (jump) {   // with the speed of the tuk-tuk, and away from it to his side
      const sx = p[0] - phys.x, sz = p[1] - phys.z, l = Math.hypot(sx, sz) || 1, q = Math.min(1, THROW / Math.hypot(...v)) * 0.8; walker.roll(v[0] * q + sx / l * 3.2, v[1] * q + sz / l * 3.2); rolling = true; cam.jump(); sound.step(1.8);
    }
    view.last = walker.heading; view.setColor(color()); view.show(true); on = true; ui.setOn(true); if (!jump) ui.say(t(isPhone ? 'ft.hintPhone' : 'ft.hintPc'), 5); buzz(jump ? 70 : 20); onChange(true);
  }
  function into() { if (!on) return; rooms.leave(); walker.world = world; on = false; rolling = false; shop = null; honk = 0; stopRide(); view.show(false); sound.stop(); ui.setOn(false); onChange(false); }
  const api = {
    get on() { return on; }, get leaving() { return leaving > 0; }, get rolling() { return rolling; },   // rolling: the empty tuk-tuk still runs on
    get shop() { return shop; }, get walker() { return walker; }, get world() { return walker ? walker.world : world; }, get inside() { return rooms.inside; }, get rooms() { return rooms; }, get view() { return view; }, cam, ui,
    // where the player is: the man or the tuk-tuk
    get x() { return on ? walker.x : phys.x; }, get z() { return on ? walker.z : phys.z; }, get heading() { return on ? walker.heading : phys.heading; },
    // how near the passers-by let him come before they jump aside: nobody minds a man on foot, a low flight scatters them
    get scare() { return !on ? 5 : rooms.inside ? 0 : walker.mode === 'fly' ? (walker.above < 3 ? 3.5 : 0) : 0.8; },
    act() { if (rooms.inside) rooms.goOut(); else if (!on) { if (!allowed()) return; if (Math.hypot(phys.vx, phys.vz) > JUMP) out(true); else leaving = 4; } else if (walker.tumble > 0) return; else if (near()) into(); else if (!ride) { rolling = false; come(); } },
    prepare, get coming() { return !!ride; }, get honk() { return honk > 0.35 || (honk > 0 && honk < 0.2); },   // two short beeps when it is there
    end: into, hush: () => { ui.release(); sound.stop(); },   // a pause
    // keys: KeyboardInput; idle: the title or a menu is open. Returns true while he is out
    update(dt, keys, idle) {
      const ok = !idle && allowed(); if (on && !allowed()) into();
      if (keys.take('KeyX') && ok) api.act();
      if (leaving > 0) { leaving -= dt; if (!ok) leaving = 0; else if (Math.abs(phys.forwardSpeed) < 0.7) out(); }
      if (!on) { ui.update(dt, ok ? { ride: true } : null); return false; }
      honk = Math.max(0, honk - dt); if (rolling && Math.abs(phys.forwardSpeed) < 0.4) rolling = false;
      if (ride) { ride.update(dt, walker); phys.teleport(ride.x, ride.z, ride.heading); phys.forwardSpeed = ride.v; phys.sampleGround(-Math.sin(ride.heading), -Math.cos(ride.heading), Math.cos(ride.heading), -Math.sin(ride.heading)); if (ride.done) { phys.forwardSpeed = 0; if (!phys.fits(ride.x, ride.z, ride.heading)) stopRide(); arrived(); } }
      const I = ui.input, kx = (keys.any('KeyD', 'ArrowRight') ? 1 : 0) - (keys.any('KeyA', 'ArrowLeft') ? 1 : 0), ky = (keys.any('KeyW', 'ArrowUp') ? 1 : 0) - (keys.any('KeyS', 'ArrowDown') ? 1 : 0);
      rooms.update(dt, walker, view); if (rooms.busy) { I.up = false; }
      const wasRun = walker.mode, x0 = walker.x, z0 = walker.z;
      if (rooms.inside) walker.held = 0;   // indoors he jumps, the jetpack stays off
      const still = rooms.busy; walker.update(dt, { x: still ? 0 : kx || I.x, y: still ? 0 : ky || I.y, yaw: cam.yaw, up: I.up || keys.any('Space'), down: I.down || keys.any('KeyQ'), boost: I.boost || keys.any('ShiftLeft', 'ShiftRight') });
      if (rooms.inside && walker.mode === 'fly') walker.mode = 'fall';
      // round the standing tuk-tuk, not through it
      if (!rooms.inside && walker.y < groundY(phys.x, phys.z) + 1.9) for (const q of [-0.85, 0, 0.85]) { const cx = phys.x + Math.sin(phys.heading) * q, cz = phys.z + Math.cos(phys.heading) * q, dx = walker.x - cx, dz = walker.z - cz, d = Math.hypot(dx, dz); if (d < 1.05 && d > 1e-4) { const p = world.push(cx + dx / d * 1.05, cz + dz / d * 1.05, walker.y); walker.x = p[0]; walker.z = p[1]; } }
      for (const e of walker.events) { if (e === 'fly') { buzz(40); ui.hush(); } else if (e === 'land') { buzz(25); sound.step(1.6); } else if (e === 'jump') sound.step(1); else if (e === 'up') { sound.step(1.2); buzz(25); } }
      if (walker.tumble > 0) { stepAt += dt; if (stepAt > 0.22) { stepAt = 0; sound.step(1.1); buzz(15); } } else if (wasRun === 'walk' && walker.mode === 'walk') { stepAt += Math.hypot(walker.x - x0, walker.z - z0); if (stepAt > 0.72 + walker.speed * 0.09) { stepAt = 0; sound.step(0.45 + walker.speed * 0.06); } }
      const W = walker.world, floor = W.overSea(walker.x, walker.z) ? 0 : W.floor(walker.x, walker.z, walker.y); view.update(dt, walker, floor); sound.update(walker.thrust, walker.boost);
      shop = null; if (!rooms.inside && real && real.shopList && walker.mode === 'walk') { let bd = SHOP; for (const s of real.shopList) { const dx = walker.x - s.x, dz = walker.z - s.z; if (Math.abs(dx) > SHOP || Math.abs(dz) > SHOP || Math.abs(walker.y - s.y) > 2.5) continue; const d = Math.hypot(dx, dz); if (d < bd && dx * s.nx + dz * s.nz > 0) { bd = d; shop = s; } } }
      ui.update(dt, { fly: walker.mode === 'fly', roll: walker.tumble > 0, near: near(), coming: !!ride, height: Math.max(0, walker.y - floor), kmh: walker.speed * 3.6, inside: !!rooms.inside, shop: shop ? `${ICON[shop.kind] || '🛍'} ${shop.name}` : null });
      return true;
    },
    // puts the camera behind him; returns how much wider the view gets, degrees
    look(dt, camera) { cam.room = !!rooms.inside; const c = cam.update(dt, walker, walker.world); camera.position.set(c.px, c.py, c.pz); camera.lookAt(c.lx, c.ly, c.lz); view.group.visible = !c.close; rooms.look(camera); return c.fov; },
  };
  return api;
}
