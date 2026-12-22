// Resolution and frame rate that follow the phone (photoreal look): when frames take longer than the target allows, fewer pixels are
// drawn; when there is time to spare for a while, more again. On a screen faster than 60 Hz the game first settles at 60 with all its
// pixels and then tries 120; if the phone cannot hold it, it goes back and waits longer before the next try.
// Steps are rare, because a change of size costs a frame by itself.
export const STEPS = [1, 0.8, 0.64, 0.5];   // share of the pixel budget
export class AutoRes {
  // apply(): the size changed; pace(fps): the target changed (null: 60 only)
  constructor(apply, pace = null) { this.apply = apply; this.pace = pace; this.fps = 60; this.step = 0; this.dts = []; this.since = 0; this.good = 0; this.wait = 12; this.skip = 1; this.calm = 0; this.rest = 6; this.floor = STEPS.length - 1; }
  get share() { return STEPS[this.step]; }
  // dt: seconds since the last frame, measured, not capped; hz: the refresh rate of the screen
  frame(dt, hz = 60) {
    if (dt > 0.4) { this.dts.length = 0; this.since = 0; return; }   // a pause, a loading hitch
    if (this.skip > 0) { this.skip -= dt; return; }
    this.dts.push(dt); this.since += dt; if (this.since < 1.5) return;
    const t = this.since, ms = 1000 / this.fps, m = this.dts.sort((a, b) => a - b)[this.dts.length >> 1] * 1000; this.dts = []; this.since = 0;
    if (this.fps > 60) {   // the fast mode: at most one step of pixels is given up for it
      if (m <= ms * 1.17) return; if (this.step < 1) return this.set(1); this.rest = Math.min(240, this.rest * 3); this.target(60); return;
    }
    if (m > ms * 1.17) { this.good = this.calm = 0; if (this.step < STEPS.length - 1) { const back = this.tried; if (back) { this.wait = Math.min(60, this.wait * 2); this.tried = false; } this.set(this.step + (!back && m > 30 && this.step < STEPS.length - 2 ? 2 : 1)); } return; }
    if (m >= ms * 1.056) { this.good = this.calm = 0; return; }
    if (this.step > 0) { this.good += t; if (this.good >= this.wait) { this.good = 0; this.tried = true; this.set(this.step - 1); } return; }
    if (this.pace && hz > 100) { this.calm += t; if (this.calm >= this.rest) this.target(120); }
  }
  target(fps) { this.fps = fps; this.calm = this.good = 0; this.skip = 0.4; this.pace(fps); if (fps === 60 && this.step) this.set(0); }
  set(i) { this.step = i; this.skip = 0.4; this.apply(); }
}
