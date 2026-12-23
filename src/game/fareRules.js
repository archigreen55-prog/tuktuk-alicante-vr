// The rules of the tours for people on the street (0.39.0): where they wait, what they want to see, what they pay. Shared by the game (fares.js) and the
// server of the common town (townRules.js). No DOM, no three.js, no input or output here.
export const FARE = {
  // where people wait and what they want to see: sights in the middle of the town; in the common town not where the ship's groups stand
  places: ['explanada', 'canalejas', 'brujas', 'university', 'rambla', 'townHall', 'santaMaria', 'mercado', 'luceros', 'sanFrancisco', 'casaCarbonell', 'ficus', 'teatroPrincipal', 'diputacion', 'estacion', 'teatroArniches', 'postiguet'],
  town: ['canalejas', 'brujas', 'luceros', 'casaCarbonell', 'ficus', 'diputacion', 'estacion', 'teatroArniches', 'postiguet'],
  n: 8, nTown: 5, refill: 20000,         // groups waiting; ms until somebody new comes
  kinds: { half: { stops: 3, secs: 240, euro: 50 }, hour: { stops: 5, secs: 420, euro: 100 } },   // the last stop is where they get out
  tip: 0.3,                              // of the price at most, for the time left
  hop: [120, 520],                       // m between two sights, as the crow flies
  show: 160, hide: 200, wave: 60,        // m: built, taken away, waving
  reach: 13, stop: 2.5, board: 0.5,      // m, m/s, s: standing beside them
  offer: 40, walk: 35,                   // m: they ask for the tour; from here they come to the tuk-tuk that stopped for them
  see: 20, slow: 9,                      // m, m/s: near and slow enough for a photo
};
export function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }
// a group is a number: everybody reads the same place and the same wish from it
export function fareOf(seed, pool) { const r = random(seed); return { seed, from: pool[Math.floor(r() * pool.length)], kind: r() < 0.6 ? 'half' : 'hour' }; }
// the sights of their tour, one after another, each within a short drive
export function fareStops(f, where) {
  const r = random(f.seed ^ 0x5bd1e995), out = []; let at = f.from;
  while (out.length < FARE.kinds[f.kind].stops) {
    const p = where(at), far = (id) => Math.hypot(where(id)[0] - p[0], where(id)[1] - p[1]), rest = FARE.places.filter((id) => id !== f.from && !out.includes(id)).sort((a, b) => far(a) - far(b));
    const good = rest.filter((id) => far(id) >= FARE.hop[0] && far(id) <= FARE.hop[1]); out.push(at = good.length ? good[Math.floor(r() * good.length)] : rest[0]);
  }
  return out;
}
// one more group at a place where nobody waits yet; null when there is none
export function newFare(list, pool, seed) { const used = new Set(list.map((s) => fareOf(s, pool).from)); for (let i = 0; i < 60; i++) { const s = (seed + i * 7919) >>> 0; if (!used.has(fareOf(s, pool).from)) return s; } return null; }
// euro: the price they agreed on (haggle.js)
export function farePay(kind, seen, left, euro = FARE.kinds[kind].euro) { const K = FARE.kinds[kind], full = seen >= K.stops; return { euro: Math.round(euro * Math.min(1, seen / K.stops)), tip: full ? Math.round(euro * FARE.tip * Math.max(0, left) / K.secs) : 0 }; }
