import * as THREE from 'three';
import { paintNight } from './night.js';
import { buildBelen } from './belen.js';
export function buildXmas({ city, H, low, lamps, shops }) {
  const group = new THREE.Group(); group.name = 'xmas';
  const strips = city.roads.map((r) => ({ p: r.p, w: r.w + 8, c: [120, 84, 52] })), pools = lamps.map(([x, z]) => ({ x, z, r: 9, c: [150, 104, 58] }));
  for (const s of shops) if (s.x !== undefined) pools.push({ x: s.x, z: s.z, r: 5, c: [90, 70, 46] });
  const belen = buildBelen({ H, low }); group.add(...belen.meshes); pools.push(...belen.light);
  paintNight({ strips, pools, H });
  return { group, footprints: [belen.footprint], stats: { belen: belen.tris }, update() {}, tick() {} };
}
