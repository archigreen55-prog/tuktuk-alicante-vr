// The hash behind every choice made per house; HASH in wide.js is the same one in GLSL. No three.js here: tools read it too.
export function ihash(a, b, c) {
  let h = (Math.imul(a + 7, 374761393) + Math.imul(b + 13, 668265263) + Math.imul(c + 1000, 2246822519 | 0)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; h = (h ^ (h >>> 16)) >>> 0;
  return (h & 0xffff) / 65535;
}
