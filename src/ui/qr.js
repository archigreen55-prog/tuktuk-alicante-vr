// A small QR code for the invitation link (0.33.0): byte mode, error correction L, versions 1 to 5 (up to 106 bytes), mask 0. Returns rows of booleans or null.
const DATA = [0, 19, 34, 55, 80, 108], ECC = [0, 7, 10, 15, 20, 26];
export function qrMatrix(text) {
  const bytes = [...new TextEncoder().encode(text)], v = DATA.findIndex((d, i) => i && d - 2 >= bytes.length); if (v < 1) return null;
  // the bits: mode, length, data, padding
  const bits = []; const put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); };
  put(4, 4); put(bytes.length, 8); for (const b of bytes) put(b, 8); put(0, Math.min(4, DATA[v] * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const words = []; for (let i = 0; i < bits.length; i += 8) words.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0; words.length < DATA[v]; p ^= 1) words.push(p ? 17 : 236);
  // Reed-Solomon over GF(256), polynomial 0x11d
  const exp = [], log = []; for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } const mul = (a, b) => (a && b ? exp[(log[a] + log[b]) % 255] : 0);
  let gen = [1]; for (let i = 0; i < ECC[v]; i++) { const q = [...gen, 0]; gen.forEach((g, k) => { q[k + 1] ^= mul(g, exp[i]); }); gen = q; }
  const rest = [...words, ...Array(ECC[v]).fill(0)]; for (let i = 0; i < words.length; i++) { const f = rest[i]; if (f) gen.forEach((g, k) => { rest[i + k] ^= mul(g, f); }); }
  const all = [...words, ...rest.slice(words.length)];
  // the picture
  const n = 17 + 4 * v, m = Array.from({ length: n }, () => Array(n).fill(null)), set = (y, x, on) => { if (y >= 0 && x >= 0 && y < n && x < n) m[y][x] = !!on; };
  for (const [y, x] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const d = Math.max(Math.abs(i - 3), Math.abs(j - 3)); set(y + i, x + j, d !== 2 && d !== 4); }
  if (v > 1) { const c = 10 + 4 * v; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(c + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); }
  for (let i = 8; i < n - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
  m[n - 8][8] = true;
  const F = '111011111000100';   // L, mask 0
  for (let i = 0; i < 15; i++) {
    const on = F[i] === '1';
    if (i < 6) m[8][i] = on; else if (i < 8) m[8][i + 1] = on; else if (i === 8) m[7][8] = on; else m[14 - i][8] = on;
    if (i < 7) m[n - 1 - i][8] = on; else m[8][n - 15 + i] = on;
  }
  const stream = all.flatMap((w) => Array.from({ length: 8 }, (_, i) => w >> (7 - i) & 1)); let k = 0, up = true;
  for (let x = n - 1; x > 0; x -= 2) { if (x === 6) x--; for (let i = 0; i < n; i++) { const y = up ? n - 1 - i : i; for (const c of [x, x - 1]) if (m[y][c] === null) m[y][c] = !!((stream[k++] || 0) ^ ((y + c) % 2 === 0 ? 1 : 0)); } up = !up; }
  return m;
}
export function drawQr(canvas, text, px = 4) {
  const m = qrMatrix(text); if (!m) return false; const n = m.length + 8; canvas.width = canvas.height = n * px; const g = canvas.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, n * px, n * px); g.fillStyle = '#10161c'; m.forEach((r, y) => r.forEach((on, x) => { if (on) g.fillRect((x + 4) * px, (y + 4) * px, px, px); })); return true;
}
