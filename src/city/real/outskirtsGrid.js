// The lattice of the ground beyond the edge (data/outskirts-dem.bin): lines every 30 m out to 1260 m from the terrain grid, lines through the grid itself so
// that its edges are lines of the lattice, and one last line far out in the haze. Shared by tools/build-outskirts-dem.mjs and src/city/real/outskirts.js.
const STEP = 30, OUT = 42, FAR = 1800;
export function lattice(t) {
  const line = (a, b) => { const n = Math.round((b - a) / STEP), r = [a - OUT * STEP - FAR]; for (let i = OUT; i > 0; i--) r.push(a - i * STEP); for (let i = 0; i <= n; i++) r.push(a + (b - a) * i / n); for (let i = 1; i <= OUT; i++) r.push(b + i * STEP); r.push(b + OUT * STEP + FAR); return { v: r, lo: OUT + 1, hi: OUT + 1 + n }; };   // lo, hi: the lines on the edges of the grid
  return { X: line(t.x0, t.x0 + (t.cols - 1) * t.dx), Z: line(t.z0, t.z0 + (t.rows - 1) * t.dz) };
}
