// data/raw/shops.osm.json (tools/fetch-shops.mjs), or the few places in alicante.osm.json without it -> data/shops.json:
// [kind, name, x, z] of every real shop. The game puts each on the nearest wall (src/city/real/shops.js); nothing is invented.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { proj, rectOf } from './area.mjs';

const file = existsSync('data/raw/shops.osm.json') ? 'data/raw/shops.osm.json' : 'data/raw/alicante.osm.json', src = JSON.parse(readFileSync(file, 'utf8')), R = rectOf();
const KIND = [   // first match wins: [kind, tag, values]
  ['pharmacy', 'amenity', /^pharmacy$/], ['icecream', 'amenity', /^ice_cream$/], ['icecream', 'shop', /^ice_cream$/], ['cafe', 'amenity', /^cafe$/], ['restaurant', 'amenity', /^(restaurant|fast_food)$/], ['bar', 'amenity', /^(bar|pub)$/],
  ['bank', 'amenity', /^(bank|bureau_de_change|dentist|doctors|clinic|veterinary)$/], ['bank', 'office', /./], ['hotel', 'tourism', /^(hotel|hostel|guest_house)$/],
  ['bakery', 'shop', /^(bakery|pastry|confectionery|chocolate)$/], ['fruit', 'shop', /^(greengrocer|florist|farm|garden_centre)$/], ['food', 'shop', /^(supermarket|convenience|deli|butcher|seafood|wine|alcohol|kiosk|newsagent|health_food|tea|coffee|cheese|beverages)$/],
  ['fashion', 'shop', /^(clothes|shoes|bag|boutique|fashion.*|department_store|second_hand|sports|baby_goods|fabric|leather|underwear|tailor|charity|variety_store|wool|haberdashery)$/], ['hair', 'shop', /^(hairdresser|beauty|cosmetics|perfumery|massage|tattoo|wigs|hairdresser_supply|nails)$/],
  ['optic', 'shop', /^(optician|jewelry|watches|hearing_aids|pawnbroker|gold_buyer)$/], ['books', 'shop', /^(books|stationery|copyshop|art|frame|music|toys|games|comics|photo)$/], ['tech', 'shop', /^(mobile_phone|electronics|computer|video_games|telecommunication|hifi|e-cigarette|appliance)$/],
  ['bank', 'shop', /^(estate_agent|travel_agency|ticket|insurance|lottery|laundry|dry_cleaning|money_lender)$/], ['goods', 'shop', /^(?!vacant|no$).+/],
];
const out = [], seen = new Set(), count = {};
for (const e of src.elements) {
  const t = e.tags || {}, hit = KIND.find(([, k, re]) => t[k] && re.test(t[k])); if (!hit || t.disused === 'yes') continue;
  const lat = e.lat ?? e.center?.lat ?? (e.bounds && (e.bounds.minlat + e.bounds.maxlat) / 2), lon = e.lon ?? e.center?.lon ?? (e.bounds && (e.bounds.minlon + e.bounds.maxlon) / 2); if (!lat) continue;
  const [x, z] = proj(lat, lon), name = (t.name || t.brand || '').trim(), key = name + '|' + Math.round(x / 6) + '|' + Math.round(z / 6); if (x < R.minX || x > R.maxX || z < R.minZ || z > R.maxZ || seen.has(key)) continue;
  seen.add(key); count[hit[0]] = (count[hit[0]] || 0) + 1; out.push([hit[0], name, +x.toFixed(1), +z.toFixed(1)]);
}
out.sort((a, b) => a[2] - b[2] || a[3] - b[3]);
writeFileSync('data/shops.json', JSON.stringify({ attribution: '© OpenStreetMap contributors, ODbL', source: file.split('/').pop(), osmTimestamp: src.osm3s?.timestamp_osm_base || null, shops: out }).replace(/\],\[/g, '],\n['));
console.log(out.length, 'shops', JSON.stringify(count), 'from', file);
