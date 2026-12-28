// Draws every beast to a picture for a quick look:  node tools/sheet.js out.png [plain|gear|boss|mood]
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { Buf } from '../js/pix.js';
import { drawBeast, TEAMS } from '../js/beasts.js';
import { SPECIES_IDS, BOSSES, CLASSES } from '../js/rules.js';

export function png(buf, z = 3) {
  const W = buf.w * z, H = buf.h * z, raw = Buffer.alloc(H * (W * 4 + 1));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) raw.writeUInt32LE(buf.d[(y / z | 0) * buf.w + (x / z | 0)], y * (W * 4 + 1) + 1 + x * 4);
  const chunk = (t, d) => { const b = Buffer.alloc(d.length + 12); b.writeUInt32BE(d.length); b.write(t, 4); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, d.length + 8)), d.length + 8); return b; };
  const h = Buffer.alloc(13); h.writeUInt32BE(W); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

if (process.argv[1].endsWith('sheet.js')) {
  const [, , out = 'sheet.png', mode = 'plain'] = process.argv, cells = [];
  if (mode === 'boss') for (const id of Object.keys(BOSSES)) for (const p of [{}, { arm: 1, mouth: 0.8, eyes: 'mad' }, { eyes: 'x' }]) cells.push([id, p]);
  else if (mode === 'mood') for (const id of ['flick', 'orbeep', 'cindertail', 'infernox', 'kinggloop']) for (const p of [{}, { eyes: 'happy', up: 1 }, { eyes: 'sad' }, { eyes: 'shut' }, { mouth: 1 }, { eyes: 'x' }, { walk: 1 }]) cells.push([id, p]);
  else SPECIES_IDS.forEach((id, i) => { if (mode === 'gear') { if (i > 2) for (const [j, gear] of CLASSES.entries()) cells.push([id, { gear, team: TEAMS[(i + j) % 6], eyes: 'mad', arm: j === 1 ? 0.6 : 0 }]); } else cells.push([id, {}]); });
  const cw = mode === 'boss' ? 120 : 92, ch = mode === 'boss' ? 112 : 86, n = mode === 'gear' ? 9 : mode === 'boss' ? 3 : 7, b = new Buf(cw * n, ch * Math.ceil(cells.length / n));
  b.clear('#8fb8d8');
  cells.forEach(([id, p], i) => { const x = i % n * cw + cw / 2, y = (i / n | 0) * ch + ch - 10; b.rect(x - cw / 2 + 2, y, cw - 4, 1, '#6a94b8'); const s = drawBeast(id, { t: 0.4, ...p }); b.blit(s.buf, x - s.ox, y - s.oy); b.text(id, x, y + 2, '#1d1430', { align: 'c' }); });
  writeFileSync(out, png(b, 2));
}
