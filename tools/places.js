// Draws every place, shell and icon to a picture for a quick look:  node tools/places.js out.png
import { writeFileSync } from 'node:fs';
import { Buf } from '../js/pix.js';
import { place, PLACE_IDS, SHELL_LOOK, paintShell, icon, ICON_NAMES } from '../js/places.js';
import { png } from './sheet.js';
const b = new Buf(516, 720); b.clear('#e8e0f0');
PLACE_IDS.forEach((id, i) => b.copy(place(id, 168, 200), 2 + i % 3 * 172, 2 + (i / 3 | 0) * 204));
Object.keys(SHELL_LOOK).forEach((id, i) => { const x = 2 + i % 7 * 73, y = 412 + (i / 7 | 0) * 62; paintShell(b, id, x, y, 70, 58); b.text(id, x + 35, y + 25, '#ffffff', { align: 'c', line: '#1d1430' }); });
ICON_NAMES.forEach((id, i) => { const x = 18 + i % 16 * 32, y = 554 + (i / 16 | 0) * 40; b.panel(x - 15, y - 15, 30, 30, '#6a7ac8'); icon(b, id, x, y); b.text(id.slice(0, 5), x, y + 16, '#1d1430', { align: 'c' }); });
writeFileSync(process.argv[2] || 'places.png', png(b, 2));
