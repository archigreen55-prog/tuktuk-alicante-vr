// How often the town speaks to one who drives (0.87.0). On the go a place is offered once, for a few seconds, and the next one only after a rest; what he has read is
// not offered any more. The owner: "every mark beeps every time, and even the same place many times". On foot, standing and by a tap the aim is free as before
// (storyBook.js, seek). No page and no three.js here: tools/test-calm.mjs.
// show: s an offer stays; cut: one that went sooner than this (the card of the passengers came) does not count; rest: s before a sight (a stop of the tours) and before any other thing;
// again: s before the same place is offered again; far: m, farther from the place it goes at once; hush: s of rest after he has closed one himself
export const CALM = { show: 7, cut: 2.5, rest: { sight: 5, other: 14 }, again: 900, far: 90, hush: 40 };

export class Calm {
  constructor() { this.said = new Map(); this.now = null; this.from = 0; this.until = -Infinity; this.end = -Infinity; }
  // may this place be offered now? o: { sight, read: he knows the story, rest: false for the guide who talks by himself }
  allows(id, t, o = {}) { const at = this.said.get(id); return !o.read && (at === undefined || t - at > CALM.again) && t >= this.until && (o.rest === false || t - this.end > (o.sight ? CALM.rest.sight : CALM.rest.other)); }
  // the offer that is up stays for its seconds; d: m to it
  holds(t, d) { return this.now !== null && t - this.from < CALM.show && d < CALM.far; }
  // what is offered now, or null
  set(id, t) { if (id === this.now) return; if (this.now !== null) { this.end = t; if (t - this.from < CALM.cut) this.said.delete(this.now); } this.now = id; this.from = t; if (id !== null) this.said.set(id, t); }
  // he has closed it, also at once
  hush(t) { const id = this.now; this.set(null, t); if (id !== null) this.said.set(id, t); this.until = t + CALM.hush; }
}
