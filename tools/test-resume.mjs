// The free ride kept for a reload (src/game/resume.js): node tools/test-resume.mjs
const store = {}; globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const { createResume, reloadOnLostContext } = await import('../src/game/resume.js');
let clock = 1e12, on = true, bad = 0; const pos = { x: 10, z: -20, h: 1.5, euro: 4 }, make = () => createResume({ riding: () => on, state: () => pos, now: () => clock });
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
let r = make(); ok(!r.offer, 'nothing at first'); r.tick(1); ok(!store['tuktuk.resume'], 'not before two seconds'); r.tick(1.1);
r = make(); ok(r.offer && r.offer.x === 10 && r.offer.euro === 4, 'offered after a reload'); ok(r.take().z === -20 && !r.offer, 'taken once');
clock += 31 * 60e3; ok(!make().offer, 'not after half an hour'); clock -= 31 * 60e3;
r = make(); r.forget(); ok(!make().offer, 'forgotten when the player leaves'); on = false; r = make(); r.tick(3); ok(!make().offer, 'only a free ride is kept');
store['tuktuk.resume'] = '{"x":null,"z":1,"h":0,"at":1e12}'; ok(!make().offer, 'a broken note is ignored');
let f, n = 0, kept = 0; reloadOnLostContext({ addEventListener: (k, g) => { f = g; } }, () => kept++, () => n++); const ev = { preventDefault() {} }; f(ev); f(ev); ok(n === 1 && kept === 2, 'one reload a minute');
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
