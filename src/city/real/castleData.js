// The houses inside the Castillo de Santa Bárbara: heights and openings by eye after drone views (castleHouses.js draws them). No three.js here: the tests read it.
const pairs = (f) => Array.from({ length: f.length / 2 }, (_, i) => [f[i * 2], f[i * 2 + 1]]);
// over: m from the lowest ground at its foot to the roof; least: m the roof stands above the highest; rows: heights of the windows below the roof; ring: the footprint, where the map's one crosses a path
export const HOUSES = {
  'way/375662986': { over: 10.5, least: 0.4, rows: [3.2, 7.4], every: 5.4, tone: '#e6c79c' },                // the long hall, its back in the hill
  'way/375662980': { over: 9.5, least: 4, rows: [3.4], every: 7, tone: '#d9bf98', mat: 'stone' },            // the museum
  'way/375662983': { over: 4.6, least: 3.2, rows: [1.7], every: 4.2, tone: '#e3cba6' },                      // the café on the wall
  'way/375662981': { over: 13, least: 9, rows: [3.5], every: 9, tone: '#e2c194', mat: 'stone', rim: 0.9 },    // the square tower
  'way/375662979': { over: 8, least: 4.5, rows: [2.2, 5.4], every: 5, tone: '#e0bd90', hut: [[646, -277], 7, 5, 3.1] },   // with the red hut on its roof
  'way/375662985': { over: 5, least: 1, rows: [2.2], every: 6, tone: '#dcc29b', mat: 'stone' },
  'way/375662977': { over: 4.2, least: 3, rows: [1.6], every: 3.4, tone: '#e6cfa9' },
  'way/375662982': { over: 3.4, least: 2.8, rows: [], every: 3, tone: '#e6cfa9' },
  'way/375662978': { over: 0, least: 2.4, rows: [], every: 6, tone: '#dfc69f', ring: [574.9, -287.7, 570.4, -289.3, 571.7, -298.1, 567.8, -298.5, 567.8, -310, 582, -310.3, 582.6, -302, 597.3, -297.3, 593.1, -282.6, 578.1, -287.7] },
};
export const CASTLE_HOUSES = Object.keys(HOUSES);

// before the city is built: footprint and height, also for the feet of a walker (their roofs can be landed on)
export function levelHouses(city, H) {
  for (const b of city.buildings) {
    const S = HOUSES[b.id]; if (!S) continue; if (S.ring) b.p = S.ring; const g = [], p = pairs(b.p);
    p.forEach((a, i) => { const c = p[(i + 1) % p.length]; for (const t of [0, 0.5]) g.push(H(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t)); });
    b.h = Math.max(Math.min(...g) + S.over, Math.max(...g) + S.least) - b.y; b.s = 0;
  }
}
