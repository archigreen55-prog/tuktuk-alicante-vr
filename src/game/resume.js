// The free ride goes on after a reload nobody asked for: a new version of the page, a browser short of memory, a lost WebGL context.
// Every two seconds the ride is kept on the device; the title then offers to go on from the same place for half an hour.
import { loadSetting, saveSetting } from '../settings.js';

const KEY = 'resume', FOR = 30 * 60e3, EVERY = 2;
export function createResume({ riding, state, now = () => Date.now() }) {
  let t = 0, last = 0; const had = loadSetting(KEY, null);
  const fine = (r) => !!r && [r.x, r.z, r.h, r.at].every(Number.isFinite) && now() - r.at < FOR && now() >= r.at;
  let offer = fine(had) ? had : null;
  const keep = () => { if (riding()) { const s = state(); if ([s.x, s.z, s.h].every(Number.isFinite)) { saveSetting(KEY, { ...s, at: now() }); last = 1; } } };
  if (typeof addEventListener === 'function') addEventListener('pagehide', keep);
  return {
    get offer() { return offer && fine(offer) ? offer : null; },
    take() { const r = this.offer; offer = null; return r; },
    tick(dt) { t += dt; if (t < EVERY) return; t = 0; if (riding()) keep(); },
    // the player left the ride himself: nothing to go on with
    forget() { offer = null; if (last || had) saveSetting(KEY, null); last = 0; },
    keep,
  };
}
// a lost context cannot be repaired here (the city's vertices are no longer in the page): keep the ride and load again, at most once a minute
export function reloadOnLostContext(canvas, keep, reload = () => location.reload()) {
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); keep(); const at = loadSetting('resume.lost', 0); if (Date.now() - at < 60e3) return; saveSetting('resume.lost', Date.now()); reload(); });
}
