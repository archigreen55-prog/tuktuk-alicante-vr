// Frame limiter for the phone (60 unless autoRes.js finds that a fast screen can be served).
// Called with the requestAnimationFrame timestamp before anything else in the frame: false = skip this
// frame (nothing is updated, so the next frame simply sees a longer dt). Exact on 60 and 120 Hz screens;
// not used in VR. fps <= 0: no limit.
export class FrameCap {
  constructor(fps) {
    this.setFps(fps);
    this.vsync = 16.7;   // ms between requestAnimationFrame calls (smoothed)
    this.raw = []; this.hz = 60;   // the refresh rate: from the shortest intervals, a busy phone skips many
    this.prev = 0;
    this.next = 0;
  }
  setFps(fps) { this.fps = fps > 0 ? fps : 0; this.interval = this.fps ? 1000 / this.fps : 0; this.next = 0; }
  allow(now) {
    if (this.prev) {
      const d = now - this.prev;
      if (d > 3 && d < 40) { this.vsync += (d - this.vsync) * 0.05; this.raw.push(d); if (this.raw.length >= 120) { this.hz = 1000 / this.raw.sort((a, b) => a - b)[24]; this.raw = []; } }
    }
    this.prev = now;
    if (!this.interval) return true;
    if (now < this.next - this.vsync * 0.5) return false;
    this.next = now - this.next > this.interval * 2 ? now + this.interval : this.next + this.interval;
    return true;
  }
}
