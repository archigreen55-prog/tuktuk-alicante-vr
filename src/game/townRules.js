// The common town (0.36.0): one live Alicante for everybody who comes in, up to TOWN.players in one copy of it. No start button and no code: a common
// mission is always on, the next one follows by itself, and whoever likes takes part. The same rules run on the server (server/town.js) and in the town
// with the computer's drivers (localTown.js). No DOM, no three.js, no input or output here.
// Strangers meet here, children too: nobody can write anything. Names are picked from a list, talk is a choice of ready phrases.
import { MISSION, MissionState, missionPlan } from './mission.js';
import { FARE, newFare } from './fareRules.js';

export const TOWN = {
  players: 8, count: 6,                  // in one town; towns that may be open at once
  lead: 6000, rest: 14000,               // ms from the announcement to the start, from the end to the next announcement
  grace: 15000, idle: 5 * 60000,         // ms a lost player keeps the place; ms without moving before the place is given to somebody else
  hz: { near: 10, far: 4, still: 1 }, near: 130,   // states a second: somebody within `near` m, nobody near, standing
  sayGap: 1200,
  kinds: ['ship', 'gifts'],
  gifts: { places: ['explanada', 'canalejas', 'brujas', 'university', 'rambla', 'townHall', 'santaMaria', 'mercado', 'luceros', 'sanFrancisco', 'casaCarbonell', 'ficus', 'teatroPrincipal', 'diputacion', 'estacion', 'teatroArniches', 'postiguet'],
    n: [0, 5, 7, 9, 10, 11, 12, 13, 14], secs: 240, reach: 8, up: 7 },   // gifts by the number of players, s, m to touch one, m above the ground at most
  euro: { ship: MISSION.euro, gifts: 20, win: 60 },   // for a group, for a gift, for everybody who helped when all is done
  say: [['👋', 'hi'], ['👉', 'follow'], ['🙏', 'help'], ['👍', 'thanks'], ['🎉', 'great'], ['😂', 'haha']],   // i18n: town.say.<id>
};
const WORDS = ['Turrón', 'Paella', 'Horchata', 'Palmera', 'Gaviota', 'Delfín', 'Naranja', 'Limón', 'Sardina', 'Churro', 'Abanico', 'Castillo', 'Marea', 'Coral', 'Dátil', 'Higo', 'Olivo', 'Faro', 'Velero', 'Brisa', 'Cometa', 'Tortuga', 'Pulpo', 'Sol'];
export const makeNick = () => { const r = crypto.getRandomValues(new Uint32Array(2)); return (r[0] % WORDS.length) * 100 + 10 + r[1] % 90; };
export const cleanNick = (n) => (Number.isInteger(n) && n >= 10 && n < WORDS.length * 100 && n % 100 >= 10 ? n : 10);
export const nickText = (n) => `${WORDS[Math.floor(cleanNick(n) / 100)]} ${cleanNick(n) % 100}`;

function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }

// the same everywhere for the same seed: { jobs: [{ from, to, out }], secs }; a gift is a job that is done where it begins
export function roundPlan(kind, seed, n) {
  if (kind === 'gifts') {
    const G = TOWN.gifts, r = random(seed), list = [...G.places]; for (let i = list.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [list[i], list[k]] = [list[k], list[i]]; }
    return { jobs: list.slice(0, G.n[Math.max(1, Math.min(TOWN.players, n))]).map((from) => ({ from, to: null, out: true })), secs: G.secs };
  }
  const p = missionPlan(seed, n); return { jobs: p.jobs, secs: Math.min(MISSION.secs[1], Math.round(p.secs * 1.2 / 10) * 10) };   // not everybody in the town helps
}
export const roundState = (r) => new MissionState(r.seed, r.n, r, roundPlan(r.kind, r.seed, r.n));
// what the player `id` gets for a round that is over
export function roundResult(r, id) { const own = r.done.filter((d) => d === id).length, won = r.done.every(Boolean); return { won, own, done: r.done.filter(Boolean).length, total: r.done.length, bonus: won && own ? TOWN.euro.win : 0 }; }

// players: { id, token, nick, style, ups, known, off }: `known` after the first "me", nobody sees a player before it
export class TownCore {
  // fares: the people waiting for a tour (fareRules.js), a number each; fareAt: ms when somebody new comes
  constructor(round = null, fares = null) { this.round = round; this.players = []; this.fares = fares || []; this.fareAt = 0; }
  get here() { return this.players.filter((p) => !p.off); }
  add(p, now) {
    let id = Math.max(0, ...this.players.map((x) => x.id)) + 1; if (id > 250) for (id = 1; this.players.some((x) => x.id === id); id++);
    const q = { id, nick: 10, style: null, ups: null, known: false, off: 0, moved: now, said: 0, ...p }; this.players.push(q); return q;
  }
  remove(id) { this.players = this.players.filter((p) => p.id !== id); }
  // the clock: lost players go, the round begins, ends, is followed by the next. Returns whether anything changed
  step(now, seed = crypto.getRandomValues(new Uint32Array(1))[0]) {
    const n = this.players.length; this.players = this.players.filter((p) => !p.off || now - p.off < TOWN.grace); let changed = n !== this.players.length, r = this.round;
    if (!this.players.length) { this.round = null; this.fares = []; return changed || !!r; }
    if (this.fares.length < FARE.nTown && (!this.fares.length || now >= this.fareAt)) { const first = !this.fares.length; do { const s = newFare(this.fares, FARE.town, (seed ^ Math.imul(this.fares.length + 1, 0x9e3779b1) ^ (now >>> 0)) >>> 0); if (s == null) break; this.fares.push(s); changed = true; } while (first && this.fares.length < FARE.nTown); this.fareAt = now + FARE.refill; }
    if (r && !r.end) {
      const S = roundState(r); for (const i of new Set(r.ride)) if (i && !this.players.some((p) => p.id === i)) { S.free(i); changed = true; } r.ride = S.ride;
      if (!S.left || now >= r.at + r.secs * 1000) { r.end = Math.min(now, r.at + r.secs * 1000); changed = true; }
    }
    if (!r || (r.end && now >= r.end + TOWN.rest)) {
      const no = r ? r.no + 1 : 1, kind = TOWN.kinds[(no - 1) % TOWN.kinds.length], count = Math.max(1, this.players.length), p = roundPlan(kind, seed, count), zero = p.jobs.map(() => 0);
      this.round = { no, kind, seed, n: count, secs: p.secs, at: now + TOWN.lead, end: 0, ride: zero, done: [...zero], since: [...zero] }; changed = true;
    }
    return changed;
  }
  // ms of the next moment something happens by itself
  get next() { const r = this.round, t = this.players.filter((p) => p.off).map((p) => p.off + TOWN.grace); if (this.fares.length < FARE.nTown && this.players.length) t.push(this.fareAt); if (r) t.push(r.end ? r.end + TOWN.rest : r.at + r.secs * 1000); return t.length ? Math.min(...t) : null; }
  // 'take' | 'drop' of job i by a player. Returns whether anything changed
  act(what, i, id, now) {
    const r = this.round; if (!r || r.end || now < r.at - 300 || !Number.isInteger(i)) return false; const S = roundState(r);
    if (r.kind === 'gifts') { if (what !== 'take' || !S.jobs[i] || S.done[i]) return false; S.done[i] = id; } else if (!(what === 'take' ? S.take(i, id, now) : S.drop(i, id, now))) return false;
    Object.assign(r, { ride: S.ride, done: S.done, since: S.since }); return true;
  }
  // the first who stops beside a group has it
  hail(seed, now) { if (!this.fares.includes(seed)) return false; if (this.fares.length === FARE.nTown) this.fareAt = now + FARE.refill; this.fares = this.fares.filter((s) => s !== seed); return true; }
  view(now) { const r = this.round; return { mode: 'town', state: 'town', now, fares: [...this.fares], players: this.players.filter((p) => p.known).map(({ id, nick, style, ups, off, bot }) => ({ id, nick, style, ups, off: !!off, bot: !!bot })), round: r ? { no: r.no, kind: r.kind, seed: r.seed, n: r.n, secs: r.secs, at: r.at, end: r.end, ride: [...r.ride], done: [...r.done], since: [] } : null }; }
}
