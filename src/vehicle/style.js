// The garage's data (no three.js: the ghost codec and the tools read it too): the looks of a tuk-tuk, the three upgrades, their prices, the wallet.
// A style is an object { body, roof, livery, neon, topper, rims } of indexes into STYLE. The indexes travel in the challenge links
// (src/game/ghost.js), so the lists only GROW at the end: never reorder or remove a row.
import { loadSetting, saveSetting } from '../settings.js';
import { FLEET, fleetCar, noseOf } from './fleet.js';

export const STYLE = {
  body: [['yellow', 0xf2c230], ['red', 0xd62828], ['turquoise', 0x17a2a2], ['pink', 0xf0569a], ['blue', 0x1f5fd0], ['orange', 0xf3722c], ['white', 0xf4f1ea], ['black', 0x20242b], ['lime', 0x8ac926], ['violet', 0x7b3fe4], ['gold', 0xe3b22e]],
  roof: [['green', 0x1f6b45], ['white', 0xf4f1ea], ['black', 0x20242b], ['red', 0xc1121f], ['blue', 0x1d4ed8], ['yellow', 0xffc93c], ['pink', 0xff7ab8]],
  livery: [['none'], ['stripes'], ['checker'], ['flames'], ['ua'], ['bluewhite']],
  neon: [['none'], ['cyan', 0x1ee8ff], ['magenta', 0xff2fd0], ['lime', 0x6dff3a], ['amber', 0xff8a1e]],
  topper: [['none'], ['taxi'], ['surf'], ['speakers'], ['garland'], ['santa']],
  car: [['tuk'], ['monster'], ['sleigh'], ['limo'], ...FLEET.map((f) => [f.id])],   // the vehicle itself (0.29.0): the game's own ones, then the tuk-tuks of real drivers (fleet.js); 16 fit into a link (ghost.js)
  rims: [['black', 0x161616], ['chrome', 0xd8dde2], ['gold', 0xe0a92e], ['red', 0xd62828], ['white', 0xf4f1ea]],
};
// the golden body is the prize of the championship: a gold medal on every track
export const LOCKED = { body: { gold: 'garage.gold' } };
export const unlocked = (k, id) => !(LOCKED[k] && LOCKED[k][id]) || loadSetting(LOCKED[k][id], false) === true;
export const STYLE_KEYS = Object.keys(STYLE);
export const DEFAULT_STYLE = { body: 0, roof: 0, livery: 0, neon: 0, topper: 0, car: 0, rims: 0 };
export const cleanStyle = (s) => Object.fromEntries(STYLE_KEYS.map((k) => { const i = Math.round(Number(s && s[k])); return [k, i >= 0 && i < STYLE[k].length ? i : 0]; }));

// the other vehicles: the price in the garage; the sleigh is a Christmas present. They are as fast as the class says; the monster also climbs slopes that
// stop the others and may leave the road
export const CAR_PRICE = STYLE.car.map(([id]) => (id === 'monster' ? 800 : 0));
export const carName = (s) => STYLE.car[cleanStyle(s).car][0];
// a link that opens the game on one vehicle (0.90.1), for the drivers to send each other: #tuk=alicante-tours-nl, the name written on it; one of the game's own goes by its id
const carWord = (id) => (fleetCar(id) ? fleetCar(id).brand.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : '') || id;
export const carHash = (i) => `#tuk=${carWord(STYLE.car[i][0])}`;
export const carOfHash = (hash) => STYLE.car.findIndex((_, i) => carHash(i) === String(hash).toLowerCase());   // -1: no such vehicle
// the tour vehicles have the front wheel farther ahead: one more collision circle at the nose
export const offroad = (T, car) => { const id = (STYLE.car[car] || [])[0], nose = id === 'limo' ? 1.0 : noseOf(id); return nose ? { ...T, circles: [...T.circles, nose] } : id === 'monster' ? { ...T, slopeWallRise: 1.5, slopeScrape: 0.995 } : T; };

// upgrades: level 0..3 each, bought with the tips earned in Crazy Tuk and the races
export const UPGRADES = ['motor', 'nitro', 'tyres'];
export const UP_MAX = 3;
export const UP_PRICE = [200, 450, 900];   // € for level 1, 2, 3
export const cleanUps = (u) => Object.fromEntries(UPGRADES.map((k) => [k, Math.max(0, Math.min(UP_MAX, Math.round(Number(u && u[k])) || 0))]));
// the classes of the tuk-tuks (0.25.0): a faster one also grips, brakes and turns harder, or it could not take the corners of the city. The index travels
// in the links and to the server: only add at the end. cruise = the auto-gas, nitro = the burst (km/h); up: km/h of nitro per upgrade level
export const CLASSES = [
  { id: 'city', price: 0, cruise: 70, nitro: 120, up: 5, engine: 7, burst: 9, lat: 30, yaw: 110, brake: 12 },
  { id: 'sport', price: 500, cruise: 95, nitro: 180, up: 5, engine: 9.5, burst: 14, lat: 40, yaw: 130, brake: 17 },
  { id: 'turbo', price: 1500, cruise: 120, nitro: 235, up: 5, engine: 12, burst: 20, lat: 52, yaw: 150, brake: 23 },
];
export const cleanClass = (c) => { const i = Math.round(Number(c)); return i > 0 && i < CLASSES.length ? i : 0; };
// the physics profile of an upgraded tuk-tuk of a class. T: ARCADE (physics.js); the first class without upgrades = the same numbers
export function tuned(T, ups, cls = 0) {
  const { motor: m, nitro: n, tyres: g } = cleanUps(ups), c = cleanClass(cls), C = CLASSES[c];
  if (!m && !n && !g && !c) return T;
  return { ...T,
    maxForward: (C.cruise + m * 3) / 3.6, autoGasKmh: C.cruise + m * 3, engineAccel: C.engine * (1 + 0.1 * m),
    nitroMaxKmh: C.nitro + n * C.up, nitroAccel: C.burst, nitroDrain: T.nitroDrain * (1 - 0.1 * n), nitroPassive: T.nitroPassive * (1 + 0.2 * n),
    latAccelMax: C.lat * (1 + 0.06 * g), driftFriction: C.lat, maxYawRate: C.yaw * Math.PI / 180, brakeDecel: C.brake * (1 + 0.08 * g), gripRecover: T.gripRecover * (1 + 0.15 * g) };
}

export const NAME_MAX = 12;
export const cleanName = (s) => Array.from(String(s || '').replace(/[\p{C}<>]/gu, '').trim()).slice(0, NAME_MAX).join('');

// the player's garage, kept on this device
export const garage = {
  style: cleanStyle(loadSetting('garage.style', DEFAULT_STYLE)),
  ups: cleanUps(loadSetting('garage.ups', null)),
  wallet: Math.max(0, Math.round(Number(loadSetting('garage.wallet', 300))) || 0),   // € to spend: a small gift to begin with
  name: cleanName(loadSetting('garage.name', '')),
  owned: cleanClass(loadSetting('garage.owned', 0)),   // the best class bought (they are bought in order)
  cars: Math.round(Number(loadSetting('garage.cars', 0))) || 0,   // the bought vehicles, a bit each
  hasCar(i) { return !CAR_PRICE[i] || !!(this.cars >> i & 1); },
  // he came by the link of a vehicle: it is his at once, unless it has to be bought
  takeHash(hash) { const i = carOfHash(hash); if (i < 0 || !this.hasCar(i)) return false; this.style = { ...this.style, car: i }; this.save(); return true; },
  buyCar(i) { if (this.hasCar(i) || CAR_PRICE[i] > this.wallet) return false; this.wallet -= CAR_PRICE[i]; this.cars |= 1 << i; this.style = { ...this.style, car: i }; this.save(); return true; },
  cls: Math.min(cleanClass(loadSetting('garage.cls', 0)), cleanClass(loadSetting('garage.owned', 0))),   // the one driven now
  save() { saveSetting('garage.style', this.style); saveSetting('garage.ups', this.ups); saveSetting('garage.wallet', this.wallet); saveSetting('garage.name', this.name); saveSetting('garage.owned', this.owned); saveSetting('garage.cls', this.cls); saveSetting('garage.cars', this.cars); },
  buyClass() { const C = CLASSES[this.owned + 1]; if (!C || C.price > this.wallet) return false; this.wallet -= C.price; this.cls = ++this.owned; this.save(); return true; },
  earn(v) { this.wallet += Math.max(0, Math.round(v) || 0); this.save(); },
  price(k) { return this.ups[k] < UP_MAX ? UP_PRICE[this.ups[k]] : null; },
  buy(k) { const p = this.price(k); if (p == null || p > this.wallet) return false; this.wallet -= p; this.ups[k]++; this.save(); return true; },
};
