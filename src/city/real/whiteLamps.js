// The white globe lamps of the promenade by Puerta del Mar, across the road from Casa Carbonell (the photo of the landing): tall ones with
// one cream globe, lower ones with two. Two instanced meshes, a few thousand triangles; the globes shine when the lamps of the town do.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pairs } from '../geo.js';

const ball = (r, x, y) => new THREE.SphereGeometry(r, 10, 7).translate(x, y, 0);
const tube = (a, b, h, y) => new THREE.CylinderGeometry(a, b, h, 6, 1, true).translate(0, y + h / 2, 0);
const post = (h) => [tube(0.13, 0.17, 0.7, 0), tube(0.075, 0.11, h - 0.7, 0.7)];
const tall = () => ({ pole: mergeGeometries([...post(7.2), tube(0.24, 0.09, 0.2, 7.2)]), glass: ball(0.5, 0, 7.82) });
const twin = () => ({ pole: mergeGeometries([...post(4.3), new THREE.BoxGeometry(1.1, 0.07, 0.07).translate(0, 4.15, 0), tube(0.1, 0.04, 0.1, 4.15).translate(-0.52, 0, 0), tube(0.1, 0.04, 0.1, 4.15).translate(0.52, 0, 0)]), glass: mergeGeometries([ball(0.28, -0.55, 4.5), ball(0.28, 0.55, 4.5)]) });

// rows along the avenue: [kind, metres from its middle (+ towards the port), step, first]
const ROWS = [[twin, -7.3, 11, 3], [tall, 7.3, 13, 6], [tall, 17, 19, 8]];
export const AVENUE = /Màrtirs de la Llibertat/;

export function buildWhiteLamps({ city, H, shine = 0, free = () => true }) {
  const group = new THREE.Group(); group.name = 'real white lamps';
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, emissive: 0xdcd8cc, emissiveIntensity: 0.18 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xfbe8bd, roughness: 0.25, emissive: 0xffdca0, emissiveIntensity: shine || 0.16 });
  const roads = city.roads.filter((r) => r.k === 'primary' && AVENUE.test(r.n || '')).map((r) => ({ p: pairs(r.p), hw: r.w / 2 }));
  // no lamp on a carriageway
  const onRoad = (x, z) => roads.some(({ p, hw }) => p.some(([bx, bz], i) => { if (!i) return false; const [ax, az] = p[i - 1], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * t, z - az - dz * t) < hw + 0.6; }));
  const spots = [];
  for (const [kind, off, step, first] of ROWS) {
    const at = [];
    for (const { p } of roads) {
      for (let i = 1; i < p.length; i++) {
        const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, s = ux < 0 ? -1 : 1;
        for (let d = first; d < l; d += step) {
          const x = ax + ux * d - uz * s * off, z = az + uz * d + ux * s * off;
          if (x < 405 || x > 492 || z < 160 || onRoad(x, z) || !free(x, z) || at.some(([qx, qz]) => Math.hypot(qx - x, qz - z) < step * 0.6)) continue;
          at.push([x, z, Math.atan2(-uz, ux)]);
        }
      }
    }
    const g = kind(), M = new THREE.Matrix4();
    for (const [geo, mat] of [[g.pole, white], [g.glass, glass]]) {
      const im = new THREE.InstancedMesh(geo, mat, at.length); at.forEach(([x, z, a], i) => im.setMatrixAt(i, M.makeRotationY(a).setPosition(x, H(x, z), z))); im.castShadow = mat === white; im.computeBoundingSphere(); group.add(im);
    }
    spots.push(...at.map(([x, z]) => [x, z]));
  }
  return { group, spots };
}
