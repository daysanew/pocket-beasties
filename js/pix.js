// Pixel drawing. Everything on screen is drawn into a small grid of pixels (Buf),
// and the beasts are built from shaded shapes that come out as outlined pixel art (Rig).

const seen = new Map();
export function col(c) { // '#rrggbb' to a pixel number
  if (typeof c === 'number') return c;
  let v = seen.get(c);
  if (v === undefined) { const n = parseInt(c.slice(1), 16); v = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; seen.set(c, v); }
  return v;
}
const toHex = (r, g, b) => '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
function toHsl(c) {
  const n = parseInt(c.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
export function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
  const f = k => { k = (k + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return toHex(f(0), f(8), f(4));
}
const toward = (h, t, n) => { const d = ((t - h + 540) % 360) - 180; return h + Math.sign(d) * Math.min(Math.abs(d), n); };
const ramps = new Map();
export function ramp(c, hue = 0) { // one color to a set: outline, shadow, middle, light
  const k = c + hue;
  let r = ramps.get(k);
  if (!r) {
    let [h, s, l] = toHsl(c); if (s > 0.08) h += hue;
    const q = s * (1 - Math.max(0, l - 0.72) * 2.6); // pale colors get gentle outlines, not neon ones
    r = {
      line: col(hsl(toward(h, 260, 25), Math.min(0.6, q * 0.8 + 0.1), Math.min(0.2, l * 0.32))),
      dark: col(hsl(toward(h, 260, 22), q * 0.95, l * 0.52)),
      lo: col(hsl(toward(h, 260, 14), (s + q) * 0.47, l > 0.85 ? l * 0.86 : l * 0.76)),
      mid: col(hsl(h, s, l)),
      hi: col(hsl(toward(h, 55, 12), s, l + (1 - l) * 0.38)),
    };
    ramps.set(k, r);
  }
  return r;
}
export const mix = (a, b, t) => {
  a = col(a); b = col(b); const u = 1 - t;
  return (0xff000000 | (((a >> 16 & 255) * u + (b >> 16 & 255) * t) & 255) << 16 | (((a >> 8 & 255) * u + (b >> 8 & 255) * t) & 255) << 8 | (((a & 255) * u + (b & 255) * t) & 255)) >>> 0;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dith = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// Column bits, five columns a letter, lowest bit on top.
const FONT = {
  ' ': '0000000000', '!': '00005f0000', "'": '0000070000', '+': '08083e0808', ',': '0050300000', '-': '0808080808', '.': '0060600000', '/': '2010080402',
  0: '3e5149453e', 1: '00427f4000', 2: '7249494946', 3: '2141494d33', 4: '1814127f10', 5: '2745454539', 6: '3c4a494931', 7: '4121110907', 8: '3649494936', 9: '464949291e',
  ':': '0000360000', '?': '0201590906', '%': '2313086462', '=': '1414141414', '*': '14083e0814',
  A: '7e1111117e', B: '7f49494936', C: '3e41414122', D: '7f4141413e', E: '7f49494941', F: '7f09090901', G: '3e41415173', H: '7f0808087f', I: '00417f4100', J: '2040413f01',
  K: '7f08142241', L: '7f40404040', M: '7f021c027f', N: '7f0408107f', O: '3e4141413e', P: '7f09090906', Q: '3e4151215e', R: '7f09192946', S: '2649494932', T: '01017f0101',
  U: '3f4040403f', V: '1f2040201f', W: '3f4038403f', X: '6314081463', Y: '0304780403', Z: '6159494d43',
};
const glyphs = {};
for (const k in FONT) glyphs[k] = [0, 2, 4, 6, 8].map(i => parseInt(FONT[k].slice(i, i + 2), 16));
const narrow = { I: [1, 4], '!': [2, 3], "'": [2, 3], '.': [1, 3], ',': [1, 3], ':': [2, 3], 1: [1, 4], ' ': [0, 3] };

export class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.noClip(); }
  noClip() { this.x0 = 0; this.y0 = 0; this.x1 = this.w; this.y1 = this.h; }
  clip(x, y, w, h) { this.x0 = Math.max(0, x); this.y0 = Math.max(0, y); this.x1 = Math.min(this.w, x + w); this.y1 = Math.min(this.h, y + h); }
  clear(c = 0) { this.d.fill(c ? col(c) : 0); }
  px(x, y, c) { x |= 0; y |= 0; if (x >= this.x0 && y >= this.y0 && x < this.x1 && y < this.y1) this.d[y * this.w + x] = col(c); }
  rect(x, y, w, h, c) {
    c = col(c); x = Math.round(x); y = Math.round(y);
    const a = Math.max(x, this.x0), b = Math.min(x + Math.round(w), this.x1);
    if (b <= a) return;
    for (let j = Math.max(y, this.y0), e = Math.min(y + Math.round(h), this.y1); j < e; j++) this.d.fill(c, j * this.w + a, j * this.w + b);
  }
  frame(x, y, w, h, c) { this.rect(x, y, w, 1, c); this.rect(x, y + h - 1, w, 1, c); this.rect(x, y, 1, h, c); this.rect(x + w - 1, y, 1, h, c); }
  round(x, y, w, h, r, c) { // a box with stepped corners
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const k = Math.min(j, h - 1 - j), q = k < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - (r - k - 0.5) ** 2))) : 0;
      this.rect(x + q, y + j, w - 2 * q, 1, c);
    }
  }
  panel(x, y, w, h, c, r = 4, line = '#1d1430') { // chunky button or card
    const p = ramp(c);
    this.round(x, y, w, h, r, line); this.round(x + 1, y + 1, w - 2, h - 2, r - 1, p.lo);
    this.round(x + 1, y + 1, w - 2, h - 4, r - 1, p.mid); this.rect(x + r, y + 1, w - 2 * r, 1, p.hi);
  }
  ell(cx, cy, rx, ry, c) {
    c = col(c); if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const k = (y + 0.5 - cy) / ry; if (k * k > 1) continue;
      const q = rx * Math.sqrt(1 - k * k), a = Math.round(cx - q), b = Math.round(cx + q);
      this.rect(a, y, b - a, 1, c);
    }
  }
  ring(cx, cy, r, th, c) {
    c = col(c); const o = r + th / 2, i = Math.max(0, r - th / 2);
    for (let y = Math.floor(cy - o); y <= cy + o; y++) for (let x = Math.floor(cx - o); x <= cx + o; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d <= o && d >= i) this.px(x, y, c);
    }
  }
  line(x1, y1, x2, y2, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))), h = (th - 1) / 2;
    for (let i = 0; i <= n; i++) this.rect(x1 + (x2 - x1) * i / n - h, y1 + (y2 - y1) * i / n - h, th, th, c);
  }
  poly(pts, c) {
    c = col(c); let a = 1e9, z = -1e9; for (const p of pts) { a = Math.min(a, p[1]); z = Math.max(z, p[1]); }
    for (let y = Math.floor(a); y <= z; y++) {
      const xs = [], v = y + 0.5;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] <= v) !== (q[1] <= v)) xs.push(p[0] + (v - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) { const l = Math.round(xs[i]); this.rect(l, y, Math.round(xs[i + 1]) - l, 1, c); }
    }
  }
  grad(x, y, w, h, stops) { // smooth-ish sky, dithered between a few colors
    const n = stops.length - 1, cs = stops.map(col);
    for (let j = 0; j < h; j++) {
      const t = j / Math.max(1, h - 1) * n, i = Math.min(n - 1, t | 0), f = t - i;
      for (let k = 0; k < w; k++) this.px(x + k, y + j, f > dith(k, j) ? cs[i + 1] : cs[i]);
    }
  }
  tint(x, y, w, h, c, a) { // lay a see-through color over part of the picture
    const X = Math.max(x | 0, this.x0), Y = Math.max(y | 0, this.y0), XX = Math.min(x + w | 0, this.x1), YY = Math.min(y + h | 0, this.y1);
    c = col(c); const cb = (c >> 16 & 255) * a, cg = (c >> 8 & 255) * a, cr = (c & 255) * a, u = 1 - a;
    for (let j = Y; j < YY; j++) for (let i = j * this.w + X, e = j * this.w + XX; i < e; i++) {
      const p = this.d[i]; this.d[i] = 0xff000000 | ((p >> 16 & 255) * u + cb) << 16 | ((p >> 8 & 255) * u + cg) << 8 | ((p & 255) * u + cr);
    }
  }
  blit(s, x, y, o) { // o: flip, solid (one color shape), part (0..1 from the bottom), zoom
    x = Math.round(x); y = Math.round(y);
    const solid = o && o.solid ? col(o.solid) : 0, z = o && o.zoom || 1, W = s.w * z, H = s.h * z;
    for (let j = 0; j < H; j++) {
      const Y = y + j; if (Y < this.y0 || Y >= this.y1) continue;
      const row = (j / z | 0) * s.w;
      for (let i = 0; i < W; i++) {
        const X = x + i; if (X < this.x0 || X >= this.x1) continue;
        const k = i / z | 0, p = s.d[row + (o && o.flip ? s.w - 1 - k : k)];
        if (p) this.d[Y * this.w + X] = solid || p;
      }
    }
  }
  copy(s, x, y) { // solid picture, no see-through pixels
    for (let j = 0; j < s.h; j++) { const Y = y + j; if (Y < this.y0 || Y >= this.y1) continue; const a = Math.max(x, this.x0), b = Math.min(x + s.w, this.x1); if (b > a) this.d.set(s.d.subarray(j * s.w + a - x, j * s.w + b - x), Y * this.w + a); }
  }
  textWidth(t, z = 1) { let w = 0; for (const ch of String(t).toUpperCase()) { const n = narrow[ch]; w += (n ? n[1] - n[0] : 5) + 1; } return (w - 1) * z; }
  text(t, x, y, c, o = {}) { // o: align 'c' or 'r', zoom, line (outline color)
    t = String(t).toUpperCase(); const z = o.zoom || 1; x = Math.round(x); y = Math.round(y);
    if (o.align) { const w = this.textWidth(t, z); x -= o.align === 'c' ? w >> 1 : w; }
    if (o.line) { for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1], [0, 2], [-1, 2], [1, 2]]) this.text(t, x + i, y + j, o.line, { zoom: z }); }
    for (const ch of t) {
      const g = glyphs[ch] || glyphs['?'], [a, b] = narrow[ch] || [0, 5];
      for (let i = a; i < b; i++) for (let j = 0; j < 7; j++) if (g[i] >> j & 1) this.rect(x + (i - a) * z, y + j * z, z, z, c);
      x += (b - a + 1) * z;
    }
  }
}

// ---------- shaded shapes that turn into an outlined sprite ----------
export class Rig {
  constructor(w, h, ox, oy) {
    this.w = w; this.h = h; this.ox = ox; this.oy = oy;
    this.out = new Buf(w, h); this.c = new Uint32Array(w * h); this.id = new Uint8Array(w * h);
    this.ln = new Uint32Array(w * h); this.dk = new Uint32Array(w * h); this.soft = new Uint8Array(256);
    this.begin();
  }
  begin({ size = 1, sx = 1, sy = 1, rot = 0, hue = 0, lift = 0 } = {}) {
    this.c.fill(0); this.id.fill(0); this.soft.fill(0); this.g = 0; this.hue = hue;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    this.m = [cs * sx * size, sn * sx * size, -sn * sy * size, cs * sy * size]; this.oyy = this.oy - lift; this.stack = [];
    this.tx = 0; this.ty = 0; this.inv();
  }
  inv() { const [a, b, c, d] = this.m, k = 1 / (a * d - b * c); this.n = [d * k, -b * k, -c * k, a * k]; }
  // draw what's inside f turned by r around x,y (a head tilting, a leg swinging)
  turn(x, y, r, f) {
    const old = this.m, tx = this.tx, ty = this.ty, [a, b, c, d] = old, cs = Math.cos(r), sn = Math.sin(r);
    this.m = [a * cs + c * sn, b * cs + d * sn, -a * sn + c * cs, -b * sn + d * cs];
    this.tx = tx + a * x + c * y - (this.m[0] * x + this.m[2] * y); this.ty = ty + b * x + d * y - (this.m[1] * x + this.m[3] * y);
    this.inv(); f(); this.m = old; this.tx = tx; this.ty = ty; this.inv();
  }
  at(x, y) { const m = this.m; return [m[0] * x + m[2] * y + this.tx, m[1] * x + m[3] * y + this.ty]; } // where a point lands, from the feet
  shape(x0, y0, x1, y1, c, o, test) {
    const r = ramp(c, o && o.nohue ? 0 : this.hue), [na, nb, nc, nd] = this.n, OX = this.ox + this.tx, OY = this.oyy + this.ty;
    if (!(o && o.same)) this.g = Math.min(255, this.g + 1);
    const g = this.g; if (o && o.soft) this.soft[g] = 1;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { const X = this.m[0] * x + this.m[2] * y + OX, Y = this.m[1] * x + this.m[3] * y + OY; a = Math.min(a, X); b = Math.min(b, Y); e = Math.max(e, X); f = Math.max(f, Y); }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b)); e = Math.min(this.w - 2, Math.ceil(e)); f = Math.min(this.h - 2, Math.ceil(f));
    const flat = o && o.flat, over = o && o.over;
    for (let Y = b; Y <= f; Y++) for (let X = a; X <= e; X++) {
      const dx = X + 0.5 - OX, dy = Y + 0.5 - OY, v = test(na * dx + nc * dy, nb * dx + nd * dy);
      if (v === null) continue;
      const i = Y * this.w + X; if (over && !this.id[i]) continue; // painted on: only where there is already some beast
      this.c[i] = flat ? r.mid : v > 0.5 ? r.hi : v > -0.32 ? r.mid : r.lo;
      this.id[i] = g; this.ln[i] = r.line; this.dk[i] = r.dark;
    }
  }
  ell(x, y, rx, ry, c, o) {
    const cs = o && o.rot ? Math.cos(o.rot) : 1, sn = o && o.rot ? Math.sin(o.rot) : 0, R = cs === 1 ? 0 : Math.max(rx, ry);
    this.shape(x - (R || rx), y - (R || ry), x + (R || rx), y + (R || ry), c, o, (px, py) => {
      const dx = px - x, dy = py - y, u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry;
      if (u * u + v * v > 1) return null;
      return -(u * cs - v * sn) * 0.5 - (u * sn + v * cs) * 0.85;
    });
  }
  cap(x1, y1, r1, x2, y2, r2, c, o) { // a rounded stick, thick or thin at each end
    const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1e-6, R = Math.max(r1, r2);
    this.shape(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, c, o, (px, py) => {
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / L)), r = r1 + (r2 - r1) * t, u = px - x1 - dx * t, v = py - y1 - dy * t;
      if (u * u + v * v > r * r) return null;
      return (-u * 0.5 - v * 0.85) / r;
    });
  }
  poly(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); e = Math.max(e, x); f = Math.max(f, y); }
    const mx = (a + e) / 2, my = (b + f) / 2, hw = (e - a) / 2 || 1, hh = (f - b) / 2 || 1, n = pts.length;
    this.shape(a, b, e, f, c, o, (x, y) => {
      let hit = false;
      for (let i = 0, j = n - 1; i < n; j = i++) { const p = pts[i], q = pts[j]; if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) hit = !hit; }
      return hit ? -(x - mx) / hw * 0.4 - (y - my) / hh * 0.6 : null;
    });
  }
  done() { // add the outlines and hand back the finished sprite
    const { w, h, c, id, ln, dk, soft } = this, d = this.out.d; d.fill(0);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, g = id[i];
      if (g) {
        let edge = false;
        if (!soft[g]) for (const n of [i - 1, i + 1, i - w, i + w]) if (id[n] && id[n] < g) { edge = true; break; }
        d[i] = edge ? dk[i] : c[i];
      } else {
        const n = id[i + 1] ? i + 1 : id[i - 1] ? i - 1 : id[i + w] ? i + w : id[i - w] ? i - w : 0;
        if (n) d[i] = ln[n];
      }
    }
    return this.out;
  }
}
