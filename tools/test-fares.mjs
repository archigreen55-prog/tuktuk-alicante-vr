// People on the street who want a tour (src/game/fares.js): the rules, then a driver who follows the streets does whole tours in the free ride
import { readFileSync } from 'node:fs';
import { Fares } from '../src/game/fares.js';
import { FARE, fareOf, fareStops, newFare, farePay } from '../src/game/fareRules.js';
import { Haggle } from '../src/game/haggle.js';
import { TownRun } from '../src/game/townRun.js';
import { TownCore } from '../src/game/townRules.js';
import { MISSION } from '../src/game/mission.js';
import { RoadGraph } from '../src/game/route.js';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const city = JSON.parse(readFileSync(new URL('../data/city.json', import.meta.url))), P = city.tour.places, where = (id) => P[id].p, graph = new RoadGraph(city.tour.graph);
check(FARE.places.every((p) => P[p]) && FARE.town.every((p) => FARE.places.includes(p)), 'the places are on the map');
check(!FARE.town.some((p) => p === MISSION.port || MISSION.places.some((q) => (q[0] || q) === p)), 'in the common town nobody waits where the ship\'s groups stand');
{ let longest = { half: 0, hour: 0 }, twice = 0, tight = 0; const N = 600;
  for (let s = 1; s <= N; s++) { const f = fareOf(s * 7919, FARE.places), st = fareStops(f, where), K = FARE.kinds[f.kind]; if (new Set([f.from, ...st]).size !== st.length + 1 || st.length !== K.stops) twice++; const len = (graph.routeVia([where(f.from), ...st.map(where)]) || { len: 1e9 }).len; longest[f.kind] = Math.max(longest[f.kind], len); if (len / 14 > K.secs) tight++; }
  check(!twice, 'every tour has its own sights'); check(tight < N * 0.03, 'there is time for the tour at 50 km/h', `${tight} of ${N} too long, longest ${Math.round(longest.half)} and ${Math.round(longest.hour)} m`); }
check(farePay('hour', 5, 0).euro === 100 && farePay('hour', 5, 420).tip === 30 && farePay('half', 1, 0).euro === 17 && farePay('half', 1, 50).tip === 0, 'the pay');
{ const l = []; for (;;) { const s = newFare(l, FARE.town, l.length * 31 + 5); if (s == null) break; l.push(s); } check(l.length >= 5 && new Set(l.map((s) => fareOf(s, FARE.town).from)).size === l.length, 'one group at a place', l.length); }
{ const C = new TownCore(); let now = 1e6; const a = C.add({ known: true }, now); C.step(now, 5); const f = C.view(now).fares; check(f.length === FARE.nTown && C.hail(f[0], now) && !C.hail(f[0], now) && !C.hail('x', now), 'the first one has the group'); check(C.next <= now + FARE.refill, 'the clock wakes for the next group'); C.step(now + 5000); check(C.fares.length === FARE.nTown - 1, 'nobody new at once'); C.step(now + FARE.refill + 1); check(C.fares.length === FARE.nTown, 'somebody new comes'); C.remove(a.id); C.step(now); check(!C.fares.length, 'an empty town forgets them'); }
{ // haggling: the first offer is never above what they can pay; a fair price is taken, a mad one ends the talk, standing firm works for some
  let firm = 0, firmN = 0, bad = 0, best = 0, first = 0; const N = 2000;
  for (let s = 1; s <= N; s++) {
    const f = fareOf(s * 7919, FARE.places), mk = () => new Haggle(f), a = mk(); if (a.offer > a.max || a.offer < FARE.kinds[f.kind].euro * 0.5 || mk().offer !== a.offer) bad++; first += a.offer / N;
    a.ask = a.max; if (a.name() !== 'deal' || a.offer !== a.max) bad++; const b = mk(); b.ask = b.max * 2; if (b.name() !== 'gone') bad++;
    const c = mk(); c.ask = c.max + c.step; const was = c.offer, r = c.name(); if (r === 'gone' || r === 'deal' || c.offer < was || c.offer > c.max) bad++; const again = c.name(); if (!['deal', 'gone'].includes(again)) bad++; if (c.max + c.step <= c.max * 1.2) { firmN++; if (again === 'deal') firm++; }
    const d = mk(); d.ask = Math.ceil(d.max * 1.4 / d.step) * d.step; let k = 0, w; for (; k < 9; k++) { w = d.name(); if (w === 'deal' || w === 'gone') break; d.turn(-Math.max(1, Math.round((d.ask - d.offer) / 2 / d.step))); } if (k >= 9) bad++; if (w === 'deal') best += 1 / N;
  }
  check(!bad, 'haggling ends in a deal or a goodbye', `first offer ${first.toFixed(0)} € on average`); check(firm / firmN > 0.35 && firm / firmN < 0.65, 'standing firm works for about half', (firm / firmN).toFixed(2)); check(best > 0.3 && best < 1, 'coming down half-way to their price each time', best.toFixed(2));
}
{ // in the common town the ship's groups ask too: he stands beside them, and nobody gets in before he says yes
  const said = [], where = Object.values(P)[0].p, T = { figs: [], setup() {}, dispose() {}, live: false }, me = { x: 0, z: 0, forwardSpeed: 0, heading: 0 }, R = Object.create(TownRun.prototype), id = Object.keys(P)[0], id2 = Object.keys(P)[1];
  Object.assign(me, { x: where[0], z: where[1] }); Object.assign(R, { g: { phys: me, tourists: T, rivals: { update() {} }, view: { update() {}, setGifts() {} }, foot: { on: false }, places: P, busy: () => false }, room: { you: 1, now: 5e3, say: (m) => said.push(m) }, mates: [], free: true, after: 0, asked: 0, calm: 0, over: false, group() {} });
  const S = { jobs: [{ from: id, to: id2 }], ride: [0], done: [0], left: 1, carries: () => -1 }; Object.assign(R, { round: { kind: 'ship', at: 1, secs: 100, no: 1 }, state: S, offer: null, yes: null, no: new Set(), job: -1, hold: 0, shown: null });
  const run = (n) => { for (let i = 0; i < n; i++) R.frame(0.05, null); }; run(100); check(!said.length && R.offer, 'the ship\'s people ask first'); R.answer(false); run(100); check(!said.length && !R.offer, 'no: they stay'); R.no.clear(); run(2); R.answer(true); run(40); check(said.some((m) => m.t === 'take'), 'yes: they get in');
}
{ // a whole evening of tours: a driver at 60 km/h who brakes at the sights
  const phys = { x: city.start.x, z: city.start.z, heading: 0, forwardSpeed: 0 }, seen = [];
  const people = () => ({ figs: [], setup() { this.figs = [{ state: 'stand' }]; }, update() {}, leave() { this.figs[0].state = 'walkOut'; }, wave() {}, dispose() { this.figs = []; }, groundY: () => 0, world: { add() {} }, board() { this.figs[0].state = 'walkIn'; setTimeout(() => {}, 0); this.wait = 3; }, dropOff() { this.figs[0].state = 'gone'; } });
  const T = people(), F = new Fares({ places: P, phys, tourists: T, group: people, sign: () => null, fits: () => true, on: (e) => seen.push(e) }); let path = null, k = 0, goal = '';
  for (let i = 0; i < 40 * 60 * 20; i++) {
    const dt = 0.05; if (T.wait > 0 && (T.wait -= dt) <= 0) T.figs[0].state = 'seated'; F.frame(dt, phys, true, true); if (F.offer) F.answer(true); const a = F.tour ? F.aim : F.waiting.map((w) => ({ ...w, carry: true })).sort((p, q) => (`${q.x},${q.z}` === goal) - (`${p.x},${p.z}` === goal) || Math.hypot(p.x - phys.x, p.z - phys.z) - Math.hypot(q.x - phys.x, q.z - phys.z))[0]; if (!a) { phys.forwardSpeed = 0; continue; }
    const id = `${a.x},${a.z}`; if (id !== goal) { goal = id; path = (graph.routeVia([[phys.x, phys.z], [a.x, a.z]]) || { pts: [[a.x, a.z]] }).pts; k = 0; }
    const d = Math.hypot(a.x - phys.x, a.z - phys.z), v = phys.forwardSpeed = F.still || (a.carry && d < 3) ? 0 : d < 25 ? 6 : 14; let m = v * dt; while (m > 0 && k < path.length) { const L = Math.hypot(path[k][0] - phys.x, path[k][1] - phys.z); if (L <= m) { [phys.x, phys.z] = path[k++]; m -= L; } else { phys.x += (path[k][0] - phys.x) / L * m; phys.z += (path[k][1] - phys.z) / L * m; m = 0; } }
  }
  { // nobody gets in without a yes; no = left alone, and he can still change his mind; from afar they come to the tuk-tuk that stops
    const at = where(fareOf(F.own[0], F.pool).from), q = { x: at[0], z: at[1], heading: 0, forwardSpeed: 0 }, ev = [], G = new Fares({ places: P, phys: q, tourists: people(), group: people, sign: () => null, fits: () => true, on: (e) => ev.push(e.type) }), run = (n) => { for (let i = 0; i < n; i++) G.frame(0.05, q, true, true); }, s = F.own[0]; G.own = [s];
    run(100); check(!G.tour && G.offer && G.offer.seed === s && !G.still, 'beside them: they ask, nothing holds the tuk-tuk'); G.answer(false); run(100); check(!G.tour && !G.offer && !G.still && ev.filter((t) => t === 'near').length === 1, 'no: they do not ask again');
    { const s2 = F.own.find((x) => fareOf(x, F.pool).from !== fareOf(s, F.pool).from), e3 = [], p3 = { ...q }, C = new Fares({ ...G.g, phys: p3, tourists: people(), on: (e) => e3.push(e.type) }), by = (x) => { [p3.x, p3.z] = where(fareOf(x, C.pool).from); let up = false; for (let i = 0; i < 20; i++) { C.frame(0.05, p3, true, true); up = up || !!C.offer; } return up; }; C.own = [s, s2];
      const cards = [s, s2, s, s2, s].map(by); check(cards.every(Boolean) && e3.filter((t) => t === 'near').length === 2, 'two groups passed five times: their card every time, their call once each'); C.end(); }
    G.answer(true, s); q.x += 18; q.forwardSpeed = 9; run(20); check(G.still && !G.tour, 'yes: it stops first'); q.forwardSpeed = 0; run(20); check(G.tour, 'then they come'); G.end();
    { const p2 = { ...q, x: at[0], forwardSpeed: 0 }, e2 = [], K = new Fares({ ...G.g, phys: p2, tourists: people(), on: (e) => e2.push(e) }), go = (n) => { for (let i = 0; i < n; i++) K.frame(0.05, p2, true, true); }; K.own = [s]; go(3); K.haggle(); go(100); check(K.still && K.talk === s && !K.tour, 'they talk: the tuk-tuk stands, nobody gets in'); const h = K.groups.get(s).h; h.ask = h.max; K.name(); go(20); check(K.tour && K.tour.euro === h.max, 'the agreed price is the price of the tour', K.tour && K.tour.euro); K.end();
      const M = new Fares({ ...K.g, tourists: people() }); M.own = [s]; const g2 = (n) => { for (let i = 0; i < n; i++) M.frame(0.05, p2, true, true); }; g2(3); M.haggle(); g2(2); M.groups.get(s).h.ask = 999; M.name(); g2(3); check(!M.own.includes(s) && M.goers.length === 1 && !M.tour && !M.offer && e2.some((e) => e.type === 'walk'), 'too much: they walk away'); M.goers[0].T.figs[0].state = 'gone'; g2(1); check(!M.goers.length, 'and are gone'); M.end(); }
    const H = new Fares({ ...G.g, tourists: people() }); H.own = [s]; q.x = at[0]; run.call(null, 0); for (let i = 0; i < 3; i++) H.frame(0.05, q, true, true); H.answer(true); q.x += 300; H.frame(0.05, q, true, true); check(H.yes == null && !H.tour && ev.includes('gone'), 'he drove off: they stay'); H.end();
  }
  const done = seen.filter((e) => e.type === 'done'), full = done.filter((e) => e.seen === e.total); check(done.length >= 8 && full.length >= done.length * 0.85, 'tours one after another', `${full.length} of ${done.length} complete in 40 min, ${done.reduce((a, e) => a + e.euro + e.tip, 0)} €`); check(F.waiting.length > 0 || F.tour, 'people keep coming'); F.end();
}
if (bad) { console.log(bad, 'failed'); process.exit(1); } console.log('ALL OK');
