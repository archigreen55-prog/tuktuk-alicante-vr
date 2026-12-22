// The mission for the whole room (0.33.0), "The ship is leaving": some tourists wait at the port and want to see the town, others are in the town and
// have to be back at the ship; the team takes everybody where they want to go before the ship leaves. One clock, one account for all.
// Known to the page, to the room on the server (server/room.js) and to the room with the computer's partner (localRoom.js). No DOM, no three.js.
export const MISSION = {
  port: 'melia',
  // [place of data/city.json, m by road from the port, m back to it]: node tools/test-mission.mjs compares them with the road graph
  places: [['explanada', 702, 1518], ['townHall', 450, 1116], ['santaMaria', 542, 988], ['teatroPrincipal', 816, 1200], ['rambla', 694, 984],
    ['university', 1056, 1216], ['mercado', 1217, 1567], ['sanFrancisco', 1118, 1543]],
  jobs: { 1: 4, 2: 4, 3: 6, 4: 8 },       // groups by the number of players
  speed: 14, spare: 1.3, empty: 450, secs: [180, 360], // m/s on the way with everything, the spare time, m driven empty for each group, the shortest and the longest clock
  reach: 9, stop: 2.5, board: 0.9,         // m from the group, m/s at most, s of standing until they are in or out
  minRide: 4,                              // s: nobody is delivered sooner than this after getting in
  euro: 35, star: 40,                      // € for every group (for everybody in the team), € for each star
  stars: [0, 0.12, 0.25],                  // the share of the clock left for 1, 2, 3 stars
};

function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }

// the same seed and number of players give the same mission everywhere: { jobs: [{ from, to, out }], secs }
export function missionPlan(seed, players) {
  const M = MISSION, r = random(seed), n = Math.max(1, Math.min(4, players | 0)), list = [...M.places];
  for (let i = list.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [list[i], list[k]] = [list[k], list[i]]; }
  const jobs = []; let m = 0;
  for (let i = 0; i < M.jobs[n]; i++) {   // by turns from the ship and to the ship: a tuk-tuk need not drive empty
    const [id, out, back] = list[i % list.length], ship = i % 2 === 0; m += (ship ? out : back) + M.empty;
    jobs.push(ship ? { from: M.port, to: id, out: true } : { from: id, to: M.port, out: false });
  }
  return { jobs, secs: Math.round(Math.max(M.secs[0], Math.min(M.secs[1], m / M.speed / n * M.spare + 40)) / 10) * 10 };
}

// who carries whom; ride[i]: 0 nobody, else the player's number; done[i]: the player who delivered the group, or 0
export class MissionState {
  constructor(seed, players, saved = null) { this.seed = seed; this.players = players; const p = missionPlan(seed, players); this.jobs = p.jobs; this.secs = p.secs; this.ride = saved ? saved.ride : p.jobs.map(() => 0); this.done = saved ? saved.done : p.jobs.map(() => 0); this.since = saved ? saved.since : p.jobs.map(() => 0); }
  get left() { return this.done.filter((d) => !d).length; }
  carries(id) { return this.ride.indexOf(id); }
  // now: ms. Both return whether anything changed
  take(i, id, now) { if (!this.jobs[i] || this.ride[i] || this.done[i] || this.carries(id) >= 0) return false; this.ride[i] = id; this.since[i] = now; return true; }
  drop(i, id, now) { if (!this.jobs[i] || this.ride[i] !== id || now - this.since[i] < MISSION.minRide * 1000) return false; this.ride[i] = 0; this.done[i] = id; return true; }
  // a player is gone: the group waits where it got in
  free(id) { const i = this.carries(id); if (i >= 0) this.ride[i] = 0; return i >= 0; }
  save() { return { seed: this.seed, players: this.players, ride: this.ride, done: this.done, since: this.since }; }
}

// left: s on the clock when it ended (0: the ship is gone). { won, stars, groups, total, euro }
export function missionResult(done, secs, left) {
  const groups = done.filter(Boolean).length, won = groups === done.length, share = left / secs, stars = won ? MISSION.stars.filter((s) => share >= s).length : 0;
  return { won, stars, groups, total: done.length, left: Math.max(0, left), euro: groups * MISSION.euro + stars * MISSION.star };
}

// Which group this player should go for: the nearest free one, unless a team mate without passengers is clearly nearer to it. `now`: the present choice, kept
// while it is about as good. where(id) -> [x, z]; mates: [{ x, z, busy }]
export function pickJob(state, where, me, mates, now = -1) {
  let best = -1, min = Infinity;
  state.jobs.forEach((j, i) => {
    if (state.ride[i] || state.done[i]) return;
    const p = where(j.from), d = Math.hypot(p[0] - me.x, p[1] - me.z); let cost = d - (i === now ? 80 : 0);
    // several groups at one place: a team mate there leaves the other groups free
    const here = state.jobs.filter((o, k) => o.from === j.from && !state.ride[k] && !state.done[k]).length, nearer = mates.filter((q) => !q.busy && Math.hypot(p[0] - q.x, p[1] - q.z) < d - 40).length;
    if (nearer >= here) cost += 600;
    if (cost < min) { min = cost; best = i; }
  });
  return best;
}
