// data/raw/shops.osm.json (tools/fetch-shops.mjs), or the few places in alicante.osm.json without it -> data/shops.json:
// [kind, name, x, z, (street x, street z)] of every real shop. The game puts each on the nearest wall (src/city/real/shops.js); nothing is invented.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { proj, rectOf } from './area.mjs';

const file = existsSync('data/raw/shops.osm.json') ? 'data/raw/shops.osm.json' : 'data/raw/alicante.osm.json', src = JSON.parse(readFileSync(file, 'utf8')), R = rectOf();
const KIND = [   // first match wins: [kind, tag, values]
  ['pharmacy', 'amenity', /^pharmacy$/], ['icecream', 'amenity', /^ice_cream$/], ['icecream', 'shop', /^ice_cream$/], ['cafe', 'amenity', /^cafe$/], ['restaurant', 'amenity', /^(restaurant|fast_food)$/], ['bar', 'amenity', /^(bar|pub)$/],
  ['bank', 'amenity', /^(bank|bureau_de_change|dentist|doctors|clinic|veterinary)$/], ['bank', 'office', /./], ['hotel', 'tourism', /^(hotel|hostel|guest_house)$/],
  ['bakery', 'shop', /^(bakery|pastry|confectionery|chocolate)$/], ['fruit', 'shop', /^(greengrocer|farm)$/], ['food', 'shop', /^(supermarket|convenience|deli|butcher|seafood|wine|alcohol|kiosk|newsagent|health_food|tea|coffee|cheese|beverages)$/],
  ['fashion', 'shop', /^(clothes|shoes|bag|boutique|fashion.*|department_store|second_hand|sports|baby_goods|fabric|leather|underwear|tailor|charity|variety_store|wool|haberdashery)$/], ['hair', 'shop', /^(hairdresser|beauty|cosmetics|perfumery|massage|tattoo|wigs|hairdresser_supply|nails)$/],
  ['optic', 'shop', /^(optician|jewelry|watches|hearing_aids|pawnbroker|gold_buyer)$/], ['books', 'shop', /^(books|stationery|copyshop|art|frame|music|toys|games|comics|photo)$/], ['tech', 'shop', /^(mobile_phone|electronics|computer|video_games|telecommunication|hifi|e-cigarette|appliance)$/],
  ['bank', 'shop', /^(estate_agent|travel_agency|ticket|insurance|lottery|laundry|dry_cleaning|money_lender)$/], ['goods', 'shop', /^(?!vacant|no$).+/],
];
// a shop with a street in its address must open onto that street: the nearest point of the street's axis goes along with it
const roads = JSON.parse(readFileSync('data/city.json', 'utf8')).roads.filter((r) => r.n), addressed = { all: 0, found: 0 };
const onStreet = (name, x, z) => {
  let best = null, bd = 45; for (const r of roads) if (r.n === name) for (let i = 2; i < r.p.length; i += 2) { const ax = r.p[i - 2], az = r.p[i - 1], ex = r.p[i] - ax, ez = r.p[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(x - ax - ex * t, z - az - ez * t); if (d < bd) { bd = d; best = [+(ax + ex * t).toFixed(1), +(az + ez * t).toFixed(1)]; } }
  return best;
};
// photos show the shop in another house than the nearest wall
const SEEN = { 'Gioelia Cremeria': [177.5, 287] };
const out = [], seen = new Set(), count = {};
for (const e of src.elements) {
  const t = e.tags || {}, hit = KIND.find(([, k, re]) => t[k] && re.test(t[k])); if (!hit || t.disused === 'yes') continue;
  const lat = e.lat ?? e.center?.lat ?? (e.bounds && (e.bounds.minlat + e.bounds.maxlat) / 2), lon = e.lon ?? e.center?.lon ?? (e.bounds && (e.bounds.minlon + e.bounds.maxlon) / 2); if (!lat) continue;
  const [x, z] = proj(lat, lon), name = (t.name || t.brand || '').trim(), key = name + '|' + Math.round(x / 6) + '|' + Math.round(z / 6); if (x < R.minX || x > R.maxX || z < R.minZ || z > R.maxZ || seen.has(key)) continue;
  seen.add(key); count[hit[0]] = (count[hit[0]] || 0) + 1; const at = t['addr:street'] ? onStreet(t['addr:street'], x, z) : null; if (t['addr:street']) { addressed.all++; if (at) addressed.found++; } out.push([hit[0], name, ...(SEEN[name] || [+x.toFixed(1), +z.toFixed(1), ...(at || [])])]);
}
out.sort((a, b) => a[2] - b[2] || a[3] - b[3]);
writeFileSync('data/shops.json', JSON.stringify({ attribution: '© OpenStreetMap contributors, ODbL', source: file.split('/').pop(), osmTimestamp: src.osm3s?.timestamp_osm_base || null, shops: out }).replace(/\],\[/g, '],\n['));
console.log(out.length, 'shops', JSON.stringify(count), 'with an address', addressed.all, 'street found', addressed.found, 'from', file);
