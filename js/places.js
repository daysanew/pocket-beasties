// The places: home rooms, battle areas and training grounds, plus the toy's shell and all the icons.
import { Buf, ramp, mix, dith, col } from './pix.js';

const { sin, cos, PI, abs } = Math;
const rnd = s => { let x = s * 7919 + 13; return () => (x = (x * 1103515245 + 12345) & 0x7fffffff, (x >> 8) % 10000 / 10000); };

function tree(b, x, y, h, c, trunk) { b.rect(x - h * 0.08, y - h * 0.45, h * 0.16, h * 0.45, trunk); const p = ramp(c); for (const [u, v, k] of [[-0.2, -0.55, 0.24], [0.2, -0.55, 0.24], [0, -0.78, 0.28]]) { b.ell(x + u * h, y + v * h, k * h, k * h * 0.85, p.lo); b.ell(x + u * h - h * 0.03, y + v * h - h * 0.04, k * h * 0.82, k * h * 0.66, p.mid); b.ell(x + u * h - h * 0.08, y + v * h - h * 0.1, k * h * 0.4, k * h * 0.26, p.hi); } }
function cloud(b, x, y, k, c = '#ffffff') { b.ell(x, y, k, k * 0.42, c); b.ell(x - k * 0.45, y + k * 0.12, k * 0.5, k * 0.28, c); b.ell(x + k * 0.5, y + k * 0.1, k * 0.55, k * 0.3, c); b.rect(x - k * 0.9, y + k * 0.18, k * 1.9, k * 0.2, c); }
function hill(b, w, y, amp, len, off, c, bottom) { for (let x = 0; x < w; x++) { const t = Math.round(y - (sin((x + off) / len) + sin((x + off) / len * 2.3) * 0.35) * amp); b.rect(x, t, 1, bottom - t, c); } }
function stars(b, w, h, n, seed) { const r = rnd(seed); for (let i = 0; i < n; i++) { const x = r() * w | 0, y = r() * h | 0, k = r(); b.px(x, y, k > 0.6 ? '#ffffff' : '#9aa6e0'); if (k > 0.93) { b.px(x - 1, y, '#9aa6e0'); b.px(x + 1, y, '#9aa6e0'); b.px(x, y - 1, '#9aa6e0'); b.px(x, y + 1, '#9aa6e0'); } } }
function ground(b, w, h, g, c, dot, seed) { const p = ramp(c); b.rect(0, g, w, h - g, p.mid); for (let y = g; y < h; y++) for (let x = 0; x < w; x++) if ((y - g) / (h - g) * 0.8 - 0.1 > dith(x, y)) b.px(x, y, p.lo); b.rect(0, g, w, 2, p.hi); const r = rnd(seed); for (let i = 0; i < w * (h - g) / 130; i++) { const x = r() * w | 0, y = g + 5 + r() * (h - g - 6) | 0; b.rect(x, y, 1 + (r() * 3 | 0), 1, dot); } }

const PLACES = {
  meadow(b, w, h, g) {
    b.grad(0, 0, w, g, ['#4fa8f0', '#8fd4ff', '#dff6ff']); cloud(b, w * 0.24, g * 0.3, 17); cloud(b, w * 0.8, g * 0.2, 13); b.ell(w * 0.86, g * 0.5, 9, 9, '#fff2a0');
    hill(b, w, g - 18, 9, 30, 0, '#8fd08a', g); hill(b, w, g - 6, 6, 21, 40, '#63bd62', g); tree(b, w * 0.1, g + 1, 46, '#4fae4a', '#7a5234'); tree(b, w * 0.93, g + 1, 36, '#5cbc50', '#7a5234');
    ground(b, w, h, g, '#6fcf57', '#4fae4a', 3); const r = rnd(9); for (let i = 0; i < 16; i++) { const x = r() * w | 0, y = g + 8 + r() * (h - g - 12) | 0, c = ['#ff7a9a', '#ffe14a', '#ffffff'][i % 3]; b.px(x - 1, y, c); b.px(x + 1, y, c); b.px(x, y - 1, c); b.px(x, y + 1, c); b.px(x, y, '#ff9a2a'); }
  },
  castle(b, w, h, g) {
    b.grad(0, 0, w, g, ['#5a4a9a', '#c06aa8', '#ffb87a']); b.ell(w * 0.75, g * 0.42, 13, 13, '#ffe9a8'); hill(b, w, g - 14, 7, 26, 12, '#7a5a9a', g);
    const tower = (x, W, H, c) => { const p = ramp(c); b.rect(x, g - H, W, H, p.mid); b.rect(x + W * 0.7, g - H, W * 0.3, H, p.lo); b.rect(x - 2, g - H - 4, W + 4, 6, p.mid); for (let i = 0; i < W + 4; i += 6) b.rect(x - 2 + i, g - H - 8, 3, 4, p.mid); b.rect(x + W / 2 - 2, g - H + 12, 4, 8, '#ffd86a'); b.rect(x + W / 2 - 1, g - H + 11, 2, 1, '#ffd86a'); };
    tower(w * 0.04, 26, 74, '#8a84a8'); tower(w * 0.3, 40, 52, '#9c96ba'); tower(w * 0.62, 22, 88, '#8a84a8'); const x = w * 0.62 + 11, y = g - 96; b.poly([[x - 14, y], [x, y - 24], [x + 14, y]], '#c23c50'); b.rect(x, y - 32, 1, 9, '#40324e'); b.poly([[x + 1, y - 32], [x + 10, y - 29], [x + 1, y - 26]], '#ffd24a');
    const gx = w * 0.3 + 20; b.ell(gx, g - 14, 9, 10, '#3a2c44'); b.rect(gx - 9, g - 14, 18, 14, '#3a2c44'); for (let i = -6; i <= 6; i += 4) b.rect(gx + i, g - 23, 1, 23, '#6a5a78');
    ground(b, w, h, g, '#a89a90', '#8a7c78', 5); for (let j = g + 9; j < h; j += 11) { b.rect(0, j, w, 1, '#8a7c78'); for (let i = (j % 2) * 9; i < w; i += 20) b.rect(i, j - 10, 1, 10, '#8a7c78'); }
  },
  forest(b, w, h, g) {
    b.grad(0, 0, w, g, ['#123a4a', '#1f6a62', '#6ac08a']); const r = rnd(4);
    for (let i = 0; i < 9; i++) { const x = (i + r() * 0.6) * w / 8 - 8; b.rect(x, 0, 6, g, '#1a5a56'); } for (let i = 0; i < 5; i++) { const x = (i + r() * 0.5) * w / 4 - 10, p = ramp('#3f3450'); b.poly([[x, 0], [x + 14, 0], [x + 13, g - 8], [x + 20, g + 2], [x - 7, g + 2], [x + 1, g - 8]], p.mid); b.rect(x + 9, 0, 4, g - 6, p.lo); b.ell(x + 6, g * 0.6, 2.6, 4, '#ffd86a'); }
    for (let i = 0; i < 12; i++) b.ell(i * w / 11, 2, 15 + r() * 8, 11 + r() * 8, i % 2 ? '#1f6a4a' : '#2a7f54');
    for (const [u, k, c] of [[0.18, 15, '#ff6ab0'], [0.84, 20, '#5ad8ff'], [0.55, 9, '#c88aff']]) { const x = w * u, p = ramp(c); b.rect(x - k * 0.16, g - k * 1.2, k * 0.34, k * 1.3, '#f0e4d0'); b.ell(x, g - k * 1.35, k, k * 0.55, p.lo); b.ell(x, g - k * 1.45, k * 0.92, k * 0.42, p.mid); b.ell(x - k * 0.4, g - k * 1.5, k * 0.18, k * 0.14, '#ffffff'); b.ell(x + k * 0.35, g - k * 1.4, k * 0.2, k * 0.14, '#ffffff'); }
    ground(b, w, h, g, '#3f9a62', '#2a7f54', 6); for (let i = 0; i < 22; i++) b.px(r() * w, r() * g, '#f4ffa0');
  },
  caves(b, w, h, g) {
    b.grad(0, 0, w, g, ['#1a1440', '#2e2468', '#4a3a9a']); const r = rnd(8); for (let i = 0; i < 11; i++) { const x = i * w / 10 + r() * 8, L = 14 + r() * 34; b.poly([[x - 9, 0], [x + 9, 0], [x, L]], i % 2 ? '#241a52' : '#2c2162'); }
    const g1 = (x, y, L, W, lean, c) => { const p = ramp(c); b.poly([[x - W, y], [x - W + lean * 0.7, y - L * 0.75], [x + lean, y - L], [x + W + lean * 0.7, y - L * 0.75], [x + W, y]], p.mid); b.poly([[x, y], [x + lean * 0.8, y - L * 0.8], [x + lean, y - L], [x + W + lean * 0.7, y - L * 0.75], [x + W, y]], p.lo); b.line(x - W * 0.4, y, x - W * 0.4 + lean * 0.7, y - L * 0.72, p.hi); };
    g1(w * 0.12, g, 50, 7, -8, '#39c0d8'); g1(w * 0.2, g, 34, 6, 7, '#5a8cff'); g1(w * 0.05, g, 28, 5, -5, '#b06aff'); g1(w * 0.88, g, 60, 8, 8, '#b06aff'); g1(w * 0.79, g, 36, 6, -8, '#ff6ac8'); g1(w * 0.96, g, 30, 5, 6, '#39c0d8'); g1(w * 0.5, g, 18, 4, 3, '#5a8cff');
    ground(b, w, h, g, '#5a4a8a', '#7a6ab8', 7); for (let i = 0; i < 20; i++) b.px(r() * w, r() * g, '#bff4ff');
  },
  starship(b, w, h, g) {
    b.grad(0, 0, w, g, ['#39445e', '#54627f', '#6d7d9c']); const x = w * 0.5, W = Math.min(60, w * 0.36); b.round(x - W - 4, 14, W * 2 + 8, g * 0.5 + 8, 12, '#2a3348'); b.round(x - W, 18, W * 2, g * 0.5, 10, '#0c1030');
    const s = new Buf(Math.round(W * 2) - 8, Math.round(g * 0.5) - 6); stars(s, s.w, s.h, 40, 3); s.ell(s.w * 0.72, s.h * 0.55, 13, 13, '#d8703a'); s.ell(s.w * 0.72 - 3, s.h * 0.55 - 3, 9, 9, '#ff9a5a'); b.blit(s, x - W + 4, 21);
    for (const u of [0.02, 0.86]) { const X = w * u; b.panel(X, 24, w * 0.12, g * 0.42, '#7a8aa8', 3, '#2a3348'); for (let i = 0; i < 5; i++) b.rect(X + 4, 30 + i * 8, w * 0.12 - 8, 3, ['#8dff5a', '#ffd24a', '#5ad8ff', '#ff6a5a'][(i + (u > 0.5 ? 2 : 0)) % 4]); }
    b.rect(0, g - 26, w, 3, '#2a3348'); b.rect(0, g - 23, w, 23, '#48556f'); for (let i = 0; i < w; i += 24) { b.rect(i, g - 23, 1, 23, '#2a3348'); b.rect(i + 4, g - 18, 2, 2, '#8a9ab8'); b.rect(i + 18, g - 18, 2, 2, '#8a9ab8'); } b.line(w * 0.7, 0, w * 0.76, 30, '#2a3348', 3); b.line(w * 0.76, 30, w * 0.73, 44, '#2a3348', 2); b.px(w * 0.73, 46, '#ffe14a'); b.px(w * 0.73 + 2, 48, '#ffffff');
    ground(b, w, h, g, '#8494b0', '#6d7d9c', 11); for (let i = -h; i < w + h; i += 26) b.line(i, h, i + (w / 2 - i) * 0.35, g + 2, '#6d7d9c'); for (let i = 0; i < w; i += 12) b.rect(i, g + 1, 6, 2, '#ffd24a');
  },
  moon(b, w, h, g) {
    b.rect(0, 0, w, g, '#0c0f2c'); b.grad(0, g * 0.5, w, g * 0.5, ['#0c0f2c', '#2a2460']); stars(b, w, g, 90, 5); const x = w * 0.26, y = g * 0.36; b.ell(x, y, 19, 19, '#2f7fd8'); b.ell(x - 5, y - 6, 8, 6, '#58c46a'); b.ell(x + 7, y + 5, 7, 5, '#58c46a'); b.ell(x - 9, y + 8, 5, 3, '#ffffff'); b.ell(x + 6, y - 11, 6, 2, '#ffffff');
    hill(b, w, g - 8, 6, 19, 5, '#6a6a94', g); const X = w * 0.74; b.ell(X, g, 24, 21, '#b8c4dc'); b.ell(X - 4, g - 2, 18, 17, '#d8e2f2'); b.rect(X - 26, g, 52, 4, '#6a6a94'); for (const i of [-12, 0, 12]) b.ell(X + i, g - 8, 3, 3, '#ffd86a'); b.rect(X + 28, g - 34, 2, 34, '#b8c4dc'); b.ell(X + 26, g - 35, 7, 5, '#e8eef8'); b.ell(X + 28, g - 36, 3, 3, '#ff8a4a');
    b.poly([[w * 0.46, g], [w * 0.46 + 3, g - 22], [w * 0.46 + 8, g - 32], [w * 0.46 + 13, g - 22], [w * 0.46 + 16, g]], '#f0f4fc'); b.ell(w * 0.46 + 8, g - 19, 3, 3, '#5ab8ff'); b.poly([[w * 0.46 - 4, g], [w * 0.46 + 2, g - 10], [w * 0.46 + 2, g]], '#e8433c'); b.poly([[w * 0.46 + 20, g], [w * 0.46 + 14, g - 10], [w * 0.46 + 14, g]], '#e8433c');
    ground(b, w, h, g, '#a8a8c4', '#8a8aac', 12); const r = rnd(3); for (let i = 0; i < 8; i++) { const X = r() * w, Y = g + 8 + r() * (h - g - 12), k = 4 + r() * 8; b.ell(X, Y, k, k * 0.35, '#7a7a9e'); b.ell(X, Y + 1, k * 0.8, k * 0.25, '#9494b4'); }
  },
};
export const PLACE_IDS = Object.keys(PLACES);

const cache = new Map();
export const floorAt = h => Math.round(h * 0.74); // where the ground starts
export function place(id, w, h, g = floorAt(h)) {
  const k = [id, w, h, g].join();
  let b = cache.get(k);
  if (!b) { if (cache.size > 14) cache.clear(); b = new Buf(w, h); PLACES[id](b, w, h, g); cache.set(k, b); }
  return b;
}

// ---------- the toy's shell ----------
export const SHELL_LOOK = {
  cherry: ['#e8433c'], sky: ['#3fa8f0'], lime: ['#7ed23f'], grape: ['#8a4ae0'], bubblegum: ['#ff7ab8', 'dots', '#ffb8da'], tiger: ['#ff9a2a', 'stripes', '#3a2430'], ocean: ['#1f7fc8', 'waves', '#5ac8f0'],
  camo: ['#6a8a4a', 'blobs', '#4a6438', '#8fae62'], knight: ['#9aa6be', 'plates', '#7a87a2'], mushroom: ['#d8433a', 'dots', '#fff4e8'], crystal: ['#5a48c8', 'gems', '#8f7bff', '#5ad8ff'], robot: ['#48556f', 'circuit', '#5aff9a'], galaxy: ['#1c1548', 'stars', '#ffffff', '#6a3ab8'], gold: ['#ffc52e', 'shine', '#fff3b0'],
};
export function paintShell(b, id, x0 = 0, y0 = 0, w = b.w, h = b.h) {
  const [c, kind, c2, c3] = SHELL_LOOK[id] || SHELL_LOOK.cherry, r = rnd(17); b.rect(x0, y0, w, h, c);
  const n = w * h / 700;
  if (kind === 'dots') for (let y = 0, k = 0; y < h + 12; y += 14, k++) for (let x = k % 2 * 11; x < w + 8; x += 22) b.ell(x0 + x, y0 + y, 4, 4, c2);
  if (kind === 'stripes') for (let i = 0; i < h / 12; i++) { const y = y0 + i * 17 + 3; b.poly([[x0, y], [x0 + w * 0.2, y + 5], [x0, y + 7]], c2); b.poly([[x0 + w, y + 6], [x0 + w * 0.8, y + 12], [x0 + w, y + 14]], c2); b.poly([[x0 + w * 0.36 + (i % 3) * 20, y + 4], [x0 + w * 0.5, y + 8], [x0 + w * 0.6, y + 5], [x0 + w * 0.5, y + 11]], c2); }
  if (kind === 'waves') for (let y = 6; y < h; y += 13) for (let x = 0; x < w; x++) b.rect(x0 + x, y0 + y + Math.round(sin(x / 5 + y) * 2), 1, 2, c2);
  if (kind === 'blobs') for (let i = 0; i < n * 2; i++) b.ell(x0 + r() * w, y0 + r() * h, 5 + r() * 9, 3 + r() * 6, i % 2 ? c2 : c3);
  if (kind === 'plates') for (let y = 0; y < h; y += 22) { b.rect(x0, y0 + y, w, 1, c2); for (let x = (y / 22 % 2) * 14; x < w; x += 28) { b.rect(x0 + x, y0 + y, 1, 22, c2); b.rect(x0 + x + 4, y0 + y + 4, 2, 2, '#d8e2f0'); } }
  if (kind === 'gems') for (let i = 0; i < n * 1.4; i++) { const x = x0 + r() * w, y = y0 + r() * h, k = 3 + r() * 6; b.poly([[x, y - k * 1.4], [x + k, y], [x, y + k * 1.4], [x - k, y]], i % 3 ? c2 : c3); b.poly([[x, y - k * 1.4], [x, y + k * 1.4], [x - k, y]], i % 3 ? '#b0a0ff' : '#b0f0ff'); }
  if (kind === 'circuit') for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, L = 8 + r() * 20; b.rect(x, y, L, 1, '#6d7d9c'); b.rect(x + L, y, 1, L / 2, '#6d7d9c'); b.rect(x - 1, y - 1, 3, 3, i % 3 ? '#6d7d9c' : c2); }
  if (kind === 'stars') { for (let i = 0; i < 9; i++) { const x = x0 + r() * w, y = y0 + r() * h, k = 14 + r() * 16; for (let j = -k; j < k; j++) for (let m = -k; m < k; m++) { const d = Math.hypot(j, m) / k; if (d < 1 && (1 - d) * 0.7 > dith(j + 64, m + 64)) { const X = x + m, Y = y + j; if (X >= x0 && Y >= y0 && X < x0 + w && Y < y0 + h) b.px(X, Y, c3); } } } for (let i = 0; i < n * 5; i++) b.px(x0 + r() * w, y0 + r() * h, i % 3 ? '#9aa6e0' : c2); }
  if (kind === 'shine') for (let i = -h; i < w + h; i += 46) for (let j = 0; j < h; j++) { b.rect(Math.max(x0, x0 + i + j * 0.6), y0 + j, Math.min(10, w), 1, c2); }
}

// ---------- icons, all drawn around a middle point, about 22 pixels across ----------
const L = '#1d1430';
const out = (b, f) => { const t = tmp; t.clear(); f(t, 20, 20); for (let y = 1; y < 39; y++) for (let x = 1; x < 39; x++) { const i = y * 40 + x; if (!t.d[i] && (t.d[i - 1] || t.d[i + 1] || t.d[i - 40] || t.d[i + 40])) edge[i] = 1; else edge[i] = 0; } const s = new Buf(40, 40); const l = col(L); for (let i = 0; i < 1600; i++) s.d[i] = t.d[i] || (edge[i] ? l : 0); return s; };
const tmp = new Buf(40, 40), edge = new Uint8Array(1600);
const starPts = (x, y, k, a = 0, m = 0.45) => Array.from({ length: 10 }, (_, i) => { const t = -PI / 2 + i * PI / 5 + a, r = i % 2 ? k * m : k; return [x + cos(t) * r, y + sin(t) * r]; });
const eggIcon = (c, c2) => (b, x, y) => { b.ell(x, y + 1, 8, 10, c); b.ell(x - 2, y - 2, 4, 6, ramp(c).hi); b.ell(x + 3, y + 5, 2.5, 2.5, c2); b.ell(x - 4, y + 4, 2, 2, c2); b.ell(x + 2, y - 4, 2, 2, c2); };
const ICONS = {
  meat(b, x, y) { b.line(x - 9, y + 8, x - 4, y + 3, '#fff4e0', 3); b.ell(x - 9, y + 6, 2.4, 2.4, '#fff4e0'); b.ell(x - 7, y + 9, 2.4, 2.4, '#fff4e0'); b.ell(x + 2, y - 2, 8.5, 7.5, '#a8502a'); b.ell(x + 1, y - 3, 7, 5.6, '#d8743a'); b.ell(x - 1, y - 5, 3, 2, '#ffb87a'); },
  fruit(b, x, y) { b.ell(x - 3, y + 2, 6, 7, '#e8333c'); b.ell(x + 3, y + 2, 6, 7, '#c8202e'); b.ell(x - 1, y + 3, 5.5, 6, '#e8333c'); b.ell(x - 5, y - 1, 2, 2.4, '#ff9a9a'); b.line(x, y - 4, x + 2, y - 9, '#6b4a2a', 2); b.ell(x + 6, y - 8, 3.6, 2, '#5cc04a'); },
  cake(b, x, y) { b.rect(x - 9, y - 1, 18, 10, '#f6d9a0'); b.rect(x - 9, y + 3, 18, 2, '#ff7a9a'); b.rect(x - 10, y - 4, 20, 4, '#ff9ac0'); for (const i of [-9, -4, 1, 6]) b.rect(x + i, y, 2, 2 + (i & 1), '#ff9ac0'); b.rect(x - 1, y - 9, 2, 5, '#ffffff'); b.ell(x, y - 10.5, 1.6, 2, '#ffb02a'); },
  bath(b, x, y) { b.round(x - 9, y - 1, 18, 10, 3, '#ffd24a'); b.rect(x - 8, y + 5, 16, 3, '#e8a82a'); for (const [i, j] of [[-5, 3], [1, 5], [5, 2]]) b.ell(x + i, y + j, 1.3, 1.3, '#c8861a'); for (const [i, j, k] of [[-6, -4, 4], [1, -6, 5], [7, -3, 3.4]]) { b.ell(x + i, y + j, k, k, '#cdf0ff'); b.ell(x + i - k * 0.3, y + j - k * 0.3, k * 0.4, k * 0.4, '#ffffff'); } },
  ball(b, x, y) { b.ell(x, y, 9, 9, '#ffffff'); b.poly([[x - 9, y - 1], [x - 5, y - 8], [x + 1, y - 9], [x - 2, y]], '#e8433c'); b.poly([[x + 9, y + 1], [x + 5, y + 8], [x - 1, y + 9], [x + 2, y]], '#3b8fe8'); b.ell(x, y, 2.4, 2.4, '#ffd24a'); },
  bone(b, x, y) { b.line(x - 5, y + 4, x + 5, y - 4, '#fff4e0', 5); for (const [i, j] of [[-8, 4], [-5, 8], [8, -4], [5, -8]]) b.ell(x + i, y + j, 3, 3, '#fff4e0'); b.line(x - 4, y + 5, x + 6, y - 2, '#e0cfa8'); },
  saucer(b, x, y) { b.ell(x, y - 2, 5.5, 6, '#8fe8ff'); b.ell(x - 1.5, y - 4, 2, 2, '#ffffff'); b.ell(x, y + 2, 11, 4, '#b8c4dc'); b.ell(x, y + 1, 10, 2.4, '#e2eaf6'); for (const i of [-7, 0, 7]) b.ell(x + i, y + 3, 1.5, 1.3, '#ff6a5a'); },
  star(b, x, y) { b.poly(starPts(x, y + 1, 11), '#ffc52e'); b.poly(starPts(x - 0.5, y, 7), '#ffec7a'); },
  balloon(b, x, y) { b.ell(x, y - 3, 7.5, 8.5, '#ff5a9a'); b.ell(x - 2.5, y - 6, 2, 2.6, '#ffc0da'); b.poly([[x - 2, y + 8], [x, y + 5], [x + 2, y + 8]], '#d83a7a'); b.line(x, y + 8, x + 2, y + 12, '#ffffff'); },
  moon(b, x, y) { b.ell(x - 1, y, 9.5, 9.5, '#ffe27a'); const c = tmp === b; for (let j = -12; j < 12; j++) for (let i = -12; i < 12; i++) if (Math.hypot(i + 0.5 - 4, j + 0.5 + 3) < 7.6) c && (b.d[(y + j) * b.w + x + i] = 0); b.rect(x + 3, y - 6, 5, 1, '#bfe0ff'); b.line(x + 7, y - 5, x + 4, y - 2, '#bfe0ff'); b.rect(x + 3, y - 1, 5, 1, '#bfe0ff'); },
  sun(b, x, y) { for (let i = 0; i < 8; i++) b.line(x + cos(i * PI / 4) * 7, y + sin(i * PI / 4) * 7, x + cos(i * PI / 4) * 11, y + sin(i * PI / 4) * 11, '#ffb02a', 2); b.ell(x, y, 6.5, 6.5, '#ffdf4a'); b.ell(x - 2, y - 2, 2, 2, '#fff8c0'); },
  train(b, x, y) { b.line(x - 6, y + 4, x + 6, y - 4, '#b8c4dc', 3); for (const s of [-1, 1]) { b.line(x + s * 8 - 4, y - s * 5 - 5, x + s * 8 + 4, y - s * 5 + 5, '#4b5570', 5); b.line(x + s * 8 - 4, y - s * 5 - 6, x + s * 8 + 3, y - s * 5 + 3, '#7a87a8', 1); } },
  pow(b, x, y) { b.round(x - 8, y - 6, 16, 13, 4, '#ff5a3c'); for (const i of [-7, -3, 1, 5]) b.rect(x + i, y - 6, 3, 6, '#ff8a6a'); b.rect(x - 5, y + 1, 10, 3, '#d83a24'); b.rect(x - 6, y + 7, 12, 4, '#ffd24a'); },
  spd(b, x, y) { b.poly([[x + 3, y - 11], [x - 7, y + 2], [x - 1, y + 2], [x - 4, y + 11], [x + 8, y - 3], [x + 1, y - 3]], '#ffd62a'); b.line(x + 1, y - 7, x - 4, y, '#fff6b0'); },
  tuf(b, x, y) { b.poly([[x - 9, y - 8], [x, y - 10], [x + 9, y - 8], [x + 8, y + 3], [x, y + 11], [x - 8, y + 3]], '#3b8fe8'); b.poly([[x - 6, y - 5], [x, y - 7], [x, y + 7], [x - 5, y + 2]], '#8fcaff'); },
  fight(b, x, y) { for (const s of [-1, 1]) { b.line(x - s * 7, y + 7, x + s * 8, y - 9, s > 0 ? '#e2f4ff' : '#bfd4ee', 3); b.line(x - s * 8, y + 2, x - s * 2, y + 8, '#ffd24a', 2); b.line(x - s * 9, y + 10, x - s * 7, y + 7, '#7a4a2c', 3); } },
  map(b, x, y) { b.poly([[x - 11, y - 7], [x - 4, y - 9], [x + 4, y - 6], [x + 11, y - 9], [x + 11, y + 7], [x + 4, y + 9], [x - 4, y + 6], [x - 11, y + 9]], '#f4e2b0'); b.poly([[x - 4, y - 9], [x + 4, y - 6], [x + 4, y + 9], [x - 4, y + 6]], '#e0c888'); for (const [i, j] of [[-8, 4], [-5, 1], [-1, 2], [2, -1]]) b.rect(x + i, y + j, 2, 2, '#a8502a'); b.line(x + 5, y - 5, x + 9, y - 1, '#e8333c', 2); b.line(x + 9, y - 5, x + 5, y - 1, '#e8333c', 2); },
  book(b, x, y) { b.round(x - 10, y - 9, 20, 18, 2, '#7a4ae0'); b.rect(x - 8, y - 8, 7, 15, '#fff8e8'); b.rect(x + 1, y - 8, 7, 15, '#fff8e8'); b.ell(x - 4.5, y - 2, 2.6, 2.6, '#ff8a4a'); b.ell(x + 4.5, y - 2, 2.6, 2.6, '#5cc04a'); for (const i of [-7, 2]) b.rect(x + i, y + 4, 5, 1, '#c8b8a0'); },
  gear(b, x, y) { for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.39; b.line(x + cos(a) * 6, y + sin(a) * 6, x + cos(a) * 9, y + sin(a) * 9, '#c3cede', 4); } b.ell(x, y, 7.5, 7.5, '#c3cede'); b.ell(x - 1, y - 1, 5.5, 5.5, '#e2eaf6'); b.ell(x, y, 3, 3, '#59657e'); },
  back(b, x, y) { b.poly([[x - 11, y], [x, y - 10], [x, y - 4], [x + 10, y - 4], [x + 10, y + 4], [x, y + 4], [x, y + 10]], '#ffffff'); },
  next(b, x, y) { b.poly([[x + 11, y], [x, y - 10], [x, y - 4], [x - 10, y - 4], [x - 10, y + 4], [x, y + 4], [x, y + 10]], '#ffffff'); },
  yes(b, x, y) { b.line(x - 8, y, x - 3, y + 6, '#6cf05a', 4); b.line(x - 3, y + 6, x + 8, y - 7, '#6cf05a', 4); },
  no(b, x, y) { b.line(x - 7, y - 7, x + 7, y + 7, '#ff5a4a', 4); b.line(x + 7, y - 7, x - 7, y + 7, '#ff5a4a', 4); },
  heart(b, x, y) { b.ell(x - 4, y - 3, 5.4, 5.4, '#ff4a6a'); b.ell(x + 4, y - 3, 5.4, 5.4, '#ff4a6a'); b.poly([[x - 9.5, y - 1], [x + 9.5, y - 1], [x, y + 10]], '#ff4a6a'); b.ell(x - 5, y - 5, 2, 2, '#ffc0cc'); },
  medicine(b, x, y) { b.rect(x - 3, y - 11, 6, 4, '#ffffff'); b.round(x - 6, y - 7, 12, 18, 3, '#ff6a9a'); b.rect(x - 6, y - 2, 12, 9, '#ffffff'); b.rect(x - 1, y - 1, 3, 7, '#e8333c'); b.rect(x - 3, y + 1, 7, 3, '#e8333c'); },
  poop(b, x, y) { b.ell(x, y + 6, 9.5, 4, '#7a4a2c'); b.ell(x, y + 1, 7, 4, '#8f5a36'); b.ell(x + 0.5, y - 4, 4.4, 3.4, '#a56c44'); b.line(x + 1, y - 7, x + 3, y - 10, '#a56c44', 2); b.rect(x - 4, y + 1, 2, 3, '#ffffff'); b.rect(x + 2, y + 1, 2, 3, '#ffffff'); b.px(x - 3, y + 2, L); b.px(x + 3, y + 2, L); b.px(x - 3, y + 3, L); b.px(x + 3, y + 3, L); },
  lock(b, x, y) { b.ring(x, y - 4, 5, 2.6, '#c3cede'); b.round(x - 8, y - 2, 16, 12, 3, '#ffc52e'); b.ell(x, y + 3, 2, 2, L); b.rect(x - 1, y + 4, 2, 4, L); },
  sound(b, x, y) { b.rect(x - 10, y - 3, 5, 7, '#ffffff'); b.poly([[x - 6, y - 3], [x + 1, y - 9], [x + 1, y + 10], [x - 6, y + 4]], '#ffffff'); b.line(x + 5, y - 4, x + 5, y + 5, '#8fe8ff', 2); b.line(x + 9, y - 7, x + 9, y + 8, '#8fe8ff', 2); },
  mute(b, x, y) { b.rect(x - 10, y - 3, 5, 7, '#9aa6be'); b.poly([[x - 6, y - 3], [x + 1, y - 9], [x + 1, y + 10], [x - 6, y + 4]], '#9aa6be'); b.line(x + 4, y - 4, x + 11, y + 4, '#ff5a4a', 2); b.line(x + 11, y - 4, x + 4, y + 4, '#ff5a4a', 2); },
  voice(b, x, y) { b.round(x - 11, y - 9, 22, 15, 5, '#ffffff'); b.poly([[x - 5, y + 5], [x - 7, y + 11], [x + 1, y + 5]], '#ffffff'); for (const i of [-6, 0, 6]) b.ell(x + i, y - 1, 1.6, 1.6, '#3b8fe8'); },
  quiet(b, x, y) { b.round(x - 11, y - 9, 22, 15, 5, '#9aa6be'); b.poly([[x - 5, y + 5], [x - 7, y + 11], [x + 1, y + 5]], '#9aa6be'); b.line(x - 5, y - 6, x + 5, y + 3, '#ff5a4a', 2); b.line(x + 5, y - 6, x - 5, y + 3, '#ff5a4a', 2); },
  games(b, x, y) { for (const [i, j, c] of [[-10, -10, '#ff5a4a'], [1, -10, '#ffd24a'], [-10, 1, '#5cc04a'], [1, 1, '#3b8fe8']]) b.round(x + i, y + j, 9, 9, 2, c); },
  who(b, x, y) { for (const [i, c] of [[-5, '#ff8a4a'], [5, '#5ab8ff']]) { b.ell(x + i, y - 4, 4, 4.4, c); b.ell(x + i, y + 7, 6, 6, c); } b.rect(x - 12, y + 10, 24, 6, 0); },
  shell(b, x, y) { b.round(x - 8, y - 11, 16, 22, 6, '#e8433c'); b.rect(x - 5, y - 7, 10, 9, '#bff0c8'); b.ell(x, y - 2, 2.4, 2.4, L); for (const i of [-4, 0, 4]) b.ell(x + i, y + 6, 1.4, 1.4, '#ffe14a'); },
  room(b, x, y) { b.poly([[x - 11, y], [x, y - 11], [x + 11, y]], '#e8433c'); b.rect(x - 8, y, 16, 10, '#ffe8c0'); b.rect(x - 2, y + 3, 5, 7, '#7a4a2c'); b.rect(x + 4, y + 2, 3, 3, '#5ab8ff'); b.rect(x - 7, y + 2, 3, 3, '#5ab8ff'); },
  qr(b, x, y) { b.rect(x - 10, y - 10, 20, 20, '#ffffff'); for (const [i, j] of [[-9, -9], [3, -9], [-9, 3]]) { b.rect(x + i, y + j, 6, 6, L); b.rect(x + i + 1, y + j + 1, 4, 4, '#ffffff'); b.rect(x + i + 2, y + j + 2, 2, 2, L); } for (const [i, j] of [[3, 3], [6, 4], [4, 6], [7, 7], [-1, -7], [-1, 0], [2, -1], [-7, -1]]) b.rect(x + i, y + j, 2, 2, L); },
  vs(b, x, y) { for (const [s, c] of [[-1, '#ff8a4a'], [1, '#5ab8ff']]) { b.ell(x + s * 7, y + 2, 5, 6, c); b.ell(x + s * 7 - s * 2, y, 1.2, 1.6, L); } b.poly([[x + 1, y - 11], [x - 4, y - 2], [x, y - 2], [x - 2, y + 6], [x + 4, y - 4], [x, y - 4]], '#ffe14a'); },
  tower(b, x, y) { b.rect(x - 6, y - 5, 12, 16, '#b8a8e0'); b.rect(x + 2, y - 5, 4, 16, '#8f7bc8'); for (const i of [-8, -2, 4]) b.rect(x + i, y - 9, 4, 5, '#b8a8e0'); b.rect(x - 8, y - 6, 16, 2, '#b8a8e0'); b.rect(x - 2, y + 4, 4, 7, L); b.rect(x - 1, y - 2, 2, 3, '#ffe14a'); },
  dice(b, x, y) { b.round(x - 9, y - 9, 18, 18, 4, '#ffffff'); for (const [i, j] of [[-5, -5], [5, 5], [0, 0], [5, -5], [-5, 5]]) b.ell(x + i, y + j, 1.8, 1.8, '#e8333c'); },
  trash(b, x, y) { b.rect(x - 8, y - 8, 16, 3, '#c3cede'); b.rect(x - 3, y - 11, 6, 3, '#c3cede'); b.poly([[x - 7, y - 4], [x + 7, y - 4], [x + 5, y + 10], [x - 5, y + 10]], '#9aa6be'); for (const i of [-3, 0, 3]) b.rect(x + i, y - 2, 1, 10, '#59657e'); },
  undo(b, x, y) { b.ring(x + 1, y + 1, 7, 3, '#ffb03a'); b.rect(x - 10, y - 2, 6, 6, 0); b.poly([[x - 11, y - 1], [x - 4, y - 9], [x - 1, y + 1]], '#ffb03a'); },
  gift(b, x, y) { b.rect(x - 9, y - 2, 18, 12, '#ff5a9a'); b.rect(x - 10, y - 5, 20, 5, '#ff8ab8'); b.rect(x - 2, y - 5, 4, 15, '#ffe14a'); b.ell(x - 4, y - 8, 4, 2.6, '#ffe14a'); b.ell(x + 4, y - 8, 4, 2.6, '#ffe14a'); },
  cup(b, x, y) { b.rect(x - 7, y - 10, 14, 8, '#ffc52e'); b.ell(x, y - 2, 7, 6, '#ffc52e'); b.ring(x - 8, y - 6, 3, 2, '#ffc52e'); b.ring(x + 8, y - 6, 3, 2, '#ffc52e'); b.rect(x - 1, y + 3, 3, 4, '#e09a1a'); b.rect(x - 5, y + 7, 11, 3, '#e09a1a'); b.rect(x - 5, y - 8, 2, 6, '#fff3b0'); },
  baby(b, x, y) { b.ell(x, y + 2, 9, 8, '#8fe37a'); b.ell(x - 3, y, 1.6, 2.2, L); b.ell(x + 4, y, 1.6, 2.2, L); b.rect(x - 1, y + 5, 3, 1, L); b.line(x, y - 6, x, y - 9, '#5cb84a', 1); b.ell(x + 3, y - 10, 3, 1.6, '#5cb84a'); },
  claw(b, x, y) { for (const i of [-6, 0, 6]) b.poly([[x + i - 2, y - 9], [x + i + 3, y - 7], [x + i - 2, y + 10]], '#ffb03a'); },
  skull(b, x, y) { b.ell(x, y - 2, 9, 8, '#ffffff'); b.rect(x - 5, y + 4, 10, 6, '#ffffff'); b.ell(x - 4, y - 1, 2.6, 3, L); b.ell(x + 4, y - 1, 2.6, 3, L); for (const i of [-3, 0, 3]) b.rect(x + i, y + 6, 1, 4, L); b.line(x - 7, y - 7, x - 2, y - 5, '#e8333c', 2); b.line(x + 7, y - 7, x + 2, y - 5, '#e8333c', 2); },
  warrior(b, x, y) { b.line(x - 5, y + 6, x + 8, y - 9, '#7ff4ff', 4); b.line(x - 3, y + 4, x + 8, y - 9, '#ffffff', 1); b.line(x - 7, y - 1, x + 1, y + 8, '#ffd24a', 2); b.line(x - 9, y + 10, x - 5, y + 6, '#8a5434', 3); },
  wizard(b, x, y) { b.poly([[x - 7, y + 5], [x - 3, y - 11], [x + 6, y + 5]], '#8a4ae0'); b.line(x - 3, y - 10, x - 7, y - 8, '#8a4ae0', 3); b.ell(x, y + 6, 11, 3.2, '#a86aff'); b.poly(starPts(x, y - 1, 4), '#ffe14a'); },
  trooper(b, x, y) { b.poly([[x - 10, y - 5], [x + 4, y - 5], [x + 4, y + 1], [x - 2, y + 1], [x - 4, y + 9], [x - 9, y + 9], [x - 7, y + 1], [x - 10, y + 1]], '#e9edf5'); b.rect(x + 4, y - 4, 7, 4, '#ff8a2a'); b.rect(x - 6, y - 3, 7, 2, '#8dff5a'); },
  egg0: eggIcon('#ff8a4a', '#e8433c'), egg1: eggIcon('#8fd45a', '#f6f0c0'), egg2: eggIcon('#8f7bff', '#ffe37a'),
  hand(b, x, y) { b.round(x - 6, y - 1, 13, 12, 4, '#ffd9b0'); b.rect(x - 4, y - 11, 4, 13, '#ffd9b0'); b.rect(x, y - 3, 3, 4, '#ffd9b0'); b.rect(x + 3, y - 2, 3, 4, '#ffd9b0'); b.rect(x + 3, y + 1, 1, 4, '#e0a878'); b.rect(x, y + 1, 1, 4, '#e0a878'); b.ell(x - 7, y + 4, 3, 2.4, '#ffd9b0'); },
  shield(b, x, y) { ICONS.tuf(b, x, y); },
};
const iconCache = {};
export function icon(b, name, x, y, o) {
  const s = iconCache[name] || (iconCache[name] = out(b, ICONS[name] || ICONS.no));
  b.blit(s, x - 20, y - 20, o);
}
export const iconBuf = name => iconCache[name] || (iconCache[name] = out(null, ICONS[name]));
export const ICON_NAMES = Object.keys(ICONS);
export { mix };
