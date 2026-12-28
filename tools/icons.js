// Draws the app icons, and the picture for the games homepage:  node tools/icons.js card.png
import { writeFileSync } from 'node:fs';
import { Buf } from '../js/pix.js';
import { place, floorAt } from '../js/places.js';
import { drawBeast } from '../js/beasts.js';
import { png } from './sheet.js';

for (const [size, z] of [[180, 3], [192, 3], [512, 8]]) {
  const n = size / z, b = new Buf(n, n); b.copy(place('meadow', n, n, floorAt(n)), 0, 0);
  const s = drawBeast('scorchit', { t: 0.4, size: n / 56, eyes: 'happy', up: 1 }); b.blit(s.buf, (n >> 1) - s.ox + 2, floorAt(n) + 6 - s.oy);
  writeFileSync('icons/icon-' + size + '.png', png(b, z));
}
if (process.argv[2]) {
  const n = 160, b = new Buf(n, n); b.copy(place('meadow', n, n, 108), 0, 0);
  for (const [id, x, y, size, gear, flip] of [['prismaria', 109, 121, 0.86, null, 1], ['infernox', 57, 121, 0.86, null, 0], ['orbeep', 82, 150, 1.2, 'wizard', 0]]) {
    const s = drawBeast(id, { t: 0.4, size, gear, team: '#8a4ae0', eyes: 'happy', up: 1 }); b.blit(s.buf, flip ? x - (s.buf.w - 1 - s.ox) : x - s.ox, y - s.oy, { flip });
  }
  writeFileSync(process.argv[2], png(b, 5));
}
