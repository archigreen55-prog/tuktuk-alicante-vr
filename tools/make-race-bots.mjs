// The bots of the races: the three autopilots of tools/sim-arcade.mjs drive every track of data/races/index.json with the game's own physics and
// collisions; their recordings (src/game/ghost.js) go to data/races/bots.json. Run it after any change of a track, the physics or the city:
//   node tools/make-race-bots.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { simulate, loadLevelFile } from './sim-arcade.mjs';
import { CLASSES } from '../src/vehicle/style.js';
import { Recorder, encodeGhost, decodeGhost } from '../src/game/ghost.js';

const out = {}, tracks = {};   // tracks: what the championship server checks a time against (server/board.js)
for (const row of JSON.parse(await readFile('data/races/index.json', 'utf8')).races) {
  const id = await loadLevelFile(`data/races/${row.file}`); out[id] = []; tracks[id] = { gates: [], ref: [] };
  for (let cls = 0; cls < CLASSES.length; cls++) { out[id].push({}); tracks[id].ref.push({});
  for (const driver of ['beginner', 'normal', 'pro']) {
    const rec = new Recorder(); let end = null;
    const r = simulate(id, driver, { cls, onStep: (_, phys, run) => { if (!run.done) rec.add(run.clock, phys.x, phys.z, phys.heading); else if (!end) end = [phys.x, phys.z, phys.heading]; } });
    if (r.r.state !== 'finished' || r.r.missed || r.stuck) throw new Error(`${id} ${cls} ${driver}: ${r.r.state}, missed ${r.r.missed}, stuck ${r.stuck}`);
    rec.end(...end);
    const code = encodeGhost({ track: id, cls, name: driver, time: r.run.clock, pts: rec.pts });
    if (!decodeGhost(code)) throw new Error('codec');
    out[id][cls][driver] = code; tracks[id].ref[cls][driver] = decodeGhost(code).time; tracks[id].gates = r.run.gates.map((g) => g.p.map((v) => Math.round(v)));
    console.log(id, CLASSES[cls].id, driver, `${r.run.clock.toFixed(1)} s, ${rec.pts.length} samples, ${code.length} characters, wall hits ${r.run.hits}`);
  } }
}
await writeFile('data/races/bots.json', JSON.stringify(out, null, 1) + '\n');
await writeFile('server/tracks.json', JSON.stringify(tracks) + '\n');
