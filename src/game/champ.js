// The Alicante championship (0.24.0): the player's best time on every track gives points and a medal; the sum of the points is the rating. The same
// formula runs on the server (server/board.js) for the common table. No DOM here.
export const MEDALS = ['gold', 'silver', 'bronze'];
export const MEDAL_PRIZE = { gold: 200, silver: 100, bronze: 50 };   // €, once per medal and track
// ref: the times of the three bots' recordings, s: { beginner, normal, pro }. The pro's own time = 1000 points
export const points = (time, ref) => (time > 0 ? Math.round(1000 * Math.min(1.5, ref.pro / time)) : 0);
export const medal = (time, ref) => (!(time > 0) ? null : time <= ref.pro * 1.04 ? 'gold' : time <= ref.normal * 1.04 ? 'silver' : time <= ref.beginner * 1.04 ? 'bronze' : null);
// what the next medal asks for: { medal, time } or null with the gold one in hand
export function nextMedal(time, ref) { const m = medal(time, ref), i = m ? MEDALS.indexOf(m) - 1 : 2; return i < 0 ? null : { medal: MEDALS[i], time: ref[{ gold: 'pro', silver: 'normal', bronze: 'beginner' }[MEDALS[i]]] * 1.04 }; }
// bests: { track: s }, refs: { track: ref } -> { rows: [{ id, time, points, medal, next }], total, medals: { gold, silver, bronze } }
export function standing(bests, refs) {
  const rows = Object.keys(refs).map((id) => ({ id, time: bests[id] || null, points: points(bests[id], refs[id]), medal: medal(bests[id], refs[id]), next: nextMedal(bests[id], refs[id]) }));
  return { rows, total: rows.reduce((s, r) => s + r.points, 0), medals: Object.fromEntries(MEDALS.map((m) => [m, rows.filter((r) => r.medal === m).length])) };
}
