// The coins on the road as music (0.87.0): a row of coins is one soft strum of a guitar, the next row the next chord of the Andalusian cadence (Am G F E). Until
// 0.86 every coin beeped, five times in a row, all along the way. No Web Audio here: tools/test-pickups.mjs; the chords: tools/make-guitar-sounds.mjs.
export const TUNE = { chords: 4, gap: 2.5, again: 20 };   // s from one strum to the next at least (the magnet pulls coins of many rows at once); s a row stays silent after its last coin
export class CoinTune {
  constructor() { this.rows = new Map(); this.at = -Infinity; this.next = 0; }
  // a coin of this row is taken at the time t, s: the number of the chord to strum, or -1
  take(row, t) {
    const last = this.rows.get(row); this.rows.set(row, t); if ((last !== undefined && t - last < TUNE.again) || t - this.at < TUNE.gap) return -1;
    this.at = t; const n = this.next; this.next = (n + 1) % TUNE.chords; return n;
  }
}
