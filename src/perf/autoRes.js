// Resolution that follows the phone (photoreal look): when frames take longer than a 60 Hz screen allows, fewer pixels are drawn;
// when there is time to spare for a while, more again. Steps are rare, because a change of size costs a frame by itself.
export const STEPS = [1, 0.8, 0.64, 0.5];   // share of the pixel budget
export class AutoRes {
  constructor(apply) { this.apply = apply; this.step = 0; this.dts = []; this.since = 0; this.good = 0; this.wait = 12; this.skip = 1; }
  get share() { return STEPS[this.step]; }
  // dt: seconds since the last frame, measured, not capped
  frame(dt) {
    if (dt > 0.4) { this.dts.length = 0; this.since = 0; return; }   // a pause, a loading hitch
    if (this.skip > 0) { this.skip -= dt; return; }
    this.dts.push(dt); this.since += dt; if (this.since < 1.5) return;
    const m = this.dts.sort((a, b) => a - b)[this.dts.length >> 1] * 1000; this.dts = []; this.since = 0;
    if (m > 19.5) { this.good = 0; if (this.step < STEPS.length - 1) { const back = this.tried; if (back) { this.wait = Math.min(60, this.wait * 2); this.tried = false; } this.set(this.step + (!back && m > 30 && this.step < STEPS.length - 2 ? 2 : 1)); } }
    else if (m < 17.6 && this.step > 0) { this.good += 1.5; if (this.good >= this.wait) { this.good = 0; this.tried = true; this.set(this.step - 1); } } else this.good = 0;
  }
  set(i) { this.step = i; this.skip = 0.4; this.apply(); }
}
