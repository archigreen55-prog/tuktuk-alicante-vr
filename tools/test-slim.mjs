// What the page forgets once the GPU has it (src/city/real/slim.js, houseBatch.js): the corners must arrive unchanged, and what somebody still reads must stay.
import { registerHooks } from 'node:module';
import path from 'node:path'; import { pathToFileURL } from 'node:url';

const VENDOR = pathToFileURL(path.resolve('vendor/three/three.min.js')).href;
registerHooks({ resolve: (name, context, next) => (name === 'three' ? { url: VENDOR, shortCircuit: true } : next(name, context)) });
const THREE = await import('three'), { slim, pack } = await import('../src/city/real/slim.js'), { batchHouses, settle } = await import('../src/city/real/houseBatch.js'), { Kit } = await import('../src/city/real/kit.js');
let bad = 0; const ok = (name, good, note = '') => { if (!good) bad++; console.log(good ? 'ok  ' : 'BAD ', name, note); };

// a GPU that only copies what it is sent, as WebGLAttributes does
const gpu = new Map(), renderer = { extensions: { has: () => true }, target: null, getRenderTarget() { return this.target; }, setRenderTarget(t) { this.target = t; }, render(scene) {
  scene.traverse((o) => { if (!o.isMesh) return; const g = o.geometry; for (const a of [...Object.values(g.attributes), g.index]) { if (!a) continue; const d = a.isInterleavedBufferAttribute ? a.data : a; if (gpu.has(d)) continue; gpu.set(d, d.array.slice()); d.onUploadCallback(); } if (!g.boundingSphere) g.computeBoundingSphere(); });
} };
const near = (a, b, e) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= e);
const half = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return s * (e ? 2 ** (e - 15) * (1 + f / 1024) : 2 ** -14 * (f / 1024)); };

// ---- a part of the city made by a kit, sent while the rest is being built
const mats = Object.fromEntries(['vertex', 'plaster', 'paving'].map((k) => [k, new THREE.MeshLambertMaterial({ vertexColors: true })]));
const kit = (n, dx = 0, key = 'plaster') => { const k = new Kit(false), c = new THREE.Color(1.7, 0.4, 0.05); for (let i = 0; i < n; i++) k.quad(key, [[dx + i, 0, 0], [dx + i + 1, 0, 0], [dx + i + 1, 3, 0], [dx + i, 3, 0]], Array(4).fill([0, 0.6, 0.8]), [0, 0, 1, 0, 1, 1, 0, 1], c); return k; };
const scene = new THREE.Scene(), k0 = kit(120), walls = k0.build(mats, 'real wall'), deck = kit(120, 0, 'paving').build(mats, 'real deck'), ground = kit(120).build(mats, 'ground 1,1'); scene.add(walls, deck, ground);
ok('a kit keeps no lists after build()', k0.bufs.size === 0);
const row = new THREE.InstancedMesh(new THREE.BoxGeometry(), mats.plaster, 50), people = new THREE.InstancedMesh(new THREE.BoxGeometry(), mats.plaster, 50); row.name = 'wide lamp'; people.name = 'real people'; people.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (const o of [row, people]) { o.computeBoundingSphere(); scene.add(o); }
const W = walls.children[0].geometry, was = { p: W.attributes.position.array.slice(), n: W.attributes.normal.array.slice(), c: W.attributes.color.array.slice(), uv: W.attributes.uv.array.slice(), i: W.index.array.slice() };
slim(scene, { walkable: deck.children, renderer, names: /^(real |wide )/ });
const sent = (a) => gpu.get(a.isInterleavedBufferAttribute ? a.data : a), three = (q) => Array.from(q).filter((_, i) => i % 4 < 3);
ok('corners, uv and order arrive as they were', near(sent(W.attributes.position), was.p, 0) && near(sent(W.attributes.uv), was.uv, 0) && near(sent(W.index), was.i, 0));
ok('normals within 1/127, colours above 1 within a thousandth', near(three(sent(W.attributes.normal)).map((v) => v / 127), Array.from(was.n), 1 / 127) && near(three(sent(W.attributes.color)).map(half), Array.from(was.c), 2e-3));
ok('the shader still reads three numbers', W.attributes.normal.itemSize === 3 && W.attributes.color.itemSize === 3 && W.attributes.color.data.isFloat16BufferAttribute === true);
ok('nothing of it stays in the page', [W.attributes.position, W.attributes.uv, W.index].every((a) => a.array.length === 0) && [W.attributes.normal, W.attributes.color].every((a) => a.data.array.length === 0) && W.attributes.position.count === 480);
ok('its bounds are known', W.boundingSphere.radius > 60 && W.boundingBox.max.x === 120 && W.drawRange.count === Infinity);
const D = deck.children[0].geometry; ok('a floor keeps its corners for the walker', D.attributes.position.array.length === 1440 && D.index.array.length === 720 && D.attributes.uv.array.length === 0);
ok('rows that stand are forgotten, rows that move are not', row.instanceMatrix.array.length === 0 && people.instanceMatrix.array.length === 800);
ok('what is still being changed (the ground) waits', ground.children[0].geometry.attributes.position.array.length === 1440);
slim(scene, { walkable: deck.children, renderer }); ok('the last call takes the rest, and the same city twice does no harm', ground.children[0].geometry.attributes.position.array.length === 0 && D.attributes.position.array.length === 1440 && sent(W.attributes.position).length === 1440);

// ---- houses: near and far copies in one batch for each material
const parts = [0, 200, 400].map((x) => ({ near: pack(kit(90, x).build(mats, 'real house a')), far: pack(kit(30, x).build(mats, 'real house far a', true)) })), plaster = [0, 200, 400].map((x) => kit(90, x).build(mats, 'x').children[0].geometry.attributes.position.array);
const group = new THREE.Group(); for (const p of parts) group.add(p.near, p.far); const batches = batchHouses(parts, 'real houses batch', renderer, 100);
ok('no batch of fewer than four pieces', batches.length === 0 && parts.every((p) => p.near.children[0].geometry.attributes.position.array.length));
parts.push(...[600, 800].map((x) => ({ near: pack(kit(90, x).build(mats, 'real house b')), far: pack(kit(30, x).build(mats, 'real house far b', true)) }))); const all = batchHouses(parts, 'real houses batch', renderer, 100), B = all.find((b) => /plaster/.test(b.name)), F = all.find((b) => /vertex/.test(b.name));
ok('one batch for each material', all.length === 2 && B && F, all.map((b) => b.name).join(', '));
ok('the houses arrive one after another', near(sent(B.geometry.attributes.position).slice(0, 1080), plaster[0], 0) && near(sent(B.geometry.attributes.position).slice(1080, 2160), plaster[1], 0));
ok('packed as the shader reads them', B.geometry.attributes.normal.itemSize === 3 && B.geometry.attributes.normal.normalized && B.geometry.attributes.color.data.isFloat16BufferAttribute === true && near(three(sent(B.geometry.attributes.color)).slice(0, 3).map(half), [1.7, 0.4, 0.05], 2e-3));
ok('no uv where no picture is', !F.geometry.attributes.uv && !!B.geometry.attributes.uv); ok('and out of the page', B.geometry.attributes.position.array.length === 0 && B.geometry.index.array.length === 0 && B.geometry.index.count === 5 * 540);
ok('the shadow finds its piece', parts[1].near.children[0].geometry.drawRange.start === 540 && parts[1].near.children[0].geometry.attributes.position === B.geometry.attributes.position && parts[1].near.children[0].userData.shadowOnly);
settle(all); ok('a material of its own at the end', B.material !== mats.plaster && B.material.vertexColors); console.log(bad ? `${bad} BAD` : 'ALL OK'); process.exit(bad ? 1 : 0);
