// Haggling over the price of a tour (0.54.0): people on the street name theirs, the driver may name his own and stand by it; they agree, meet him halfway,
// or walk away. What a group can pay follows from its number (fareRules.js), so everybody in the common town hears the same first offer. No DOM here.
import { FARE, random } from './fareRules.js';

const STEP = { half: 5, hour: 10 };   // €
export const HAGGLE = {
  offer: [0.6, 1], max: [0.95, 1.5],  // of the usual price: what they say first, what they can pay (nobody sees it)
  rounds: [2, 3],                     // so many times they answer with a price of their own
  rude: 1.5,                          // so many times over what they can pay: they just go
  firm: 1.2, luck: 0.5,               // he stands by a price up to this much over it: half of them give in
};
const mid = ([a, b], k) => a + (b - a) * k;

export class Haggle {
  constructor(f) {
    const r = random(f.seed ^ 0x2c1b3c6d), base = FARE.kinds[f.kind].euro, s = this.step = STEP[f.kind], round = (v) => Math.round(v / s) * s;
    this.offer = round(base * mid(HAGGLE.offer, r())); this.max = Math.max(this.offer, round(base * mid(HAGGLE.max, r()))); this.left = r() < 0.5 ? HAGGLE.rounds[0] : HAGGLE.rounds[1]; this.soft = r() < HAGGLE.luck;
    this.ask = this.offer + 2 * s; this.said = null; this.top = base * 3;
  }
  get last() { return this.left <= 0; }                 // they will not go any higher
  get firm() { return this.said !== null && (this.last || this.ask >= this.said); }   // the same price again, or over their last word
  turn(d) { this.ask = Math.max(this.offer + this.step, Math.min(this.top, this.ask + d * this.step)); }
  // the driver names `ask`; -> 'deal' (at that price) | 'more' (a better offer) | 'last' (their last word) | 'gone'
  name() {
    const { ask, max, step: s } = this, firm = this.firm; if (ask <= max) return this.deal(ask);
    if (firm) return ask <= max * HAGGLE.firm && this.soft ? this.deal(ask) : 'gone';
    if (ask > max * HAGGLE.rude || this.last) return 'gone';
    this.said = ask; this.left--; this.offer = this.last ? max : Math.min(max, this.offer + Math.max(s, Math.round((max - this.offer) / 2 / s) * s)); return this.last ? 'last' : 'more';
  }
  deal(v) { this.offer = v; return 'deal'; }
}
