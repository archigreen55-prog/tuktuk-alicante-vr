// The garage's data (no three.js: the ghost codec and the tools read it too): the looks of a tuk-tuk, the three upgrades, their prices, the wallet.
// A style is an object { body, roof, livery, neon, topper, rims } of indexes into STYLE. The indexes travel in the challenge links
// (src/game/ghost.js), so the lists only GROW at the end: never reorder or remove a row.
import { loadSetting, saveSetting } from '../settings.js';

export const STYLE = {
  body: [['yellow', 0xf2c230], ['red', 0xd62828], ['turquoise', 0x17a2a2], ['pink', 0xf0569a], ['blue', 0x1f5fd0], ['orange', 0xf3722c], ['white', 0xf4f1ea], ['black', 0x20242b], ['lime', 0x8ac926], ['violet', 0x7b3fe4], ['gold', 0xe3b22e]],
  roof: [['green', 0x1f6b45], ['white', 0xf4f1ea], ['black', 0x20242b], ['red', 0xc1121f], ['blue', 0x1d4ed8], ['yellow', 0xffc93c], ['pink', 0xff7ab8]],
  livery: [['none'], ['stripes'], ['checker'], ['flames'], ['ua'], ['bluewhite']],
  neon: [['none'], ['cyan', 0x1ee8ff], ['magenta', 0xff2fd0], ['lime', 0x6dff3a], ['amber', 0xff8a1e]],
  topper: [['none'], ['taxi'], ['surf'], ['speakers'], ['garland'], ['santa']],
  rims: [['black', 0x161616], ['chrome', 0xd8dde2], ['gold', 0xe0a92e], ['red', 0xd62828], ['white', 0xf4f1ea]],
};
// the golden body is the prize of the championship: a gold medal on every track
export const LOCKED = { body: { gold: 'garage.gold' } };
export const unlocked = (k, id) => !(LOCKED[k] && LOCKED[k][id]) || loadSetting(LOCKED[k][id], false) === true;
export const STYLE_KEYS = Object.keys(STYLE);
export const DEFAULT_STYLE = { body: 0, roof: 0, livery: 0, neon: 0, topper: 0, rims: 0 };
export const cleanStyle = (s) => Object.fromEntries(STYLE_KEYS.map((k) => { const i = Math.round(Number(s && s[k])); return [k, i >= 0 && i < STYLE[k].length ? i : 0]; }));

// upgrades: level 0..3 each, bought with the tips earned in Crazy Tuk and the races
export const UPGRADES = ['motor', 'nitro', 'tyres'];
export const UP_MAX = 3;
export const UP_PRICE = [200, 450, 900];   // € for level 1, 2, 3
export const cleanUps = (u) => Object.fromEntries(UPGRADES.map((k) => [k, Math.max(0, Math.min(UP_MAX, Math.round(Number(u && u[k])) || 0))]));
// the physics profile of an upgraded tuk-tuk. T: ARCADE (physics.js); level 0 everywhere = the same numbers
export function tuned(T, ups) {
  const { motor: m, nitro: n, tyres: g } = cleanUps(ups);
  if (!m && !n && !g) return T;
  return { ...T,
    maxForward: T.maxForward + m * 3 / 3.6, autoGasKmh: T.autoGasKmh + m * 3, engineAccel: T.engineAccel * (1 + 0.1 * m),
    nitroMaxKmh: T.nitroMaxKmh + n * 4, nitroDrain: T.nitroDrain * (1 - 0.1 * n), nitroPassive: T.nitroPassive * (1 + 0.2 * n),
    latAccelMax: T.latAccelMax * (1 + 0.06 * g), brakeDecel: T.brakeDecel * (1 + 0.08 * g), gripRecover: T.gripRecover * (1 + 0.15 * g) };
}

export const NAME_MAX = 12;
export const cleanName = (s) => Array.from(String(s || '').replace(/[\p{C}<>]/gu, '').trim()).slice(0, NAME_MAX).join('');

// the player's garage, kept on this device
export const garage = {
  style: cleanStyle(loadSetting('garage.style', DEFAULT_STYLE)),
  ups: cleanUps(loadSetting('garage.ups', null)),
  wallet: Math.max(0, Math.round(Number(loadSetting('garage.wallet', 300))) || 0),   // € to spend: a small gift to begin with
  name: cleanName(loadSetting('garage.name', '')),
  save() { saveSetting('garage.style', this.style); saveSetting('garage.ups', this.ups); saveSetting('garage.wallet', this.wallet); saveSetting('garage.name', this.name); },
  earn(v) { this.wallet += Math.max(0, Math.round(v) || 0); this.save(); },
  price(k) { return this.ups[k] < UP_MAX ? UP_PRICE[this.ups[k]] : null; },
  buy(k) { const p = this.price(k); if (p == null || p > this.wallet) return false; this.wallet -= p; this.ups[k]++; this.save(); return true; },
};
