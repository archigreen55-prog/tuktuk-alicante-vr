// Real shops, cafés, pharmacies, banks and hotels of central Alicante from OpenStreetMap (Overpass API).
// Usage: node tools/fetch-shops.mjs   -> writes data/raw/shops.osm.json, then run node tools/build-shops.mjs
// Data © OpenStreetMap contributors, ODbL.
import { writeFile, mkdir } from 'node:fs/promises';
import { BBOX } from './area.mjs';

const b = `${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east}`;
const query = `[out:json][timeout:120];(nwr["shop"](${b});nwr["amenity"~"^(cafe|restaurant|bar|pub|fast_food|ice_cream|pharmacy|bank|bureau_de_change|dentist|doctors|clinic|veterinary)$"](${b});nwr["tourism"~"^(hotel|hostel|guest_house)$"](${b});nwr["office"~"^(estate_agent|insurance|lawyer|travel_agent)$"](${b}););out center tags;`;
for (const url of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'osm-shops-fetch/1.0' }, body: 'data=' + encodeURIComponent(query) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json(); await mkdir('data/raw', { recursive: true }); await writeFile('data/raw/shops.osm.json', JSON.stringify(json));
    console.log(`${json.elements.length} places, ${json.osm3s && json.osm3s.timestamp_osm_base}`); process.exit(0);
  } catch (e) { console.warn(url, e.message); }
}
process.exit(1);
