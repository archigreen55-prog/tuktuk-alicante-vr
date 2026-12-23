// OpenStreetMap: traffic lights, signs, crossings, stop and give-way lines -> data/raw/signs.osm.json
// NODE_USE_ENV_PROXY=1 node tools/fetch-signs.mjs ; then node tools/build-signs.mjs. Data © OpenStreetMap contributors, ODbL.
import { mkdir, writeFile } from 'node:fs/promises';
import { BBOX as B } from './area.mjs';
const b = `${B.south},${B.west},${B.north},${B.east}`;
const q = `[out:json][timeout:90];(node["highway"~"^(traffic_signals|crossing|stop|give_way|mini_roundabout|speed_camera|bus_stop)$"](${b});node["traffic_sign"](${b});node["traffic_calming"](${b}););out body;`;
for (const url of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'open-data-fetch/1.0' }, body: 'data=' + encodeURIComponent(q), signal: AbortSignal.timeout(100000) }); const text = await r.text(); if (!r.ok || text[0] !== '{') throw new Error(`HTTP ${r.status} ${(text.match(/remark>[^<]*|Error<\/strong>:[^<]*/) || [''])[0]}`);
    const j = JSON.parse(text); if (!j.elements || j.elements.length < 100) throw new Error('too few elements'); await mkdir(new URL('../data/raw/', import.meta.url), { recursive: true }); await writeFile(new URL('../data/raw/signs.osm.json', import.meta.url), JSON.stringify(j)); console.log(url, j.elements.length, j.osm3s && j.osm3s.timestamp_osm_base); process.exit(0);
  } catch (e) { console.log(url, e.message); }
}
process.exit(1);
