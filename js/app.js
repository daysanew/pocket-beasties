// The frame everything runs in: the toy's shell and buttons, touches, saving, and moving between screens.
import { Buf, ramp } from './pix.js';
import { paintShell, icon } from './places.js';
import { drawBeast } from './beasts.js';
import { sfx, unlock, music, audio } from './sound.js';
import { SPECIES, tick } from './rules.js';

export const KEY = 'pocket-beasties';
export const G = {
  t: 0, save: { v: 1, players: [null, null, null, null, null, null], old: [], last: -1, sound: true, voice: true }, who: -1, scenes: {}, scene: null, W: 180, H: 320, view: { x: 6, y: 10, w: 168, h: 200 }, btns: [], shake: 0,
  get player() { return this.save.players[this.who]; }, get beast() { return this.player && this.player.beast; },
  skew: 0, now() { return Date.now() + this.skew; }, // skew only moves when testing
};

// ---------- saving ----------
export function load() {
  for (const k of [KEY, KEY + '-spare']) try {
    const s = JSON.parse(localStorage.getItem(k)); if (s && s.v === 1 && Array.isArray(s.players)) { Object.assign(G.save, s); break; }
  } catch { /* try the spare copy */ }
  audio.sound = G.save.sound; audio.voice = G.save.voice;
}
let saves = 0;
export function store() {
  try { const s = JSON.stringify(G.save); localStorage.setItem(KEY, s); if (saves++ % 10 === 0) localStorage.setItem(KEY + '-spare', s); } catch { /* storage is full or blocked: keep playing */ }
}

// ---------- moving between screens ----------
let wipe = 0, pending = null;
export function go(name, args, quick) {
  if (pending) return;
  pending = [name, args]; wipe = quick || !G.scene ? 0.001 : 0.22;
}
function enter() {
  const [name, args] = pending; pending = null; downs.clear(); pressed = -1;
  G.scene = new G.scenes[name](args || {}); G.name = name; layout(); if (G.scene.enter) G.scene.enter();
  if (G.scene.music !== undefined) music(G.scene.music); wipe = -0.22;
}

// ---------- shape of the toy ----------
let canvas, ctx, img, main = new Buf(180, 320), view = new Buf(168, 200), shellBuf = null, shellKey = '', scale = 1;
export function setup(c) {
  canvas = c; ctx = c.getContext('2d', { alpha: false });
  addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 200));
  c.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); try { c.setPointerCapture(e.pointerId); } catch { /* fine without */ } point('down', e); });
  c.addEventListener('pointermove', e => { const all = e.getCoalescedEvents && downs.has(e.pointerId) ? e.getCoalescedEvents() : []; for (const q of all.length ? all : [e]) point('move', q, e.pointerId); });
  for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, e => { unlock(); point('up', e); });
  for (const k of ['contextmenu', 'touchstart', 'gesturestart', 'dblclick']) document.addEventListener(k, e => e.preventDefault(), { passive: false });
}
export function layout() {
  const dpr = devicePixelRatio || 1, w = innerWidth * dpr, h = innerHeight * dpr, wide = w > h * 1.1;
  scale = Math.max(1, Math.floor(wide ? Math.min(w / 300, h / 190) : Math.min(w / 180, h / 310)));
  const W = Math.ceil(w / scale), H = Math.ceil(h / scale); G.W = W; G.H = H;
  if (main.w !== W || main.h !== H || !img) { main = new Buf(W, H); img = new ImageData(new Uint8ClampedArray(main.d.buffer), W, H); canvas.width = W; canvas.height = H; canvas.style.width = W * scale / dpr + 'px'; canvas.style.height = H * scale / dpr + 'px'; }
  const cs = getComputedStyle(document.getElementById('safe')), S = k => Math.ceil(parseFloat(cs[k]) * dpr / scale) || 0;
  const top = S('paddingTop'), bot = S('paddingBottom'), left = S('paddingLeft'), right = S('paddingRight');
  const full = G.scene && G.scene.full, n = full ? 4 : 8; G.btns = []; const gap = 4;
  if (wide) {
    const bh = Math.min(48, Math.floor((H - top - bot - 12 - gap * 3) / 4)), bw = Math.min(56, Math.round(bh * 1.15)), cols = n / 4, bx = W - right - 6 - cols * bw - (cols - 1) * gap;
    let vw = bx - left - 6 - 8, vh = H - top - bot - 12; G.view = { x: left + 6, y: top + 6, w: vw, h: vh };
    const max = Math.round(vh * 1.75); if (vw > max) { G.view.x += (vw - max) >> 1; G.view.w = max; }
    const y0 = top + ((H - top - bot - bh * 4 - gap * 3) >> 1); for (let i = 0; i < n; i++) G.btns.push({ x: bx + (cols === 2 ? i % 2 : 0) * (bw + gap), y: y0 + (cols === 2 ? i >> 1 : i) * (bh + gap), w: bw, h: bh });
  } else {
    const bw = Math.min(60, Math.floor((W - 12 - gap * 3) / 4)), bh = Math.min(46, Math.max(36, Math.round(bw * 0.95))), rows = n / 4, bx = (W - bw * 4 - gap * 3) >> 1, y0 = H - bot - 6 - rows * bh - (rows - 1) * gap;
    let vh = y0 - top - 8 - 7; const vw = W - 12, max = Math.round(vw * 1.75); let y = top + 8; if (vh > max) { y += (vh - max) >> 1; vh = max; }
    G.view = { x: 6, y, w: vw, h: vh }; for (let i = 0; i < n; i++) G.btns.push({ x: bx + i % 4 * (bw + gap), y: y0 + (i >> 2) * (bh + gap), w: bw, h: bh });
  }
  if (view.w !== G.view.w || view.h !== G.view.h) view = new Buf(G.view.w, G.view.h);
  shellKey = ''; if (G.scene && G.scene.resize) G.scene.resize(view.w, view.h);
}
function shell() {
  const id = G.scene.shell || (G.player ? G.player.shell : 'cherry'), k = id + G.W + 'x' + G.H + G.view.h;
  if (k !== shellKey) {
    shellKey = k; shellBuf = new Buf(G.W, G.H); paintShell(shellBuf, id); const v = G.view, b = shellBuf;
    b.round(v.x - 4, v.y - 4, v.w + 8, v.h + 8, 6, '#1d1430'); b.round(v.x - 3, v.y - 3, v.w + 6, v.h + 6, 5, '#3a2f55'); b.round(v.x - 1, v.y - 1, v.w + 2, v.h + 2, 3, '#1d1430');
  }
  return shellBuf;
}

// ---------- touches ----------
const downs = new Map(); let pressed = -1;
function point(kind, e, id = e.pointerId) {
  const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * G.W, y = (e.clientY - r.top) / r.height * G.H, v = G.view, s = G.scene;
  if (!s || pending) return;
  const X = x - v.x, Y = y - v.y;
  if (kind === 'down') {
    const i = G.btns.findIndex(b => x >= b.x - 2 && y >= b.y - 2 && x < b.x + b.w + 2 && y < b.y + b.h + 2), list = s.buttons ? s.buttons() : [];
    if (i >= 0) { if (list[i]) { pressed = i; downs.set(id, 'btn'); if (navigator.vibrate) try { navigator.vibrate(8); } catch { /* no buzz */ } if (!list[i].quiet) sfx(list[i].off ? 'no' : 'tap'); list[i].on(); } return; }
    if (X < -4 || Y < -4 || X > v.w + 4 || Y > v.h + 4) return;
    downs.set(id, 'view'); if (s.down) s.down(X, Y, id);
  } else {
    const d = downs.get(id); if (!d) return;
    if (kind === 'up') { downs.delete(id); if (d === 'btn') { pressed = -1; return; } }
    if (d === 'view' && s[kind]) s[kind](X, Y, id);
  }
}

// ---------- every frame ----------
let last = 0, saveT = 0;
export function frame(ms) {
  const dt = Math.max(0, Math.min(0.05, (ms - last) / 1000 || 0.016)); last = ms; G.t += dt;
  if (pending) { wipe -= dt; if (wipe <= 0) enter(); } else if (wipe < 0) wipe = Math.min(0, wipe + dt);
  const s = G.scene; if (!s) return;
  if (G.beast) tick(G.beast, G.now());
  if ((saveT += dt) > 4) { saveT = 0; if (G.player) store(); }
  if (!pending) s.update(dt);
  G.shake = Math.max(0, G.shake - dt * 14);
  view.noClip(); s.draw(view, view.w, view.h);
  const v = G.view; main.d.set(shell().d); const k = Math.round(G.shake), sx = k ? Math.round(Math.sin(G.t * 71) * k) : 0, sy = k ? Math.round(Math.cos(G.t * 57) * k) : 0;
  main.clip(v.x, v.y, v.w, v.h); if (k) main.rect(v.x, v.y, v.w, v.h, '#1d1430'); main.copy(view, v.x + sx, v.y + sy);
  if (wipe) { const a = pending ? 1 - Math.max(0, wipe) / 0.22 : -wipe / 0.22, bars = 8, bh = Math.ceil(v.h / bars); for (let i = 0; i < bars; i++) main.rect(v.x, v.y + i * bh, v.w * Math.min(1, a * 1.4 - (pending ? i : bars - i) * 0.04), bh, '#1d1430'); }
  main.noClip(); for (const [x, y] of [[0, 0], [1, 0], [0, 1]]) for (const [X, Y] of [[v.x + x, v.y + y], [v.x + v.w - 1 - x, v.y + y], [v.x + x, v.y + v.h - 1 - y], [v.x + v.w - 1 - x, v.y + v.h - 1 - y]]) main.px(X, Y, '#1d1430');
  const list = s.buttons ? s.buttons() : [];
  G.btns.forEach((r, i) => {
    const q = list[i], dn = pressed === i ? 2 : 0; if (!q) { main.round(r.x, r.y + 1, r.w, r.h - 1, 6, '#1d1430'); main.round(r.x + 2, r.y + 3, r.w - 4, r.h - 5, 5, '#2c2342'); return; }
    const c = q.off ? '#8a86a0' : q.lit ? '#ffd24a' : q.color || '#5a6ad8', bob = q.want && !dn ? Math.round(Math.abs(Math.sin(G.t * 6)) * 2) : 0;
    main.round(r.x, r.y + 2, r.w, r.h - 2, 6, '#1d1430'); if (!dn) main.round(r.x + 1, r.y + 4, r.w - 2, r.h - 5, 5, ramp(c).lo);
    main.round(r.x, r.y + dn - bob, r.w, r.h - 4, 6, '#1d1430'); main.round(r.x + 1, r.y + 1 + dn - bob, r.w - 2, r.h - 6, 5, q.want && Math.sin(G.t * 6) > 0 ? '#ffb03a' : c); main.rect(r.x + 5, r.y + 2 + dn - bob, r.w - 10, 1, ramp(c).hi);
    icon(main, q.icon, r.x + (r.w >> 1), r.y + ((r.h - 4) >> 1) + dn - bob, q.off && q.icon !== 'lock' ? { solid: '#5f5b74' } : undefined); if (q.off && q.icon !== 'lock') icon(main, 'lock', r.x + r.w - 10, r.y + r.h - 14);
  });
  ctx.putImageData(img, 0, 0);
}

// ---------- shared drawing ----------
export const beat = t => Math.floor(t * 12) / 12; // beasts move at 12 pictures a second, like the old toys
export function putBeast(b, id, x, y, pose = {}, o = {}) {
  const s = drawBeast(id, { ...pose, t: beat(pose.t ?? G.t) }), f = o.flip, k = pose.size || 1;
  if (!o.noShadow) shadow(b, x, y, (pose.shadow || 17) * k);
  b.blit(s.buf, f ? x - (s.buf.w - 1 - s.ox) : x - s.ox, y - s.oy, { flip: f, solid: o.solid });
  const at = p => [x + (f ? -p[0] : p[0]), y + p[1]];
  return { head: at(s.head), mouth: at(s.mouth), hand: at(s.hand || s.mouth), top: y + s.top };
}
export function shadow(b, x, y, w) { const h = Math.max(2, Math.round(w * 0.18)); for (let j = -h; j <= h; j++) { const q = w * Math.sqrt(1 - (j / (h + 0.5)) ** 2); b.tint(Math.round(x - q), y + j, Math.round(q * 2), 1, '#1d1430', 0.3); } }
export const SIZE = [1.5, 1.6, 1.35, 1.2, 1.1];
export const stageOf = id => SPECIES[id] ? SPECIES[id].stage : 4;

export class Sparks { // little bits that fly about
  constructor() { this.a = []; }
  add(o) { if (this.a.length < 260) this.a.push({ vx: 0, vy: 0, g: 0, life: 1, t: 0, ...o }); }
  burst(x, y, cs, n = 14, v = 70, g = 120) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = v * (0.4 + Math.random() * 0.7); this.add({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - v * 0.3, g, life: 0.5 + Math.random() * 0.5, c: cs[i % cs.length], r: 1 + Math.random() * 1.6 }); } }
  heart(x, y) { this.add({ x: x + Math.random() * 16 - 8, y, vy: -26, vx: Math.random() * 16 - 8, life: 1.1, mini: 'heart' }); }
  text(x, y, s, c = '#ffffff', zoom = 1) { this.add({ x, y, vy: -24, life: 1.1, s, c, zoom }); }
  icon(x, y, name) { this.add({ x, y, vy: -22, life: 1.3, icon: name }); }
  update(dt) { for (const p of this.a) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } this.a = this.a.filter(p => p.t < p.life); }
  draw(b) {
    for (const p of this.a) {
      if (p.mini) mini(b, p.mini, p.x - 4 + Math.sin(p.t * 7) * 2, p.y); else if (p.icon) icon(b, p.icon, p.x, p.y); else if (p.s !== undefined) b.text(p.s, p.x, p.y, p.c, { align: 'c', line: '#1d1430', zoom: p.zoom });
      else { const r = p.r * (p.grow ? 1 + p.t * p.grow : p.t > p.life * 0.7 ? 0.6 : 1); if (r < 1.5) b.rect(p.x - r / 2, p.y - r / 2, Math.max(1, r), Math.max(1, r), p.c); else b.ell(p.x, p.y, r, r, p.c); }
    }
  }
}
const MINI = {
  heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], meat: ['...###.', '..#####', '..#####', '..####.', '.o.....', 'oo.....'], drop: ['...#...', '..###..', '.#####.', '.#####.', '.#####.', '..###..'],
  bolt: ['...##..', '..##...', '.#####.', '...##..', '..##...', '..#....'], z: ['#####', '...#.', '..#..', '.#...', '#####'], star: ['...#...', '..###..', '#######', '.#####.', '.##.##.', '.#...#.'], up: ['...#...', '..###..', '.#####.', '...#...', '...#...', '...#...'],
};
const MC = { heart: '#ff4a6a', meat: '#c8622e', drop: '#4ab8ff', bolt: '#ffd62a', z: '#ffffff', star: '#ffd62a', up: '#8dff5a' };
export function mini(b, n, x, y, c = MC[n], line = '#1d1430') {
  const g = MINI[n]; x = Math.round(x); y = Math.round(y);
  if (line) g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { b.rect(x + i - 1, y + j, 3, 1, line); b.rect(x + i, y + j - 1, 1, 3, line); } });
  g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') b.px(x + i, y + j, r[i] === 'o' ? '#fff4e0' : c); });
}
export function bar(b, x, y, w, h, v, c, back = '#3a2f55') { b.round(x, y, w, h, 2, '#1d1430'); b.rect(x + 1, y + 1, w - 2, h - 2, back); const n = Math.round((w - 2) * Math.max(0, Math.min(1, v))); if (n) { b.rect(x + 1, y + 1, n, h - 2, c); if (h > 3) b.rect(x + 1, y + 1, n, 1, ramp(c).hi); } }
export const inside = (x, y, r) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
