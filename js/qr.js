// Makes the square code another phone's camera can read. One size only (version 5, 37 by 37,
// low error correction), which holds up to 106 letters. That is plenty for a beast.
const N = 37, DATA = 108, ECC = 26;
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const mul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;

function ecc(data) {
  let g = [1];
  for (let i = 0; i < ECC; i++) { const n = new Array(g.length + 1).fill(0); g.forEach((c, j) => { n[j] ^= c; n[j + 1] ^= mul(c, EXP[i]); }); g = n; }
  const r = [...data, ...new Array(ECC).fill(0)];
  for (let i = 0; i < data.length; i++) { const k = r[i]; if (k) for (let j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], k); }
  return r.slice(data.length);
}

export function qr(text) { // hands back rows of true (dark) and false
  const bytes = [...new TextEncoder().encode(text)]; if (bytes.length > DATA - 2) throw new Error('too long for one code');
  const bits = []; const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8)); put(0, Math.min(4, DATA * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let k = 0; data.length < DATA; k++) data.push(k % 2 ? 17 : 236);
  const all = [...data, ...ecc(data)], M = Array.from({ length: N }, () => new Array(N).fill(false)), F = Array.from({ length: N }, () => new Array(N).fill(false));
  const set = (r, c, v) => { if (r >= 0 && c >= 0 && r < N && c < N) { M[r][c] = !!v; F[r][c] = true; } };
  for (const [R, C] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const d = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(R + r, C + c, d !== 2 && d < 4); }
  for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(30 + r, 30 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  const info = mask => { // which pattern was used, with its own error correction
    const d = 1 << 3 | mask; let v = d << 10; for (let i = 14; i >= 10; i--) if (v >> i & 1) v ^= 0x537 << (i - 10);
    const f = (d << 10 | v) ^ 0x5412, b = i => f >> i & 1;
    for (let i = 0; i < 6; i++) set(i, 8, b(i)); set(7, 8, b(6)); set(8, 8, b(7)); set(8, 7, b(8)); for (let i = 9; i < 15; i++) set(8, 14 - i, b(i));
    for (let i = 0; i < 8; i++) set(8, N - 1 - i, b(i)); for (let i = 8; i < 15; i++) set(N - 15 + i, 8, b(i)); set(N - 8, 8, 1);
  };
  info(0);
  let k = 0; const cells = [];
  for (let c = N - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < N; i++) for (const q of [c, c - 1]) { const r = up ? N - 1 - i : i; if (!F[r][q]) { cells.push([r, q, k < all.length * 8 ? all[k >> 3] >> (7 - (k & 7)) & 1 : 0]); k++; } } }
  for (const [r, c, v] of cells) M[r][c] = !!v !== (r % 2 === 0); // rows flipped in stripes, the pattern that scanned best in testing
  info(1);
  return M;
}
