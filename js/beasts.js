// What every beast looks like. Each one is a few numbers handed to a body plan
// (two legs, four legs, blob, and so on), plus anything special it wears or grows.
// Units: the ground is y = 0, up is negative, and everybody faces right.
import { Rig } from './pix.js';

const S = Math.sin, C = Math.cos, { max, min, abs, PI } = Math;
const SOFT = { soft: 1, over: 1 }, FLAT = { soft: 1, over: 1, flat: 1, nohue: 1 }, GLOW = { flat: 1, nohue: 1 }, KEEP = { nohue: 1 };
const INK = '#20162e';

// ---------- faces ----------
function eye(r, x, y, k, p, iris, side) {
  const m = p.eyes || 'open', shut = m === 'shut' || (m !== 'x' && (p.t + 0.7) % 3.7 < 0.13);
  if (m === 'happy') { r.cap(x - k * 0.8, y + k * 0.3, 0.75, x, y - k * 0.5, 0.75, INK, FLAT); r.cap(x, y - k * 0.5, 0.75, x + k * 0.8, y + k * 0.3, 0.75, INK, FLAT); return; }
  if (m === 'x') { r.cap(x - k * 0.7, y - k * 0.7, 0.75, x + k * 0.7, y + k * 0.7, 0.75, INK, FLAT); r.cap(x + k * 0.7, y - k * 0.7, 0.75, x - k * 0.7, y + k * 0.7, 0.75, INK, FLAT); return; }
  if (shut) { r.cap(x - k * 0.8, y, 0.75, x, y + k * 0.45, 0.75, INK, FLAT); r.cap(x, y + k * 0.45, 0.75, x + k * 0.8, y, 0.75, INK, FLAT); return; }
  const lx = (p.look || 0) * k * 0.2;
  r.ell(x, y, k * 0.85, k * 1.1, INK, FLAT);
  if (iris) r.ell(x + lx, y + k * 0.35, k * 0.6, k * 0.6, iris, FLAT);
  r.ell(x + lx - k * 0.22, y - k * 0.42, max(0.75, k * 0.38), max(0.75, k * 0.38), '#ffffff', FLAT);
  if (m === 'mad') r.cap(x - k * 1.1 * side, y - k * 1.5, 0.9, x + k * 1.1 * side, y - k * 0.75, 0.9, INK, FLAT);
  if (m === 'sad') r.cap(x - k * 1.0 * side, y - k * 0.9, 0.8, x + k * 1.0 * side, y - k * 1.6, 0.8, INK, FLAT);
}
function face(r, p, x, y, f) { // f: eyes apart, eye size, mouth down, mouth width
  const { gap = 5, k = 3, my = 5, mw = 3, mx = 0, iris, cheek = '#ff8fa0', one } = f;
  if (one) eye(r, x, y, k, p, iris, 1); else { eye(r, x - gap, y, k, p, iris, 1); eye(r, x + gap, y, k * 0.95, p, iris, -1); }
  if (cheek) { r.ell(x - gap - k * 0.9, y + my * 0.62, k * 0.6, k * 0.4, cheek, FLAT); r.ell(x + gap + k * 0.8, y + my * 0.62, k * 0.5, k * 0.4, cheek, FLAT); }
  const X = x + mx, Y = y + my, o = p.mouth || 0;
  if (o > 0.12) { r.ell(X, Y + o * 1.2, mw * (0.7 + o * 0.35), max(1, mw * o), '#5a1530', FLAT); if (o > 0.4) r.ell(X, Y + o * 1.2 + mw * o * 0.5, mw * 0.55, mw * o * 0.4, '#ff7a8a', FLAT); return; }
  const d = p.eyes === 'sad' || p.eyes === 'mad' || p.eyes === 'x' ? -1 : 1;
  r.cap(X - mw, Y, 0.7, X, Y + 1.3 * d, 0.7, INK, FLAT); r.cap(X, Y + 1.3 * d, 0.7, X + mw, Y, 0.7, INK, FLAT);
}

// ---------- bits that many beasts share ----------
const flame = (r, x, y, k, t, c = '#ff8a1e', c2 = '#ffe14a') => {
  const w = S(t * 9 + x) * 0.12 * k;
  r.poly([[x - k * 0.55, y], [x - k * 0.62, y - k * 0.5], [x - k * 0.25 + w, y - k * 1.15], [x - k * 0.05, y - k * 0.8], [x + k * 0.15 + w * 1.6, y - k * 1.7], [x + k * 0.6, y - k * 0.6], [x + k * 0.5, y], [x, y + k * 0.25]], c, { flat: 1 });
  r.poly([[x - k * 0.28, y], [x - k * 0.2, y - k * 0.4], [x + k * 0.08 + w, y - k * 0.95], [x + k * 0.32, y - k * 0.3], [x + k * 0.25, y]], c2, { flat: 1, soft: 1 });
};
const star = (r, x, y, k, c, o, turn = 0) => { const q = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5 + turn, m = i % 2 ? k * 0.48 : k; q.push([x + C(a) * m, y + S(a) * m]); } r.poly(q, c, o); };
const horn = (r, x, y, dx, dy, k, c = '#f4e6c4', o) => { r.cap(x, y, k, x + dx * 0.6, y + dy * 0.45, k * 0.75, c, o); r.cap(x + dx * 0.6, y + dy * 0.45, k * 0.75, x + dx, y + dy, k * 0.2, c, { ...o, same: 1 }); };
const leaf = (r, x, y, a, L, w, c) => { const cs = C(a), sn = S(a), q = (u, v) => [x + cs * u - sn * v, y + sn * u + cs * v]; r.poly([q(0, 0), q(L * 0.35, -w), q(L * 0.75, -w * 0.7), q(L, 0), q(L * 0.75, w * 0.7), q(L * 0.35, w)], c); const [e, f] = q(L * 0.15, 0), [g, h] = q(L * 0.8, 0); r.cap(e, f, 0.5, g, h, 0.5, '#3f7d32', { soft: 1, flat: 1 }); };
const mush = (r, x, y, k, c = '#e8453c') => { r.cap(x, y, k * 0.35, x, y - k * 0.7, k * 0.3, '#f6ead2'); r.ell(x, y - k, k, k * 0.62, c); r.ell(x - k * 0.35, y - k * 1.15, k * 0.22, k * 0.18, '#ffffff', FLAT); r.ell(x + k * 0.4, y - k * 0.95, k * 0.2, k * 0.16, '#ffffff', FLAT); };
function batWing(r, x, y, L, up, c, c2) { // up: flap from -1 to 1
  const a = -0.72 - up * 0.4, t = [x - C(a + PI) * -L, y + S(a) * L], X = x - L * C(a) * 0.9, Y = y + L * S(a);
  r.poly([[x, y], [X, Y], [X - L * 0.42, Y + L * 0.55], [X + L * 0.02, Y + L * 0.5], [X + L * 0.02, Y + L * 0.95], [X + L * 0.32, Y + L * 0.72], [x - 1, y + L * 0.3]], c2);
  r.cap(x, y, 2, X, Y, 1.4, c); r.cap(X, Y, 1.4, X - L * 0.42, Y + L * 0.55, 0.7, c, { same: 1 });
  return t;
}
function featherWing(r, x, y, L, up, c, c2) {
  for (let i = 3; i >= 0; i--) { const a = PI + 0.25 + i * 0.3 + up * 0.35 - 0.2, l = L * (1 - i * 0.02 - (3 - i) * 0.12); r.cap(x, y, 2.6, x + C(a) * l, y + S(a) * l, 3 - i * 0.3, i % 2 ? c2 : c); }
}

// ---------- fighting gear ----------
const GLOWS = { warrior: '#7ff4ff', wizard: '#d79bff', trooper: '#9dff6a' };
function weapon(r, p, x, y, k) {
  const a = p.arm || 0;
  if (p.gear === 'warrior') {
    const g = -1.15 + a * 1.35, u = C(g), v = S(g), L = 20 * k;
    r.cap(x - u * 4 * k, y - v * 4 * k, 1.3 * k, x + u * 2 * k, y + v * 2 * k, 1.3 * k, '#7a4a2c', KEEP);
    r.cap(x + u * 4 * k, y + v * 4 * k, 2.2 * k, x + u * L, y + v * L, 1.3 * k, '#62e6ff', GLOW);
    r.cap(x + u * 5 * k, y + v * 5 * k, 0.9 * k, x + u * (L - 1), y + v * (L - 1), 0.6 * k, '#f2ffff', { ...GLOW, soft: 1 });
    r.cap(x + u * 3 * k - v * 4 * k, y + v * 3 * k + u * 4 * k, 1.3 * k, x + u * 3 * k + v * 4 * k, y + v * 3 * k - u * 4 * k, 1.3 * k, '#ffd24a', KEEP);
  } else if (p.gear === 'wizard') {
    const g = -1.45 + a * 0.75, u = C(g), v = S(g), tx = x + u * 15 * k, ty = y + v * 15 * k;
    r.cap(x - u * 9 * k, y - v * 9 * k, 1.2 * k, tx, ty, 1.4 * k, '#9a6236', KEEP);
    r.cap(tx, ty, 1.5 * k, tx - 3.5 * k, ty - 4 * k, 1 * k, '#9a6236', KEEP); r.cap(tx, ty, 1.5 * k, tx + 3.5 * k, ty - 4 * k, 1 * k, '#9a6236', KEEP);
    const q = 3.4 * k * (1 + S(p.t * 6) * 0.08); r.ell(tx, ty - 5 * k, q, q, '#c86bff', KEEP); r.ell(tx - k, ty - 6 * k, 1.1 * k, 1.1 * k, '#ffffff', { ...GLOW, soft: 1 });
  } else {
    r.turn(x, y, a * -0.35, () => {
      r.poly([[x - 5 * k, y - 4 * k], [x + 9 * k, y - 4 * k], [x + 9 * k, y + 1 * k], [x + 1 * k, y + 1 * k], [x, y + 5 * k], [x - 3 * k, y + 5 * k], [x - 3 * k, y + 1 * k], [x - 5 * k, y + 1 * k]], '#e9edf5', KEEP);
      r.cap(x + 9 * k, y - 1.6 * k, 1.9 * k, x + 14 * k, y - 1.6 * k, 1.5 * k, '#ff8a2a', KEEP);
      r.cap(x - 1 * k, y - 1.5 * k, 1.1 * k, x + 5 * k, y - 1.5 * k, 1.1 * k, '#8dff5a', { ...GLOW, soft: 1 });
      r.cap(x - 2 * k, y - 5.5 * k, 1 * k, x + 3 * k, y - 5.5 * k, 1 * k, '#4b5570', KEEP);
    });
  }
}
function shield(r, p, x, y, k) {
  r.poly([[x - 5 * k, y - 6 * k], [x, y - 7.5 * k], [x + 5 * k, y - 6 * k], [x + 5 * k, y + 1 * k], [x, y + 7.5 * k], [x - 5 * k, y + 1 * k]], '#d8e2f0', KEEP);
  r.poly([[x - 3 * k, y - 4.2 * k], [x, y - 5.2 * k], [x + 3 * k, y - 4.2 * k], [x + 3 * k, y + 0.5 * k], [x, y + 4.8 * k], [x - 3 * k, y + 0.5 * k]], p.team, { nohue: 1, soft: 1 });
}
function helm(r, p, x, y, rx, ry) {
  const k = rx / 14;
  if (p.gear === 'warrior') {
    for (let i = 0; i < 4; i++) r.cap(x - (i - 1) * 3.2 * k, y - ry * 1.12 - 1 * k, 2.2 * k, x - (4 + i * 3.6) * k, y - ry * 1.12 - (6.5 - i * 1.7) * k + S(p.t * 5 + i) * k * 0.6, 2.4 * k, p.team, { nohue: 1, same: i > 0 });
    r.shape(x - rx * 1.12, y - ry * 1.14, x + rx * 1.12, y - ry * 0.2, '#c3cede', KEEP, (px, py) => { const u = (px - x) / (rx * 1.1), v = (py - y) / (ry * 1.12); return u * u + v * v > 1 || py > y - ry * 0.34 ? null : -u * 0.6 - v * 0.75; });
    r.cap(x - rx * 1.05, y - ry * 0.36, 1.5 * k, x + rx * 1.05, y - ry * 0.36, 1.5 * k, '#ffd24a', KEEP);
    r.cap(x - rx * 0.98, y - ry * 0.3, 2 * k, x - rx * 0.95, y + ry * 0.45, 1.6 * k, '#c3cede', KEEP);
  } else if (p.gear === 'wizard') {
    const b = y - ry * 0.5, w = S(p.t * 2.2) * 1.5 * k;
    r.poly([[x - rx * 0.8, b], [x - rx * 0.45, b - 13 * k], [x - rx * 0.62 + w, b - 21 * k], [x - rx * 1.05 + w, b - 24 * k], [x - rx * 0.1 + w * 0.5, b - 22 * k], [x + rx * 0.42, b - 11 * k], [x + rx * 0.8, b]], p.team, KEEP);
    r.cap(x - rx * 0.72, b - 1.8 * k, 1.5 * k, x + rx * 0.72, b - 1.8 * k, 1.5 * k, '#ffd24a', { nohue: 1, soft: 1 });
    r.ell(x, b + 0.6 * k, rx * 1.35, 2.8 * k, p.team, KEEP);
    star(r, x - rx * 0.05, b - 9 * k, 3.6 * k, '#fff07a', { ...GLOW, soft: 1, over: 1 });
  } else {
    const R = max(rx, ry) * 1.24, cy = y - ry * 0.06;
    r.cap(x - R * 0.72, y - R * 0.7, 0.9 * k, x - R * 0.95, y - R * 1.25, 0.8 * k, '#aeb8cc', KEEP); r.ell(x - R * 0.95, y - R * 1.3, 1.9 * k, 1.9 * k, (p.t * 2 | 0) % 2 ? '#ff5a4a' : '#ffb0a0', GLOW);
    r.shape(x - R, cy - R, x + R, cy + R, '#bfeaff', { ...GLOW, soft: 1 }, (px, py) => { const d = Math.hypot(px - x, py - cy); return d > R || d < R - 1.35 ? null : 0; });
    r.cap(x - R * 0.55, cy - R * 0.5, 1 * k, x - R * 0.25, cy - R * 0.72, 1 * k, '#ffffff', { ...GLOW, soft: 1 });
    r.ell(x - R * 0.96, y + ry * 0.15, 2.8 * k, 3.4 * k, p.team, KEEP);
    r.cap(x - R * 0.72, cy + R * 0.78, 1.8 * k, x + R * 0.72, cy + R * 0.78, 1.8 * k, '#e9edf5', KEEP);
  }
}
function cape(r, p, x, y, k) {
  if (p.gear !== 'wizard') return;
  const w = S(p.t * 3) * 2 * k;
  r.poly([[x - 5 * k, y], [x + 7 * k, y], [x + 8 * k, y + 14 * k], [x - 4 * k, y + 21 * k], [x - 17 * k + w, y + 20 * k], [x - 12 * k + w * 0.5, y + 9 * k]], p.team, KEEP);
}
function chest(r, p, x, y, rx, ry) {
  if (p.gear === 'warrior') { r.ell(x, y, rx * 0.86, ry * 0.72, '#c3cede', { nohue: 1, over: 1 }); r.cap(x, y - ry * 0.55, 0.8, x, y + ry * 0.55, 0.8, '#8a97b0', FLAT); star(r, x + 0.5, y - ry * 0.08, min(4, rx * 0.34), '#ffd24a', FLAT); }
  else if (p.gear === 'wizard') { r.cap(x - rx * 0.7, y - ry * 0.62, 2, x + rx * 0.7, y - ry * 0.62, 2, p.team, KEEP); r.ell(x + rx * 0.15, y - ry * 0.5, 2.4, 2.4, '#ffd24a', KEEP); }
  else { r.ell(x, y, rx * 0.86, ry * 0.68, p.team, { nohue: 1, over: 1 }); r.cap(x - rx * 0.3, y - ry * 0.1, 1.6, x + rx * 0.32, y - ry * 0.1, 1.6, '#e9edf5', { ...FLAT }); r.ell(x + rx * 0.3, y - ry * 0.1, 1.2, 1.2, (p.t * 3 | 0) % 2 ? '#8dff5a' : '#3fae2a', FLAT); }
}

// ---------- body plans ----------
const step = (p, o) => p.walk == null ? [0, 0] : [C(p.walk + o) * 3, max(0, S(p.walk + o)) * 3.2];

function biped(r, p, s) {
  const b = S(p.t * 3) * 0.7, [by, bw, bh] = s.body, [hx, hy, hw, hh] = s.head, Y = by + b * 0.5, HY = hy + b, k = bw / 14;
  if (s.back) s.back(r, p, b);
  cape(r, p, -2 * k, Y - bh * 0.8, k * 1.05);
  const [lx, lw, lh, fc] = s.leg;
  const leg = (x, o, c) => { const [dx, up] = step(p, o); r.cap(x, by + bh * 0.45, lw, x + dx * 0.7, -lh - up, lw * 0.85, c, s.shade); r.ell(x + dx + lw * 0.35, -lh * 0.8 - up, lw * 1.2, lh * 0.85, fc || c); };
  const [ax, ay, ar, al, hc] = s.arm, geared = p.gear, aa = p.arm || 0;
  // far arm holds the weapon out in front
  const g1 = geared ? 0.3 - max(0, -aa) * 1.2 + max(0, aa) * 0.3 : p.up ? -0.9 - S(p.t * 14) * 0.25 : 1.15 + S(p.t * 3) * 0.06 - (p.walk == null ? 0 : C(p.walk) * 0.35);
  const h1 = [ax + C(g1) * al, ay + b + S(g1) * al];
  leg(lx, PI, s.c);
  if (!geared) r.cap(ax, ay + b, ar, h1[0], h1[1], ar * 0.95, s.c), hc && r.ell(h1[0], h1[1], ar * 1.25, ar * 1.2, hc);
  r.ell(0, Y, bw, bh, s.c);
  if (s.c2) r.ell(bw * 0.22, Y + bh * 0.14, bw * 0.68, bh * 0.74, s.c2, SOFT);
  if (s.marks) s.marks(r, p, Y);
  if (geared) chest(r, p, bw * 0.12, Y - bh * 0.1, bw, bh);
  leg(-lx, 0, s.c);
  if (s.neck) r.cap(0, Y - bh * 0.6, s.neck, hx * 0.7, HY + hh * 0.4, s.neck * 0.9, s.c);
  if (s.behindHead) s.behindHead(r, p, hx, HY);
  r.ell(hx, HY, hw, hh, s.hc || s.c);
  if (s.snout) r.ell(hx + s.snout[0], HY + s.snout[1], s.snout[2], s.snout[3], s.c2 || s.c, s.snoutLine ? undefined : SOFT);
  if (s.onHead) s.onHead(r, p, hx, HY);
  face(r, p, hx + s.face.x, HY + s.face.y, s.face);
  if (geared) helm(r, p, hx, HY, hw, hh);
  if (geared) { r.cap(ax, ay + b, ar, h1[0], h1[1], ar * 0.9, s.c); weapon(r, p, h1[0], h1[1], s.wk || 1); r.ell(h1[0], h1[1], ar * 1.2, ar * 1.15, hc || s.c); }
  const g2 = p.guard ? 0.1 : p.up ? PI + 0.9 + S(p.t * 14) * 0.25 : 1.75 + (p.walk == null ? 0 : C(p.walk) * 0.35), h2 = [-ax + C(g2) * al * (p.guard ? 1.5 : 1), ay + b + S(g2) * al];
  r.cap(-ax, ay + b, ar, h2[0], h2[1], ar * 0.95, s.c); r.ell(h2[0], h2[1], ar * 1.2, ar * 1.15, hc || s.c);
  if (geared === 'warrior') shield(r, p, h2[0] + 1, h2[1], (s.wk || 1) * 0.95);
  if (s.front) s.front(r, p, b);
  return { head: r.at(hx, HY - hh), mouth: r.at(hx + s.face.x, HY + s.face.y + (s.face.my || 5)), hand: r.at(...h1), top: hy - hh };
}

function quad(r, p, s) {
  const b = S(p.t * 3) * 0.6, [by, bw, bh] = s.body, [hx, hy, hw, hh] = s.head, Y = by + b * 0.4, HY = hy + b, k = hw / 12;
  if (s.back) s.back(r, p, b);
  const [xb, xf, lw, fc] = s.legs;
  const leg = (x, o, c, far) => { const [dx, up] = step(p, o); r.cap(x, by + bh * 0.3, lw * 1.15, x + dx, -lw * 0.8 - up, lw * 0.9, c); r.ell(x + dx + lw * 0.3, -lw * 0.6 - up, lw * 1.05, lw * 0.75, fc || c); };
  leg(xb + 5, PI, s.cf || s.c); leg(xf + 4, 0, s.cf || s.c);
  cape(r, p, -bw * 0.1, Y - bh * 0.95, bw / 20);
  r.ell(0, Y, bw, bh, s.c);
  if (s.c2) r.ell(bw * 0.12, Y + bh * 0.52, bw * 0.75, bh * 0.45, s.c2, SOFT);
  if (s.marks) s.marks(r, p, Y);
  if (p.gear && p.gear !== 'wizard') chest(r, p, bw * 0.15, Y - bh * 0.15, bw * 0.75, bh);
  if (p.gear === 'wizard') cape(r, p, -bw * 0.05, Y - bh * 0.95, bw / 30);
  leg(xb, 0, s.c); leg(xf, PI, s.c);
  if (s.neck) r.cap(xf - 1, Y - bh * 0.2, s.neck[0], hx - hw * 0.15, HY + hh * 0.4, s.neck[1], s.c);
  if (s.mane) s.mane(r, p, hx, HY, Y);
  if (s.behindHead) s.behindHead(r, p, hx, HY);
  r.ell(hx, HY, hw, hh, s.hc || s.c);
  if (s.snout) r.ell(hx + s.snout[0], HY + s.snout[1], s.snout[2], s.snout[3], s.snout[4] || s.c2 || s.c, s.snoutLine ? undefined : SOFT);
  if (s.onHead) s.onHead(r, p, hx, HY);
  face(r, p, hx + s.face.x, HY + s.face.y, s.face);
  if (p.gear) helm(r, p, hx, HY, hw, hh);
  if (s.front) s.front(r, p, b);
  const w = [hx + hw + 6 * k + max(0, p.arm || 0) * 5, Y - 2 + S(p.t * 4) * 1.5]; // four-legged beasts float their weapon
  if (p.gear) { weapon(r, p, w[0], w[1], (s.wk || 1) * 0.95); if (p.gear === 'warrior' && p.guard) shield(r, p, w[0] - 3, w[1], s.wk || 1); }
  return { head: r.at(hx, HY - hh), mouth: r.at(hx + s.face.x + 2, HY + s.face.y + (s.face.my || 5)), hand: r.at(...w), top: hy - hh };
}

function blob(r, p, s) { // round, stubby feet, all head
  const b = S(p.t * 3.4) * 0.8, [y, w, h] = s.body, Y = y + b * 0.5;
  if (s.back) s.back(r, p, Y);
  const f = (x, o) => { const [dx, up] = step(p, o); r.ell(x + dx * 0.6, -2 - up * 0.7, w * 0.3, 2.6, s.foot || s.c); };
  if (!s.nofeet) { f(-w * 0.42, 0); f(w * 0.5, PI); }
  cape(r, p, -1, Y - h * 0.4, w / 15);
  r.ell(0, Y, w, h, s.c);
  if (s.c2) r.ell(w * 0.15, Y + h * 0.45, w * 0.6, h * 0.45, s.c2, SOFT);
  if (s.marks) s.marks(r, p, Y);
  if (s.onHead) s.onHead(r, p, 0, Y);
  face(r, p, w * 0.18 + (s.face.x || 0), Y + (s.face.y || 0), s.face);
  if (p.gear) helm(r, p, 0, Y - h * 0.05, w * 0.95, h * 0.95);
  if (s.front) s.front(r, p, Y);
  const wpt = [w + 6 + max(0, p.arm || 0) * 5, Y + 2 + S(p.t * 4) * 1.5];
  if (p.gear) { weapon(r, p, wpt[0], wpt[1], s.wk || 0.9); if (p.gear === 'warrior') shield(r, p, p.guard ? wpt[0] - 4 : -w * 0.7, Y + h * 0.3, (s.wk || 0.9) * 0.9); }
  return { head: r.at(0, Y - h), mouth: r.at(w * 0.18, Y + (s.face.y || 0) + (s.face.my || 5)), hand: r.at(...wpt), top: y - h };
}

// ---------- everybody ----------
const D = {};
// Babies
D.flick = (r, p) => blob(r, p, { body: [-12, 11.5, 10.5], c: '#ff7043', c2: '#ffd08a', foot: '#e04a2a', wk: 0.7, face: { gap: 4, k: 2.8, my: 4.5, mw: 2.2, y: -0.5 }, back: (r, p, Y) => flame(r, -1, Y - 8, 10, p.t) });
D.bobbud = (r, p) => blob(r, p, { body: [-12, 11, 11], c: '#a9744a', c2: '#e8c99a', foot: '#7a4e30', wk: 0.7, face: { gap: 4, k: 2.8, my: 4.5, mw: 2.2, y: 0 }, back: (r, p, Y) => { const w = S(p.t * 2.5) * 0.15; r.cap(0, Y - 9, 1.3, 0, Y - 16, 1.1, '#6ab04a'); leaf(r, 0, Y - 15.5, -0.5 + w, 11, 4, '#7ed957'); leaf(r, 0, Y - 15.5, PI + 0.5 + w, 10, 4, '#7ed957'); } });
D.twinklet = (r, p) => blob(r, p, { body: [-13, 9.5, 9.5], c: '#8f7bff', foot: '#6a58d8', wk: 0.7, face: { gap: 3.6, k: 2.7, my: 4.2, mw: 2, y: 0.5, iris: '#6fe3ff' }, back: (r, p, Y) => { star(r, 0, Y, 16, '#ffd75a', undefined, S(p.t * 1.5) * 0.12); }, marks: (r, p, Y) => { r.ell(-4, Y - 5, 1.4, 1.2, '#c9bfff', SOFT); } });
// Kids
D.scorchit = (r, p) => biped(r, p, { c: '#ff7a3d', c2: '#ffe0a0', body: [-13, 9, 9.5], leg: [4.5, 3.4, 3, '#e8552a'], arm: [7, -16, 2.4, 6], head: [2, -28, 11.5, 10], snout: [5, 4, 6.5, 4.6], wk: 0.75, face: { x: 3.5, y: -1.5, gap: 4.6, k: 2.9, my: 5.8, mw: 2.6, mx: 1.5 }, back: (r, p) => { const w = S(p.t * 3) * 1.5; r.cap(-5, -8, 4, -14, -7, 2.6, '#ff7a3d'); r.cap(-14, -7, 2.6, -18, -13 + w, 1.8, '#ff7a3d', { same: 1 }); flame(r, -18, -14 + w, 6, p.t); }, behindHead: (r, p, x, y) => { horn(r, x - 5, y - 7, -4, -7, 2.2); horn(r, x + 4, y - 8, 1, -7, 2.2); }, onHead: (r, p, x, y) => r.ell(x - 5, y - 6, 2, 1.4, '#e8552a', SOFT) });
D.sproutle = (r, p) => biped(r, p, { c: '#8fd45a', c2: '#f3f0b4', body: [-13, 9.5, 9.5], leg: [4.8, 3.5, 3, '#6cb040'], arm: [7.5, -16, 2.4, 6], head: [2.5, -28, 11, 10], wk: 0.75, face: { x: 2.5, y: 0, gap: 4.8, k: 2.9, my: 4.8, mw: 2.6 }, back: r => { r.ell(-6, -15, 9, 10.5, '#9a6a3c'); r.ell(-9, -18, 3, 3, '#c08c52', SOFT); r.ell(-9, -11, 2.4, 2.4, '#c08c52', SOFT); mush(r, -11, -23, 5); }, behindHead: (r, p, x, y) => { const w = S(p.t * 2.4) * 0.14; leaf(r, x, y - 8, -1.1 + w, 11, 3.6, '#58b848'); leaf(r, x, y - 8, -2.1 + w, 12, 3.6, '#58b848'); leaf(r, x, y - 8, -1.6 + w, 13, 3.4, '#7ed957'); } });
D.orbeep = (r, p) => biped(r, p, { c: '#59c9e8', c2: '#d5f7ff', body: [-12, 8, 8.5], leg: [4, 3, 3, '#3a94c4'], arm: [6.5, -15, 2.1, 6.5], head: [1.5, -28, 12.5, 11], wk: 0.75, face: { x: 2, y: -1, one: 1, gap: 6, k: 5.4, my: 7.6, mw: 2.6, iris: '#ffb03a' }, behindHead: (r, p, x, y) => { const w = S(p.t * 3) * 1.5; r.cap(x - 5, y - 8, 1.2, x - 8 + w, y - 17, 1, '#59c9e8'); r.ell(x - 8 + w, y - 18, 2.4, 2.4, '#ffd75a'); r.cap(x + 4, y - 9, 1.2, x + 7 + w, y - 17, 1, '#59c9e8'); r.ell(x + 7 + w, y - 18, 2.4, 2.4, '#ffd75a'); }, front: (r, p, b) => { const a = S(p.t * 2) * 1; if (!p.gear) { r.cap(-9, -10 + a, 1.3, 9, -12 + a, 1.3, '#ffd75a'); } } });
// Teens
D.blazehorn = (r, p) => quad(r, p, { c: '#e8503a', cf: '#c23c30', c2: '#ffcf8a', body: [-18, 16, 11], legs: [-9, 8, 4, '#8a2a2a'], head: [15, -29, 11, 10], neck: [8, 7], snout: [5, 4, 7, 5], wk: 0.9, face: { x: 3, y: -1.5, gap: 4.4, k: 2.7, my: 5.6, mw: 2.8, mx: 2, cheek: 0, iris: '#ffc23a' }, back: (r, p) => { const w = S(p.t * 3) * 2; r.cap(-13, -20, 4.5, -24, -23 + w, 2.6, '#e8503a'); r.cap(-24, -23 + w, 2.6, -29, -31 + w, 1.4, '#e8503a', { same: 1 }); flame(r, -29, -31 + w, 6, p.t); }, marks: (r, p, Y) => { for (let i = 0; i < 4; i++) r.poly([[-12 + i * 6, Y - 9], [-10 + i * 6, Y - 16], [-6 + i * 6, Y - 9]], '#ffb03a'); }, behindHead: (r, p, x, y) => { horn(r, x + 3, y - 6, 9, -12, 3); horn(r, x - 5, y - 6, 2, -14, 3.2); }, onHead: (r, p, x, y) => { r.ell(x + 10, y + 3, 1, 0.9, INK, FLAT); } });
D.cindertail = (r, p) => quad(r, p, { c: '#ff9a3d', cf: '#de7424', c2: '#fff0d2', body: [-17, 14, 8.5], legs: [-8, 8, 3, '#6b3030'], head: [14, -27, 10, 9], neck: [6, 6], snout: [5.5, 3.6, 6, 4.2], wk: 0.85, face: { x: 2.5, y: -1.2, gap: 4.2, k: 2.6, my: 4.6, mw: 2.2, mx: 3, cheek: 0, iris: '#59e0a0' }, back: (r, p) => { const w = S(p.t * 3.2) * 2.5; r.cap(-11, -18, 3.5, -21, -25 + w, 6, '#ff9a3d'); r.cap(-21, -25 + w, 6, -23, -36 + w, 4, '#ff9a3d', { same: 1 }); flame(r, -23, -36 + w, 8, p.t, '#ff5a3a'); }, behindHead: (r, p, x, y) => { r.poly([[x - 2, y - 6], [x + 1, y - 19], [x + 7, y - 7]], '#de7424'); r.poly([[x - 9, y - 4], [x - 9, y - 19], [x - 1, y - 8]], '#ff9a3d'); r.poly([[x - 7, y - 7], [x - 7.4, y - 15], [x - 3, y - 8]], '#6b3030', { soft: 1 }); }, onHead: (r, p, x, y) => r.ell(x + 10.5, y + 2, 1.4, 1.2, INK, FLAT) });
D.thornox = (r, p) => quad(r, p, { c: '#7d9c4a', cf: '#5f7c38', c2: '#d8c68a', body: [-18, 17, 11.5], legs: [-10, 9, 4.2, '#5a3d28'], head: [17, -25, 10.5, 9.5], neck: [9, 7], snout: [5, 4.5, 7, 4.8, '#e2b98a'], wk: 0.9, face: { x: 2, y: -2, gap: 4.4, k: 2.5, my: 6.2, mw: 2.6, mx: 3, cheek: 0, iris: '#ffdf5a' }, back: (r, p) => { const w = S(p.t * 3) * 2; r.cap(-15, -21, 2, -24, -15 + w, 1.4, '#7d9c4a'); leaf(r, -23, -15 + w, 2.2, 8, 3, '#58b848'); }, marks: (r, p, Y) => { r.ell(-3, Y - 8, 13, 5, '#4f9a3e'); for (let i = 0; i < 3; i++) horn(r, -11 + i * 8, Y - 10, -2, -8, 2, '#8a5a34'); r.ell(4, Y - 11, 1.6, 1.6, '#ff9ac0', FLAT); }, behindHead: (r, p, x, y) => { r.cap(x + 4, y - 5, 2.6, x + 13, y - 9, 2.2, '#8a5a34'); r.cap(x + 13, y - 9, 2.2, x + 15, y - 17, 0.9, '#8a5a34', { same: 1 }); r.cap(x - 6, y - 5, 3, x - 11, y - 11, 2.4, '#8a5a34'); r.cap(x - 11, y - 11, 2.4, x - 7, y - 19, 0.9, '#8a5a34', { same: 1 }); }, onHead: (r, p, x, y) => { r.ell(x + 7.5, y + 3, 0.9, 0.9, INK, FLAT); r.ell(x + 10.5, y + 3, 0.9, 0.9, INK, FLAT); } });
D.flitterfern = (r, p) => {
  const h = S(p.t * 4) * 2, f = S(p.t * 16) * 0.35;
  r.turn(0, 0, 0, () => 0);
  const q = -9 + h, wing = (x, d, far) => { leaf(r, x, -24 + q, -PI / 2 + d * (0.75 + f), 24, 8, far ? '#5cbf6a' : '#8fe37a'); leaf(r, x, -20 + q, -PI / 2 + d * (1.75 + f * 0.7), 16, 6, far ? '#e8a03a' : '#ffc95a'); };
  wing(3, 1, 1); wing(-3, -1, 0);
  cape(r, p, -2, -24 + q, 0.7);
  for (let i = 3; i >= 0; i--) r.ell(-1 - i * 1.5, -17 + i * 4 + q, 6 - i * 1, 4.6 - i * 0.5, i % 2 ? '#c9e8a0' : '#f3f0b4', { same: 0 });
  if (p.gear && p.gear !== 'wizard') chest(r, p, 0, -18 + q, 8, 7);
  const w = S(p.t * 5) * 1.5; r.cap(3, -38 + q, 0.9, 9, -47 + q + w, 0.8, '#5f7c38'); r.ell(9, -48 + q + w, 2.2, 2.2, '#ff9ac0'); r.cap(-3, -38 + q, 0.9, -8, -47 + q + w, 0.8, '#5f7c38'); r.ell(-8, -48 + q + w, 2.2, 2.2, '#ff9ac0');
  r.ell(1, -30 + q, 11, 10, '#fff3cf'); r.ell(-3, -37 + q, 5, 3, '#8fe37a', SOFT);
  face(r, p, 3, -30 + q, { gap: 4.8, k: 3.1, my: 5, mw: 2.4, iris: '#6adf8a' });
  if (p.gear) { helm(r, p, 1, -30 + q, 11, 10); weapon(r, p, 16 + max(0, p.arm || 0) * 5, -20 + q, 0.85); if (p.gear === 'warrior') shield(r, p, p.guard ? 13 : -10, -17 + q, 0.75); }
  return { head: r.at(1, -40 + q), mouth: r.at(3, -25 + q), hand: r.at(16, -20 + q), top: -49 };
};
D.gizmutt = (r, p) => quad(r, p, { c: '#b9c6dc', cf: '#8d9bb8', c2: '#5fd4f0', body: [-17, 14, 9], legs: [-8, 8, 3.2, '#4b5570'], head: [14, -28, 11, 9.5], neck: [5, 5], snout: [6.5, 4, 6, 4.6, '#e9f0fa'], wk: 0.85, face: { x: 2, y: -2, gap: 4.4, k: 2.7, my: 5.8, mw: 2.4, mx: 4, cheek: 0, iris: '#5affc8' }, back: (r, p) => { const w = S(p.t * 10) * 2; r.cap(-12, -20, 1.6, -20, -28, 1.3, '#4b5570'); r.ell(-20 + w * 0.4, -30, 3, 3, (p.t * 2 | 0) % 2 ? '#ff5a4a' : '#ffa08a', GLOW); }, marks: (r, p, Y) => { r.cap(-5, Y - 7, 0.6, -5, Y + 7, 0.6, '#6a7896', FLAT); r.ell(-9, Y - 3, 1.2, 1.2, '#6a7896', FLAT); r.ell(-9, Y + 2, 1.2, 1.2, '#6a7896', FLAT); r.cap(1, Y - 2, 1.6, 6, Y - 2, 1.6, '#ff8a2a', SOFT); }, behindHead: (r, p, x, y) => { r.poly([[x + 1, y - 7], [x + 5, y - 15], [x + 9, y - 13], [x + 8, y - 5]], '#8d9bb8'); r.poly([[x - 10, y - 4], [x - 11, y - 14], [x - 6, y - 16], [x - 2, y - 7]], '#ff8a2a'); }, onHead: (r, p, x, y) => { r.ell(x + 12, y + 2, 1.7, 1.4, INK, FLAT); r.ell(x - 7, y + 3, 1.6, 1.6, '#6a7896', FLAT); } });
D.nebbit = (r, p) => biped(r, p, { c: '#a88cff', c2: '#f0e6ff', body: [-15, 9.5, 10.5], leg: [5, 4.2, 3.4, '#f0e6ff'], arm: [7.5, -20, 2.4, 7, '#f0e6ff'], head: [2, -33, 11, 10], wk: 0.85, face: { x: 3, y: 0, gap: 4.8, k: 3, my: 5, mw: 2.2, iris: '#ff8ad8' }, back: r => star(r, -10, -11, 5.5, '#ffe37a'), behindHead: (r, p, x, y) => { const w = S(p.t * 2.6) * 2; r.cap(x + 4, y - 7, 3.2, x + 9 + w, y - 26, 3.6, '#8a6fe0'); r.cap(x - 4, y - 7, 3.4, x - 7 + w, y - 27, 3.8, '#a88cff'); r.cap(x - 4.4, y - 11, 1.2, x - 7 + w, y - 26, 1.8, '#ffb0e4', { soft: 1 }); }, onHead: (r, p, x, y) => star(r, x + 0.5, y - 6, 3, '#ffe37a', FLAT), marks: (r, p, Y) => { r.ell(-6, Y - 4, 1, 1, '#ffffff', FLAT); r.ell(-7, Y + 3, 0.9, 0.9, '#ffffff', FLAT); } });
function gloop(r, p, s) {
  const w = i => S(p.t * 2.6 + i) * 1.2, h = s.h, W = s.w, Y = -h * 0.52;
  if (s.back) s.back(r, p);
  r.ell(0, -4, W * 1.12, 5, s.c); r.ell(-W * 0.85 + w(1), -3, 5, 3.4, s.c, { same: 1 }); r.ell(W * 0.95 + w(2), -3, 4.4, 3, s.c, { same: 1 });
  r.ell(-W * 0.3, Y - h * 0.28 + w(3) * 0.5, W * 0.55, h * 0.3, s.c, { same: 1 });
  r.ell(0, Y, W * (1 + S(p.t * 3) * 0.015), h * 0.5 + w(0) * 0.5, s.c, { same: 1 });
  for (const [x, y, q] of [[-0.55, 0.12, 2], [-0.35, 0.3, 1.4], [0.62, 0.22, 1.8], [-0.7, -0.1, 1.2]]) r.ell(x * W, Y + y * h + w(x * 9) * 0.4, q, q, s.c2, SOFT);
  if (s.marks) s.marks(r, p, Y);
  if (p.gear) chest(r, { ...p }, 2, Y + h * 0.22, W * 0.62, h * 0.24);
  face(r, p, W * 0.16, Y - h * 0.12, s.face);
  if (s.hat && !p.gear) s.hat(r, p);
  if (p.gear) helm(r, p, -W * 0.12, Y - h * 0.16, W * 0.72, h * 0.36);
  const hand = [W + 6 + max(0, p.arm || 0) * 6, Y - 1 + S(p.t * 4)];
  r.cap(W * 0.75, Y + h * 0.05, 3.4, hand[0], hand[1], 2.8, s.c);
  if (p.gear) { weapon(r, p, hand[0], hand[1], s.wk); if (p.gear === 'warrior') shield(r, p, p.guard ? W * 0.9 : -W * 0.8, Y + 5, s.wk); }
  if (s.front) s.front(r, p);
  return { head: r.at(0, -h), mouth: r.at(W * 0.16, Y - h * 0.12 + (s.face.my || 6)), hand: r.at(...hand), top: -h };
}
D.gloopo = (r, p) => gloop(r, p, { w: 17, h: 34, c: '#8fce3f', c2: '#c8f07a', wk: 0.85, face: { gap: 6, k: 3.6, my: 7, mw: 4, iris: '#ffe14a' }, hat: (r, p) => { const w = S(p.t * 2.6) * 0.8; r.cap(-7, -33 + w, 5, -4, -41 + w, 5, '#f4f4f8'); r.cap(-4, -41 + w, 5, 6, -42 + w, 4, '#f4f4f8', { same: 1 }); r.cap(-11, -33 + w, 1.4, -2, -31 + w, 1.4, '#ff5a6a', { soft: 1 }); }, front: r => { r.cap(-16, -10, 0.9, -9, -13, 0.9, '#f6f0dc'); r.poly([[-17, -10], [-21, -13], [-20, -7]], '#f6f0dc'); } });
// Grown-ups
D.infernox = (r, p) => { const f = S(p.t * 4); return biped(r, p, { c: '#d8372f', c2: '#ffc87a', body: [-22, 14, 15], neck: 7, leg: [7.5, 5.6, 4, '#a02430'], arm: [11.5, -30, 3.8, 10, '#a02430'], head: [6, -50, 12, 10], snout: [7, 4, 8.5, 5.6], face: { x: 3.5, y: -2, gap: 4.6, k: 2.8, my: 6.5, mw: 3.6, mx: 4, cheek: 0, iris: '#ffe14a' }, back: (r, p) => { batWing(r, 0, -31, 34, f, '#a02430', '#ff8a3a'); batWing(r, -7, -30, 38, f, '#d8372f', '#ffa84a'); const w = S(p.t * 2.4) * 2; r.cap(-7, -13, 7, -20, -7, 4.5, '#d8372f'); r.cap(-20, -7, 4.5, -30, -13 + w, 2.6, '#d8372f', { same: 1 }); flame(r, -31, -14 + w, 8, p.t); }, behindHead: (r, p, x, y) => { horn(r, x + 1, y - 7, -7, -12, 3); horn(r, x - 6, y - 5, -11, -9, 3.2); }, onHead: (r, p, x, y) => { r.ell(x + 13, y + 2, 1.1, 1, INK, FLAT); r.poly([[x + 9, y + 5], [x + 12, y + 5], [x + 10.5, y + 8]], '#ffffff', FLAT); } }); };
D.solvix = (r, p) => quad(r, p, { c: '#ffb52e', cf: '#e08c1a', c2: '#fff6d8', body: [-24, 16, 9.5], legs: [-10, 9, 3.4, '#fff6d8'], head: [17, -41, 11, 10], neck: [7, 6.5], snout: [6, 3.8, 6.6, 4.6], face: { x: 2.5, y: -1.5, gap: 4.4, k: 2.9, my: 5, mw: 2.4, mx: 3, cheek: 0, iris: '#5ab8ff' }, back: (r, p) => { for (let i = 0; i < 5; i++) { const a = PI + 0.05 + i * 0.36 + S(p.t * 2.2 + i * 0.8) * 0.08, x = -13 + C(a) * 21, y = -27 + S(a) * 21, x2 = -13 + C(a + 0.12) * 32, y2 = -27 + S(a + 0.12) * 32; r.cap(-13, -27, 2.6, x, y, 5, i % 2 ? '#ffb52e' : '#ff8a2a'); r.cap(x, y, 5, x2, y2, 1.4, i % 2 ? '#ffe27a' : '#ffc23a', { soft: 1 }); } }, mane: (r, p, x, y, Y) => { for (let i = 0; i < 3; i++) r.ell(x - 5 - i * 2.5, y + 9 + i * 4, 5.6, 5, '#fff6d8', { same: i > 0 }); }, behindHead: (r, p, x, y) => { r.poly([[x - 1, y - 6], [x + 3, y - 22], [x + 8, y - 6]], '#e08c1a'); r.poly([[x - 10, y - 3], [x - 9, y - 22], [x - 1, y - 8]], '#ffb52e'); r.poly([[x - 7.6, y - 7], [x - 7.6, y - 17], [x - 3.4, y - 8.5]], '#ff6a4a', { soft: 1 }); }, onHead: (r, p, x, y) => { r.ell(x + 12, y + 2, 1.5, 1.2, INK, FLAT); star(r, x + 1, y - 6.5, 3, '#ff5a3a', FLAT); } });
D.magmaul = (r, p) => biped(r, p, { c: '#5b4a5e', c2: '#ff7a2a', body: [-23, 19, 17], leg: [9, 7, 4.6, '#453748'], arm: [17, -30, 6, 11, '#453748'], head: [6, -41, 11.5, 9.5], snout: [5, 4, 7, 4.6], face: { x: 3, y: -1.5, gap: 4.4, k: 2.7, my: 5.6, mw: 3.4, mx: 2, cheek: 0, iris: '#ffd23a' }, back: (r, p) => { for (const [x, y, k] of [[-15, -36, 9], [-7, -42, 10], [-20, -26, 8]]) r.poly([[x - k, y + k * 0.6], [x - k * 0.7, y - k * 0.6], [x, y - k], [x + k * 0.9, y - k * 0.3], [x + k, y + k * 0.7]], '#453748'); flame(r, -9, -47, 8, p.t); flame(r, -18, -38, 6, p.t + 1); }, marks: (r, p, Y) => { const c = (p.t * 2 | 0) % 2 ? '#ffb03a' : '#ff8a2a'; for (const [a, b, d, e] of [[-13, -8, -8, -2], [-8, -2, -13, 5], [-8, -2, -3, 6]]) r.cap(a, Y + b, 0.9, d, Y + e, 0.9, c, FLAT); }, behindHead: (r, p, x, y) => { horn(r, x + 5, y - 6, 6, -8, 3, '#ffb03a'); horn(r, x - 6, y - 6, -5, -8, 3, '#ffb03a'); } });
D.briarback = (r, p) => biped(r, p, { c: '#6b5138', c2: '#c9a26e', body: [-25, 17, 16], leg: [8, 6, 4.4, '#4d3826'], arm: [15.5, -34, 6, 15, '#4d3826'], head: [7, -45, 11, 10], snout: [4, 3.6, 7, 5], face: { x: 3, y: -1.8, gap: 4.2, k: 2.6, my: 5.6, mw: 3.4, mx: 1.5, cheek: 0, iris: '#b8ff5a' }, back: (r, p) => { r.ell(-9, -34, 16, 15, '#4f9a3e'); for (const [x, y, a] of [[-20, -44, -2.4], [-10, -50, -1.9], [-24, -33, -2.9], [-1, -51, -1.5], [-23, -22, 2.9]]) horn(r, x, y, C(a) * 11, S(a) * 11, 3, '#9a6a3c'); mush(r, -15, -43, 5); r.ell(-7, -46, 2.2, 2.2, '#ff9ac0', KEEP); r.ell(-7, -46, 0.9, 0.9, '#ffe14a', FLAT); }, marks: (r, p, Y) => r.ell(-10, Y - 12, 7, 4, '#4f9a3e', SOFT), behindHead: (r, p, x, y) => { r.ell(x - 9, y - 7, 3.6, 3.6, '#6b5138'); r.ell(x + 8, y - 8, 3.2, 3.2, '#6b5138'); }, onHead: (r, p, x, y) => { r.ell(x + 7, y + 1, 1.8, 1.2, INK, FLAT); r.ell(x - 2, y - 8, 7, 3.4, '#4f9a3e', SOFT); } });
D.sylvanix = (r, p) => quad(r, p, { c: '#5fbf9a', cf: '#449a7c', c2: '#e6fbe0', body: [-27, 15, 9], legs: [-9, 9, 2.9, '#3a5a48'], head: [18, -47, 9.5, 8.5], neck: [6, 5], snout: [5.5, 3.6, 6, 4], face: { x: 2, y: -1.2, gap: 4, k: 2.8, my: 4.6, mw: 2, mx: 3, cheek: '#ffb0c8', iris: '#ffdf5a' }, back: (r, p) => { leaf(r, -13, -31, PI + 0.5 + S(p.t * 3) * 0.2, 12, 4, '#8fe37a'); }, marks: (r, p, Y) => { for (const [x, y] of [[-8, -4], [-3, -6], [-9, 1], [3, -5]]) r.ell(x, Y + y, 1.2, 1.2, '#e6fbe0', FLAT); }, mane: (r, p, x, y) => { for (let i = 0; i < 4; i++) leaf(r, x - 6 - i, y + 1 + i * 5, 2.5 + S(p.t * 2.5 + i) * 0.1, 11, 3.4, i % 2 ? '#8fe37a' : '#58b848'); }, behindHead: (r, p, x, y) => { const G = '#ffe89a', h = (sx, sy, k) => { r.cap(sx, sy, 1.7, sx + 4 * k, sy - 9, 1.4, G); r.cap(sx + 4 * k, sy - 9, 1.4, sx + 1 * k, sy - 19, 0.8, G, { same: 1 }); r.cap(sx + 4 * k, sy - 9, 1.2, sx + 11 * k, sy - 14, 0.7, G, { same: 1 }); r.cap(sx + 2 * k, sy - 5, 1.2, sx + 9 * k, sy - 6, 0.7, G, { same: 1 }); }; h(x + 3, y - 6, 1); h(x - 3, y - 6, -1); leaf(r, x - 6, y - 3, -2.6, 9, 3, '#449a7c'); }, onHead: (r, p, x, y) => r.ell(x + 10.5, y + 2, 1.3, 1.1, INK, FLAT) });
D.elderoak = (r, p) => quad(r, p, { c: '#8a9a52', cf: '#6c7a3e', c2: '#e0d6a0', body: [-17, 21, 10], legs: [-13, 12, 5.4, '#6c5a38'], head: [25, -25, 9.5, 8.5], neck: [6, 6], face: { x: 2.5, y: -1, gap: 4, k: 2.6, my: 4.8, mw: 3, mx: 1, iris: '#7adf6a' }, back: (r, p) => { r.cap(-4, -38, 4.5, -5, -52, 3.6, '#7a5234'); const w = S(p.t * 1.6); r.ell(-16 + w, -54, 9, 7, '#4a9a3a'); r.ell(6 + w, -55, 9, 7.5, '#4a9a3a', { same: 1 }); r.ell(-5 + w, -62, 12, 9, '#5cb84a', { same: 1 }); for (const [x, y] of [[-12, -57], [3, -53], [-2, -65], [8, -59]]) r.ell(x + w, y, 1.7, 1.7, '#ff5a4a', FLAT); }, marks: (r, p, Y) => { r.shape(-24, -46, 20, -14, '#a06a3c', undefined, (x, y) => { const u = (x + 3) / 21, v = (y + 17) / 26; return u * u + v * v > 1 || y > -15 ? null : -u * 0.5 - v * 0.85; }); for (const [x, y, k] of [[-13, -25, 4], [-2, -33, 4.6], [8, -25, 4], [-3, -21, 3.4]]) { r.ell(x, y, k, k * 0.85, '#c08c52', SOFT); r.ell(x, y, k * 0.5, k * 0.4, '#8a5a30', SOFT); } r.ell(-12, -37, 5, 2.4, '#6cc04a', SOFT); }, onHead: (r, p, x, y) => { r.ell(x - 1, y - 6.5, 6, 2.6, '#6cc04a', SOFT); } });
D.titanaut = (r, p) => biped(r, p, { c: '#e6ebf5', c2: '#3b6fe0', body: [-26, 15, 14], leg: [7.5, 5.8, 5, '#3b6fe0'], arm: [15, -34, 4.8, 12, '#ff8a2a'], head: [3, -48, 12, 10], hc: '#e6ebf5', face: { x: 3, y: 0, gap: 4.6, k: 2.6, my: 5.5, mw: 2.6, cheek: 0, iris: '#ff5a4a' }, back: (r, p) => { const f = 1 + abs(S(p.t * 20)) * 0.4; r.poly([[-20, -40], [-9, -40], [-9, -20], [-20, -20]], '#6a7896'); if (p.walk != null || p.gear) { r.poly([[-19, -19], [-15, -8 * f], [-11, -19]], '#ffb03a', GLOW); } r.cap(-17, -40, 2.4, -17, -47, 1.6, '#ff8a2a'); }, marks: (r, p, Y) => { r.ell(3, Y - 2, 5, 5, '#ffe14a', { nohue: 1 }); star(r, 3, Y - 2, 3.4, '#ffffff', FLAT); }, front: r => { r.ell(-15, -35, 6.5, 5.6, '#3b6fe0'); r.ell(-16, -36, 1.6, 1.6, '#ffffff', FLAT); }, behindHead: (r, p, x, y) => { r.poly([[x - 11, y - 2], [x - 15, y - 14], [x - 5, y - 9]], '#ff8a2a'); r.poly([[x + 9, y - 5], [x + 15, y - 14], [x + 4, y - 9]], '#ff8a2a'); }, onHead: (r, p, x, y) => { r.poly([[x - 6, y - 5], [x + 11, y - 5], [x + 11, y + 4.5], [x - 6, y + 4.5]], '#8fd8ff', { over: 1 }); r.poly([[x - 2, y - 10], [x + 4, y - 10], [x + 2.4, y - 5], [x - 0.4, y - 5]], '#ff5a4a', { over: 1 }); } });
D.cometail = (r, p) => {
  const t = p.t, h = S(t * 2.4) * 2, pt = i => [16 - i * 5.2 + S(t * 3 + i * 0.7) * (0.5 + i * 0.12) , -40 + h * (1 - i / 10) + S(i * 0.85 + 0.3 - t * 0.6) * 11 + i * 2.4];
  for (let i = 9; i >= 1; i--) { const [a, b] = pt(i), [c, d] = pt(i - 1), k = 8.5 - i * 0.75; if (i === 9) { flame(r, a - 2, b + 2, 9, t, '#5ad8ff', '#ffffff'); } r.cap(a, b, k * 0.92, c, d, k, i % 2 ? '#3f6fe8' : '#5a8cff'); if (i % 2 === 0 && i < 9) star(r, a, b, 2.4, '#ffffff', FLAT); }
  const [x0, y0] = pt(0), x = x0 + 3, y = y0 - 3; cape(r, p, x - 8, y + 6, 0.8);
  r.cap(x - 6, y - 7, 2.6, x - 18, y - 13 + S(t * 4) * 2, 0.8, '#ffd75a'); r.cap(x + 1, y - 9, 2.6, x - 8, y - 19 + S(t * 4 + 1) * 2, 0.8, '#ffd75a');
  r.poly([[x - 9, y - 2], [x - 20, y + 2 + S(t * 4) * 2], [x - 9, y + 6]], '#5ad8ff');
  r.ell(x, y, 11.5, 9.5, '#5a8cff'); r.ell(x + 7, y + 3.5, 7.5, 5, '#d5e6ff', SOFT); r.ell(x + 13, y + 1.5, 1, 0.9, INK, FLAT);
  face(r, p, x + 3, y - 1.6, { gap: 4.6, k: 2.9, my: 5.4, mw: 3, mx: 3.5, cheek: 0, iris: '#ffd75a' });
  const w = [x + 19 + max(0, p.arm || 0) * 5, y + 13 + S(t * 4) * 1.4];
  if (p.gear) { helm(r, p, x, y, 11.5, 9.5); weapon(r, p, w[0], w[1], 0.95); if (p.gear === 'warrior') shield(r, p, p.guard ? w[0] - 4 : x - 8, y + 15, 0.9); }
  return { head: r.at(x, y - 10), mouth: r.at(x + 7, y + 4), hand: r.at(...w), top: -62 };
};
D.satursnail = (r, p) => {
  const t = p.t, b = S(t * 2.5) * 0.7, slide = p.walk == null ? 0 : S(p.walk) * 1.5;
  r.cap(-24 - slide, -3.5, 2, 6, -5, 5, '#ffb8d8'); r.cap(6, -5, 5, 20 + slide, -5, 4.6, '#ffb8d8', { same: 1 }); r.cap(17 + slide, -6, 5, 20, -24 + b, 5, '#ffb8d8', { same: 1 });
  cape(r, p, 8, -30 + b, 0.7);
  r.shape(-38, -44, 26, -8, '#ffe89a', undefined, (x, y) => { const c = C(0.28), s = S(0.28), u = ((x + 6) * c - (y + 26) * s) / 30, v = ((x + 6) * s + (y + 26) * c) / 8, d = u * u + v * v; return d > 1 || d < 0.62 || (v < 0 && abs(u) < 0.62) ? null : -v; });
  r.ell(-6, -26 + b * 0.5, 18, 18, '#8a6fe0'); for (const [y, w, c] of [[-35, 13, '#a88cff'], [-28, 17, '#ff9ad0'], [-20, 16, '#a88cff'], [-13.5, 11, '#ff9ad0']]) r.cap(-6 - w + 2, y + b * 0.5, 1.7, -6 + w - 2, y + 2 + b * 0.5, 1.7, c, SOFT);
  r.ell(-12, -34 + b * 0.5, 3.4, 2.4, '#d8ccff', SOFT);
  r.shape(-38, -44, 26, -8, '#ffe89a', undefined, (x, y) => { const c = C(0.28), s = S(0.28), u = ((x + 6) * c - (y + 26) * s) / 30, v = ((x + 6) * s + (y + 26) * c) / 8, d = u * u + v * v; return d > 1 || d < 0.62 || v < 0.05 ? null : 0.6 - v; });
  const w = S(t * 3) * 1.2, hx = 21, hy = -29 + b; r.cap(hx - 4, hy - 6, 1.4, hx - 7 + w, hy - 17, 1.2, '#ffb8d8'); r.ell(hx - 7 + w, hy - 18, 2.6, 2.6, '#ffe14a'); r.cap(hx + 4, hy - 6, 1.4, hx + 8 + w, hy - 16, 1.2, '#ffb8d8'); r.ell(hx + 8 + w, hy - 17, 2.6, 2.6, '#ffe14a');
  r.ell(hx, hy, 10, 9, '#ffb8d8'); face(r, p, hx + 2.5, hy - 0.5, { gap: 4.4, k: 2.9, my: 5, mw: 2.6, iris: '#8a6fe0', cheek: '#ff7aa8' });
  const h = [hx + 13 + max(0, p.arm || 0) * 5, hy + 12 + S(t * 4) * 1.4];
  if (p.gear) { helm(r, p, hx, hy, 10, 9); weapon(r, p, h[0], h[1], 0.95); if (p.gear === 'warrior') shield(r, p, p.guard ? h[0] - 4 : hx - 6, hy + 15, 0.9); }
  return { head: r.at(hx, hy - 9), mouth: r.at(hx + 3, hy + 4), hand: r.at(...h), top: -48 };
};
const crown = (r, x, y, k, c = '#ffd24a') => { r.poly([[x - 8 * k, y], [x - 9.5 * k, y - 9 * k], [x - 4.5 * k, y - 4.5 * k], [x, y - 11 * k], [x + 4.5 * k, y - 4.5 * k], [x + 9.5 * k, y - 9 * k], [x + 8 * k, y]], c, KEEP); r.ell(x, y - 2.4 * k, 1.5 * k, 1.5 * k, '#ff4a6a', { ...GLOW, soft: 1 }); r.ell(x - 5 * k, y - 2.2 * k, 1.1 * k, 1.1 * k, '#5ad8ff', { ...GLOW, soft: 1 }); r.ell(x + 5 * k, y - 2.2 * k, 1.1 * k, 1.1 * k, '#5ad8ff', { ...GLOW, soft: 1 }); };
D.kinggloop = (r, p) => gloop(r, p, { w: 26, h: 50, c: '#6fae3a', c2: '#b4e06a', wk: 1.05, face: { gap: 8, k: 4.6, my: 10, mw: 6, iris: '#ffb03a' }, hat: (r, p) => crown(r, -8, -48 + S(p.t * 2.6) * 0.8, 1.1), front: r => { r.cap(-24, -14, 1.2, -12, -19, 1.2, '#f6f0dc'); for (let i = 0; i < 3; i++) r.cap(-22 + i * 4, -11.5 - i * 1.6, 0.8, -20.6 + i * 4, -18 - i * 1.6, 0.8, '#f6f0dc', { same: 1 }); r.poly([[-24, -14], [-30, -18], [-29, -9]], '#f6f0dc'); r.ell(15, -9, 4.4, 4, '#d8433a'); r.cap(15, -13, 0.7, 17, -16, 0.7, '#6b4a2a'); } });
D.goldigloop = (r, p) => gloop(r, p, { w: 23, h: 48, c: '#ffc52e', c2: '#fff3b0', wk: 1, face: { gap: 7.4, k: 4.4, my: 9, mw: 5, iris: '#ff7ac8', cheek: '#ff9a6a' }, hat: (r, p) => crown(r, -7, -46 + S(p.t * 2.6) * 0.8, 1, '#ff8ad8'), marks: (r, p, Y) => { r.ell(-12, Y - 12, 3, 5, '#ffffff', SOFT); }, front: (r, p) => { for (let i = 0; i < 4; i++) { const a = p.t * 1.2 + i * PI / 2, z = S(a); if (z > -0.4) star(r, C(a) * 30, -24 + z * 9, 2.6 + z, '#ffffff', GLOW, p.t); } } });
const BOW = ['#ff5a6a', '#ffb03a', '#ffe95a', '#6ae07a', '#5ab8ff', '#b07aff'];
D.prismaria = (r, p) => { const f = S(p.t * 3.4); return quad(r, p, { c: '#fff4fb', cf: '#dccbe8', c2: '#ffd9ee', body: [-26, 16, 10], legs: [-9, 9, 3.4, '#ffd24a'], head: [18, -46, 11, 9.5], neck: [7, 6], snout: [6, 3.8, 6.4, 4.6], face: { x: 2, y: -1.2, gap: 4.4, k: 3.1, my: 5, mw: 2.4, mx: 3, iris: '#b07aff', cheek: '#ff9ac8' }, back: (r, p) => { featherWing(r, 3, -31, 25, f, '#dccbe8', '#c8d8ff'); for (let i = 0; i < 6; i++) r.cap(-14, -30 + i * 1.4, 1.8, -29 - S(p.t * 2 + i * 0.4) * 2, -26 + i * 3.6 + S(p.t * 2.5 + i * 0.5) * 3, 2.2, BOW[i], { nohue: 1 }); }, mane: (r, p, x, y) => { for (let i = 0; i < 6; i++) r.ell(x - 7 - i * 0.8, y - 6 + i * 4.6 + S(p.t * 2.5 + i) * 0.6, 4.6, 3.8, BOW[i], KEEP); }, behindHead: (r, p, x, y) => { r.poly([[x - 8, y - 5], [x - 7, y - 16], [x - 1, y - 8]], '#fff4fb'); r.poly([[x + 2, y - 8], [x + 9, y - 27], [x + 7.5, y - 6]], '#ffd24a', KEEP); }, onHead: (r, p, x, y) => { for (let i = 0; i < 3; i++) r.ell(x - 4 + i * 3, y - 8 + i * 0.4, 2.6, 2.4, BOW[i * 2], KEEP); }, front: (r, p) => { if (!p.gear || p.gear === 'trooper') featherWing(r, -3, -31, 28, f, '#ffffff', '#e0ecff'); } }); };
D.dracosmos = (r, p) => { const f = S(p.t * 3.6); return biped(r, p, { c: '#3a2a7a', c2: '#7a5aff', body: [-24, 14, 15.5], neck: 7.5, leg: [7.5, 5.6, 4.4, '#ffd24a'], arm: [11.5, -32, 3.8, 10, '#ffd24a'], head: [7, -53, 12, 10], snout: [7, 4, 8.6, 5.6], face: { x: 3.5, y: -2, gap: 4.6, k: 3, my: 6.5, mw: 3.6, mx: 4, cheek: 0, iris: '#5affea' }, back: (r, p) => { batWing(r, 0, -33, 36, f, '#ffd24a', '#5a3ac8'); batWing(r, -7, -32, 41, f, '#ffd24a', '#7a4aff'); const w = S(p.t * 2.2) * 2; r.cap(-7, -14, 7, -21, -7, 4.6, '#3a2a7a'); r.cap(-21, -7, 4.6, -31, -14 + w, 2.4, '#3a2a7a', { same: 1 }); star(r, -32, -17 + w, 6.5, '#ffe95a', KEEP, p.t); }, behindHead: (r, p, x, y) => { horn(r, x + 2, y - 7, -3, -15, 3, '#ffd24a'); horn(r, x - 6, y - 5, -12, -11, 3.2, '#ffd24a'); }, marks: (r, p, Y) => { for (const [x, y, i] of [[-9, -6, 0], [-11, 3, 1], [-6, 9, 2], [-5, -10, 3]]) if (S(p.t * 3 + i * 2) > -0.5) r.ell(x, Y + y, 1, 1, '#ffffff', FLAT); }, onHead: (r, p, x, y) => { r.ell(x + 13, y + 2, 1.1, 1, INK, FLAT); star(r, x - 3, y - 6, 3, '#ffe95a', FLAT); } }); };
// Bosses, about half again as big as a grown-up
D.sirclank = (r, p) => biped(r, { ...p, gear: null }, { c: '#aab6cc', c2: 0, body: [-34, 20, 19], leg: [10, 7, 6, '#6a7896'], arm: [20, -45, 6.5, 14, '#6a7896'], head: [4, -66, 15, 15], face: { x: 3, y: 2, gap: 5.6, k: 3.4, my: 9, mw: 0.1, cheek: 0, iris: '#ff5a3a' }, back: (r, p) => { const w = S(p.t * 3) * 3; r.poly([[-8, -50], [12, -50], [16, -14], [-8, -5], [-32 + w, -8], [-22, -34]], '#c22f3f', KEEP); }, marks: (r, p, Y) => { r.cap(2, Y - 14, 1, 2, Y + 14, 1, '#7a87a2', FLAT); star(r, 3, Y - 2, 8, '#ffd24a', { over: 1 }); r.cap(-18, Y + 14, 2.4, 18, Y + 14, 2.4, '#7a4a2c', { over: 1 }); }, behindHead: (r, p, x, y) => { for (let i = 0; i < 5; i++) r.cap(x - i * 3, y - 14, 3, x - 6 - i * 5, y - 25 + i * 4 + S(p.t * 4 + i) * 1.2, 3.4, '#e8433c', { same: i > 0 }); }, onHead: (r, p, x, y) => { r.poly([[x - 7, y - 3], [x + 15, y - 3], [x + 15, y + 6], [x - 7, y + 6]], '#241a34', { over: 1, flat: 1 }); r.cap(x + 4, y - 14, 1.4, x + 5, y - 4, 1.4, '#ffd24a', { over: 1 }); for (let i = 0; i < 4; i++) r.cap(x - 2 + i * 4, y + 9, 0.8, x - 2 + i * 4, y + 12, 0.8, '#59657e', FLAT); }, front: (r, p, b) => { const g = -1.0 + (p.arm || 0) * 1.3, x = 33, y = -40 + b, u = C(g), v = S(g); r.cap(x - u * 6, y - v * 6, 2, x + u * 5, y + v * 5, 2, '#7a4a2c'); r.cap(x + u * 7, y + v * 7, 4.4, x + u * 42, y + v * 42, 2.2, '#e9f0fa'); r.cap(x + u * 9, y + v * 9, 1, x + u * 38, y + v * 38, 0.8, '#ff9a5a', { soft: 1, flat: 1 }); r.cap(x + u * 6 - v * 8, y + v * 6 + u * 8, 2.4, x + u * 6 + v * 8, y + v * 6 - u * 8, 2.4, '#ffd24a'); r.ell(-21, -47 + b, 9, 8, '#c3cede'); r.ell(21, -47 + b, 7, 7, '#c3cede'); } });
D.grumblewood = (r, p) => { const t = p.t, b = S(t * 2) * 1; r.ell(-22 + b, -76, 15, 11, '#3f8a3a'); r.ell(20 + b, -77, 15, 12, '#3f8a3a', { same: 1 }); r.ell(-2 + b, -86, 21, 13, '#56a848', { same: 1 }); for (const [x, y] of [[-20, -80], [-6, -92], [12, -88], [22, -76], [2, -80]]) r.ell(x + b, y, 2.2, 2.2, '#c86bff', { ...GLOW, soft: 1 });
  for (const [x, l] of [[-15, -26], [-5, -10], [8, 14], [17, 28]]) r.cap(x, -12, 6, l, -3, 3, '#5f4230');
  r.cap(0, -14, 17, 0, -58, 14, '#7a5640'); r.cap(-15, -48, 5, -30, -36 + b, 4, '#7a5640'); r.cap(-30, -36 + b, 4, -34, -24 + b, 2.4, '#7a5640', { same: 1 });
  const aa = p.arm || 0, hx = 30 + aa * 8, hy = -44 - aa * 8 + b; r.cap(13, -48, 5, hx, hy, 4, '#7a5640'); r.cap(hx - 2, hy + 18, 2, hx + 3, hy - 16, 2, '#5f4230'); r.ell(hx + 3, hy - 21, 6 + S(t * 6) * 0.5, 6, '#b04aff'); r.ell(hx + 1, hy - 23, 1.8, 1.8, '#ffffff', { ...GLOW, soft: 1 });
  r.ell(5, -48, 5.4, 5.4, '#2a1a24', FLAT); r.ell(-8, -48, 5.4, 5.4, '#2a1a24', FLAT); const m = p.eyes === 'x' || p.eyes === 'shut'; for (const x of [5, -8]) if (m) eye(r, x, -48, 3, { ...p }, 0, 1); else { r.ell(x + 1, -47, 2.6, 3, '#ffe14a', FLAT); r.ell(x + 1.6, -47, 1, 1.6, INK, FLAT); } r.cap(-14, -57, 1.5, -4, -53, 1.5, '#4d3524', FLAT); r.cap(11, -57, 1.5, 2, -53, 1.5, '#4d3524', FLAT);
  r.cap(-1, -46, 2.6, 2, -39, 3.2, '#8f6a50', SOFT); const o = max(0.25, p.mouth || 0); r.ell(0, -29, 9, 5 * o + 1.5, '#2a1a24', FLAT); r.poly([[-5, -31], [-1, -31], [-3, -27]], '#f0e0b0', FLAT); r.poly([[2, -31], [6, -31], [4, -27]], '#f0e0b0', FLAT); mush(r, -15, -20, 6); mush(r, 14, -14, 5, '#c86bff');
  return { head: r.at(0, -92), mouth: r.at(0, -29), hand: r.at(hx + 3, hy - 21), top: -98 }; };
const gem = (r, x, y, dx, dy, w, c) => { const L = Math.hypot(dx, dy), u = dx / L, v = dy / L; r.poly([[x - v * w, y + u * w], [x + dx * 0.72 - v * w * 0.9, y + dy * 0.72 + u * w * 0.9], [x + dx, y + dy], [x + dx * 0.72 + v * w * 0.9, y + dy * 0.72 - u * w * 0.9], [x + v * w, y - u * w]], c); r.cap(x - v * w * 0.35, y + u * w * 0.35, 0.7, x + dx * 0.75 - v * w * 0.3, y + dy * 0.75 + u * w * 0.3, 0.7, '#f2ffff', { soft: 1, flat: 1, over: 1 }); };
D.shardback = (r, p) => biped(r, { ...p, gear: null }, { c: '#59627e', c2: 0, body: [-34, 22, 19], leg: [11, 8, 6, '#434a62'], arm: [23, -44, 8, 15, '#39d0d8'], head: [8, -58, 13, 11], face: { x: 3, y: -1, gap: 5, k: 3.2, my: 6.5, mw: 4, cheek: 0, iris: '#5affea' }, back: (r, p) => { const c = ['#39d0d8', '#b06aff', '#5ab8ff']; for (const [x, y, dx, dy, w, i] of [[-6, -48, 0, -40, 6, 0], [-16, -44, -14, -34, 6, 1], [-22, -34, -24, -18, 5.5, 2], [6, -50, 9, -28, 5, 2], [-22, -24, -20, -2, 5, 0]]) gem(r, x, y, dx, dy, w, c[i]); }, marks: (r, p, Y) => { gem(r, 4, Y + 10, 0, -20, 5.5, '#b06aff'); for (const [x, y] of [[-12, -6], [-14, 6], [15, 8]]) r.poly([[x - 3, Y + y], [x, Y + y - 4], [x + 3, Y + y], [x, Y + y + 3]], '#7a86a8', SOFT); }, onHead: (r, p, x, y) => { gem(r, x - 3, y - 8, -3, -12, 3.4, '#39d0d8'); gem(r, x + 4, y - 8, 4, -10, 3, '#b06aff'); } });
D.glitch9 = (r, p) => { const t = p.t, h = S(t * 3) * 2 - 8, j = (t * 7 | 0) % 11 === 0 ? 3 : 0, aa = p.arm || 0;
  r.poly([[-8, -14 + h], [0, -2 + abs(S(t * 22)) * 4 + h], [8, -14 + h]], '#5ad8ff', GLOW); r.ell(0, -18 + h, 14, 6, '#454e68');
  r.cap(-24, -44 + h, 3.4, -36, -30 + h, 3, '#6a7896'); r.ell(-38, -26 + h, 6, 6, '#ff5a4a'); r.poly([[-43, -24 + h], [-37, -26 + h], [-35, -17 + h], [-40, -18 + h]], '#ffb0a0');
  r.poly([[-24, -58 + h], [26, -58 + h], [22, -20 + h], [-20, -20 + h]], '#d8dfec'); r.poly([[-18 + j, -53 + h], [21 + j, -53 + h], [19 + j, -32 + h], [-16 + j, -32 + h]], '#182038', { over: 1, flat: 1 });
  const c = p.eyes === 'x' ? '#7a86a8' : '#ff4a5a', e = p.eyes === 'x'; for (const x of [-7, 10]) if (e) { r.cap(x - 3 + j, -48 + h, 1, x + 3 + j, -42 + h, 1, c, FLAT); r.cap(x + 3 + j, -48 + h, 1, x - 3 + j, -42 + h, 1, c, FLAT); } else r.poly([[x - 4 + j, (x < 0 ? -49 : -46) + h], [x + 4 + j, (x < 0 ? -46 : -49) + h], [x + 4 + j, -41 + h], [x - 4 + j, -41 + h]], c, FLAT);
  for (let i = 0; i < 6; i++) r.cap(-8 + i * 4 + j, -36 + h, 0.9, -8 + i * 4 + j, -36 + h - ((p.mouth || 0) * 4 + 1.5) * abs(S(t * 9 + i * 2)), 0.9, c, FLAT);
  for (let i = 0; i < 3; i++) r.ell(-10 + i * 8, -26 + h, 2, 2, ['#8dff5a', '#ffd24a', '#5ad8ff'][(i + (t * 3 | 0)) % 3], FLAT);
  r.cap(-8, -58 + h, 1.4, -12, -74 + h, 1.1, '#6a7896'); r.ell(-12, -76 + h, 3.4, 3.4, (t * 4 | 0) % 2 ? '#ff5a4a' : '#ffb0a0', GLOW); r.poly([[8, -58 + h], [24, -58 + h], [20, -66 + h], [12, -66 + h]], '#ff8a2a');
  r.cap(24, -44 + h, 4, 32, -40 + h, 4, '#6a7896'); r.poly([[30, -48 + h], [46 + aa * 5, -47 + h], [46 + aa * 5, -33 + h], [30, -32 + h]], '#454e68'); r.ell(47 + aa * 5, -40 + h, 4, 7, '#8dff5a', KEEP);
  return { head: r.at(0, -66 + h), mouth: r.at(3, -36 + h), hand: r.at(48, -40 + h), top: -84 }; };
D.jetscale = (r, p) => { const f = S(p.t * 5), up = p.walk == null ? S(p.t * 2.4) * 2 : 0; return biped(r, { ...p, gear: null }, { c: '#2f9a8a', c2: '#ffe0a0', body: [-34, 19, 20], neck: 10, leg: [10, 7.5, 6, '#1f6a68'], arm: [16, -46, 5.4, 14, '#1f6a68'], head: [11, -72, 16, 13], snout: [9, 5, 11, 7.4], face: { x: 4, y: -3, gap: 6, k: 3.8, my: 9, mw: 5, mx: 5, cheek: 0, iris: '#ffb03a' }, back: (r, p) => { batWing(r, 2, -46, 46, f, '#1f6a68', '#ff7a4a'); const w = S(p.t * 2) * 3; r.cap(-9, -18, 9, -28, -9, 6, '#2f9a8a'); r.cap(-28, -9, 6, -42, -18 + w, 2.6, '#2f9a8a', { same: 1 }); r.poly([[-42, -14 + w], [-52, -22 + w], [-40, -28 + w]], '#ff7a4a'); batWing(r, -8, -46, 50, f, '#2f9a8a', '#ff9a5a'); for (const x of [-29, -17]) { r.poly([[x - 5, -26], [x, -8 - abs(S(p.t * 21 + x)) * 7 + 0], [x + 5, -26]], '#ffb03a', GLOW); r.cap(x, -31, 6.4, x, -53, 6.4, '#e6ebf5'); r.poly([[x - 6, -57], [x, -70], [x + 6, -57]], '#e8433c'); r.cap(x - 5, -40, 1.6, x + 5, -40, 1.6, '#e8433c', { soft: 1 }); } }, marks: (r, p, Y) => { r.cap(-16, Y - 14, 1.8, 6, Y + 14, 1.8, '#7a4a2c', { over: 1 }); r.ell(-4, Y + 1, 3.4, 3.4, '#ffd24a', { over: 1 }); }, behindHead: (r, p, x, y) => { horn(r, x + 2, y - 9, -7, -17, 4); horn(r, x - 8, y - 7, -16, -12, 4.2); }, onHead: (r, p, x, y) => { r.ell(x + 18, y + 2, 1.5, 1.3, INK, FLAT); r.cap(x - 15, y - 8, 1.6, x + 15, y - 9, 1.6, '#7a4a2c', { over: 1 }); r.ell(x - 3, y - 11, 4.6, 3.6, '#bfeaff', {}); r.ell(x + 7, y - 11.5, 4.2, 3.4, '#bfeaff', {}); for (let i = 0; i < 3; i++) r.poly([[x + 5 + i * 4, y + 6], [x + 8 + i * 4, y + 6], [x + 6.5 + i * 4, y + 9]], '#ffffff', FLAT); }, front: (r, p, b) => { const a = p.arm || 0; r.cap(25, -36 + b, 6, 38 + a * 6, -39 + b - a * 3, 5, '#454e68'); r.ell(42 + a * 6, -39.5 + b - a * 3, 3.4, 5.6, '#ff8a2a'); r.cap(24, -43 + b, 1.4, 32, -44 + b, 1.4, '#8dff5a', GLOW); } }); };

// How tall each beast stands, so scenes can leave room for it.
export const BIG = { sirclank: 1, grumblewood: 1, shardback: 1, glitch9: 1, jetscale: 1 };
export const TEAMS = ['#e8433c', '#3b8fe8', '#3fae4a', '#a24ae0', '#ff8a2a', '#e84aa0'];

export function drawEgg(r, kind, p) {
  const cr = p.crack || 0;
  r.begin(p);
  const [c, c2, c3] = [['#ff8a4a', '#ffe07a', '#e8433c'], ['#8fd45a', '#f6f0c0', '#4a9a3a'], ['#8f7bff', '#ffe37a', '#5a48c8']][kind];
  r.shape(-14, -36, 14, 0, c, undefined, (x, y) => { const v = (y + 16) / (y < -16 ? 19 : 15), u = x / 14; return u * u + v * v > 1 ? null : -u * 0.5 - v * 0.8; });
  if (kind === 0) for (const [x, y, k] of [[-6, -10, 6], [5, -16, 7], [-5, -24, 5]]) flame(r, x, y, k * 0.75, 0, c3, c2);
  if (kind === 1) { for (const [x, y, k] of [[-6, -22, 3.6], [5, -13, 4.2], [-5, -9, 3], [6, -26, 2.6]]) r.ell(x, y, k, k, c2, SOFT); r.cap(0, -35, 1.2, 1, -40, 1, '#6ab04a'); leaf(r, 1, -40, -0.5, 9, 3.2, '#7ed957'); }
  if (kind === 2) { star(r, 1, -17, 7, c2, { over: 1 }); star(r, -7, -26, 3, c2, SOFT); star(r, 8, -8, 3, c2, SOFT); star(r, -8, -7, 2.4, c2, SOFT); }
  if (cr > 0.25) { const z = [[-13, -20], [-8, -16], [-4, -21], [1, -16], [5, -21], [9, -17], [13, -20]], n = Math.ceil((z.length - 1) * min(1, cr)); for (let i = 0; i < n; i++) r.cap(...z[i], 0.8, ...z[i + 1], 0.8, INK, FLAT); }
  r.done(); return { buf: r.out, head: r.at(0, -36), mouth: r.at(0, -16), top: -36 };
}

// One shared drawing board. The picture it hands back is only good until the next call.
const rig = new Rig(190, 150, 95, 128);
export function drawBeast(id, p) {
  const q = { t: 0, team: TEAMS[0], ...p };
  if (id === 'egg') return { ...drawEgg(rig, q.egg || 0, q), ox: rig.ox, oy: rig.oy };
  rig.begin(q);
  const a = D[id](rig, q); rig.done();
  return { ...a, buf: rig.out, ox: rig.ox, oy: rig.oy, top: a.top * (q.size || 1) };
}
export const DRAWN = Object.keys(D);
