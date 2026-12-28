// Battles. Both sides take turns: one attacks with a little hands-on game, the other blocks.
// Warriors swipe, wizards trace a shape, troopers tap targets.
import { G, go, store, putBeast, Sparks, bar, mini, SIZE } from './app.js';
import { place, floorAt, icon } from './places.js';
import { TEAMS, BIG } from './beasts.js';
import { sfx, say, cry } from './sound.js';
import * as R from './rules.js';

const { sin, cos, abs, max, min, round, random, hypot, PI } = Math;
export const TIME = { attack: [3.8, 3, 2.4], block: [1.35, 1.0, 0.78], good: [9, 0.34, 0.24], perfect: [0.2, 0.15, 0.11], arrows: [3, 4, 5], targets: [5, 6, 8], life: [1.7, 1.15, 0.85], dot: [16, 12, 10] };
const ring = (n, r, a = -PI / 2, skip = 1) => Array.from({ length: n }, (_, i) => [cos(a + i * skip * PI * 2 / n) * r, sin(a + i * skip * PI * 2 / n) * r]);
const SHAPES = [
  [[-0.9, 0.7], [0, -0.9], [0.9, 0.7], [-0.9, 0.7]], [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]], [...ring(5, 1), [0, -1]], // triangle, zigzag, round
  [[-0.9, 0.9], [-0.9, -0.2], [0, -1], [0.9, -0.2], [0.9, 0.9]], [[0, 0.95], [-0.95, 0], [-0.5, -0.75], [0, -0.25], [0.5, -0.75], [0.95, 0], [0, 0.95]], // house, heart
  [...ring(5, 1, -PI / 2, 2), [0, -1]], [[-1, 0], [-0.5, -0.7], [0, 0], [0.5, 0.7], [1, 0], [0.5, -0.7], [0, 0], [-0.5, 0.7]], // star, figure eight
];
const COL = { warrior: ['#7ff4ff', '#ffffff', '#62e6ff'], wizard: ['#c86bff', '#ffe14a', '#ffffff'], trooper: ['#8dff5a', '#ffffff', '#ffb03a'] };
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

// Brothers and sisters rarely have beasts of the same strength, so friendly fights are pulled closer to even.
export function evenUp(a, b) { for (const k of ['hp', 'atk']) { const lo = a[k] < b[k] ? a : b, hi = lo === a ? b : a; lo[k] += (hi[k] - lo[k]) * 0.65; if (k === 'hp') lo[k] = round(lo[k]); } }

export class Fight {
  // args: n (which battle), or friend (a beast to fight), or two (another player, on this same screen)
  constructor(a) {
    this.args = a; this.full = true; this.fx = new Sparks(); const p = G.player, L = p.level; this.T = 0; this.t = 0; this.state = 'intro';
    let foe; if (a.two !== undefined) { const o = G.save.players[a.two]; foe = { ...R.fighter(o.beast), friend: true, area: random() * 5 | 0 }; } else if (a.friend) foe = { ...R.fighter(a.friend), friend: true, aim: [0.55, 0.72, 0.88][L], block: [0, 0.12, 0.28][L], area: random() * 5 | 0 }; else foe = R.foeFor(a.n, L, p.losses);
    const me = R.fighter(p.beast); if (foe.friend) evenUp(me, foe); this.foe = foe; this.L = L; this.music = foe.boss ? 'boss' : 'fight';
    const side = (f, human, dir, team, level) => ({ f, human, dir, team, level, hp: f.hp, show: f.hp, star: 0, hurt: 0, x: 0, dx: 0, arm: 0, stage: R.SPECIES[f.id] ? R.SPECIES[f.id].stage : 4, gear: null, guard: 0 });
    const o = a.two !== undefined && G.save.players[a.two]; this.A = side(me, true, 1, TEAMS[p.icon % 6], L); this.B = side(foe, !!o, -1, o ? TEAMS[o.icon % 6] : TEAMS[(TEAMS.indexOf(this.A.team) + 2 + (a.n || 0) % 4) % 6], o ? o.level : L);
    this.sides = [this.A, this.B]; this.B.hue = !foe.friend && !foe.boss ? [0, 18, -22, 34, -38][foe.area] : 0;
    this.kind = foe.friend; this.touches = new Map();
  }
  enter() { say(this.args.two !== undefined ? 'Battle time!' : this.foe.name + '!'); }
  resize(w, h) { this.w = w; this.h = h; this.fl = h > w * 1.4 ? round(h * 0.62) : floorAt(h); this.g = this.fl + round((h - this.fl) * 0.3); this.A.x = round(w * 0.25); this.B.x = round(w * (BIG[this.foe.id] ? 0.72 : 0.75)); }
  size(s) { return (BIG[s.f.id] ? 0.92 : SIZE[s.stage] * 0.94) * (this.w < 175 ? 0.95 : 1); }
  mid(s) { return [s.x + s.dx, this.g - (BIG[s.f.id] ? 46 : [0, 20, 26, 28, 34][s.stage])]; }

  buttons() {
    if (this.state === 'end') return this.T < 0.9 ? [] : [{ icon: 'back', on: () => this.leave() }, null, null, { icon: this.won || this.kind ? 'yes' : 'undo', color: '#5cc04a', want: 1, on: () => this.won || this.kind ? this.leave() : go('fight', this.args) }];
    const s = this.at, full = s && s.human && s.level > 0 && s.star >= 100 && this.state === 'attack';
    return [{ icon: 'back', on: () => this.leave(), color: '#6a7898' }, null, full ? { icon: 'heart', on: () => this.heal(s), color: '#5cc04a', want: 1 } : null, full ? { icon: 'star', on: () => this.goSuper(s), color: '#e84aa0', want: 1 } : null];
  }
  leave() { if (this.args.two !== undefined || this.args.friend) { G.challenge = null; go('versus'); } else go('map', { area: this.foe.tower ? 5 : this.foe.area }); }
  set(state) { this.state = state; this.T = 0; }

  // ---------- turns ----------
  turn(s) {
    this.at = s; this.df = s === this.A ? this.B : this.A; this.perf = 0; for (const q of this.sides) { q.guard = 0; q.arm = 0; }
    if (s.star >= 100 && (!s.human ? s.f.boss || random() < 0.7 : s.level === 0)) { this.goSuper(s); return; }
    this.set('attack'); const L = s.level; this.len = s.human ? TIME.attack[L] * (1 + s.f.spd / 350) : 0.95;
    if (!s.human) { sfx('warn'); return; }
    if (s.f.cls === 'warrior') { this.arrows = Array.from({ length: TIME.arrows[L] }, () => random() * 4 | 0); for (let i = 1; i < this.arrows.length; i++) if (this.arrows[i] === this.arrows[i - 1]) this.arrows[i] = (this.arrows[i] + 1 + (random() * 3 | 0)) % 4; this.ai = 0; this.got = 0; }
    if (s.f.cls === 'wizard') { const set = [[0, 1, 2], [0, 1, 2, 3, 4], [2, 3, 4, 5, 6]][L]; this.shape = SHAPES[set[random() * set.length | 0]]; this.lit = this.shape.map(() => 0); const k = min(36, this.w * 0.21), [mx, my] = this.mid(this.df); const x = max(k + 6, min(this.w - k - 6, mx)); this.dots = this.shape.map(([u, v]) => [x + u * k, my + v * k]); }
    if (s.f.cls === 'trooper') { const n = TIME.targets[L]; this.targets = Array.from({ length: n }, (_, i) => { const [mx, my] = this.mid(this.df); return { at: 0.1 + i * (this.len - TIME.life[L]) / n * 1.02, x: max(16, min(this.w - 16, mx + random() * 70 - 35)), y: my + random() * 66 - 34, vx: L > 1 ? random() * 50 - 25 : 0, hit: 0 }; }); this.got = 0; this.shotAt = 0; }
    const key = s.f.cls; if (!G.player['told' + key] && s === this.A) { G.player['told' + key] = 1; say({ warrior: 'Swipe the way the arrows point!', wizard: 'Trace the magic shape!', trooper: 'Tap the targets!' }[key]); }
  }
  strike(perf) { // the attack flies over; the other side gets to block
    const s = this.at, d = this.df; this.perf = perf; s.star = min(100, s.star + perf * 28); const L = d.level, cls = s.f.cls, n = this.big > 1 ? 1 : !d.human && !s.human ? 1 : L === 0 ? 1 : cls === 'trooper' ? 3 : cls === 'wizard' ? 2 : 1;
    this.shots = Array.from({ length: n }, (_, i) => ({ len: (d.human ? TIME.block[L] : 0.6) * (1 + d.f.spd / 400) + i * (d.human ? [0.6, 0.46, 0.36][L] : 0.16), guard: 0, done: false, tease: L === 2 && d.human && random() < 0.5 })); this.set('block');
    sfx({ warrior: 'throw', wizard: 'cast', trooper: 'zap' }[cls]); if (d.human && !G.player.toldBlock) { G.player.toldBlock = 1; say('Tap to block!'); }
  }
  press() { // somebody taps to block
    const d = this.df; if (!d.human) return; const q = this.shots.find(q => !q.done && !q.guard && !q.early); if (!q) return; const left = q.len - this.T, L = d.level;
    if (left < TIME.perfect[L]) { q.guard = 2; } else if (left < TIME.good[L] * (1 + d.f.spd / 250)) q.guard = 1; else { q.early = true; sfx('miss'); this.fx.text(...this.mid(d), 'TOO SOON', '#ffffff'); return; }
    d.guard = 0.5; sfx('tap');
  }
  land(q) {
    const s = this.at, d = this.df, [x, y] = this.mid(d); let gd = q.guard; if (!d.human && this.big <= 1 && random() < (this.foe.block || 0) + d.f.spd / 900) gd = random() < 0.3 ? 2 : 1;
    const n = this.shots.length, dmg = max(1, round(R.damage(s.f, d.f, this.perf, gd, this.big) / n)); d.hp = max(0, d.hp - dmg); q.done = true;
    d.star = min(100, d.star + (gd === 2 ? 15 : gd ? 7 : 9) / n); if (gd) { d.guard = 0.4; sfx(gd === 2 ? 'perfect' : 'block'); this.fx.burst(x + d.dir * 16, y, ['#ffffff', '#8fcaff'], 8); this.fx.text(x, y - 34, gd === 2 ? 'PERFECT!' : 'BLOCK', gd === 2 ? '#ffe14a' : '#8fe8ff'); } else { d.hurt = 0.45; sfx('bang'); G.shake = min(9, 2 + dmg * 0.3); this.fx.burst(x, y, COL[s.f.cls], 16, 90); }
    this.fx.text(x + random() * 16 - 8, y - 16, dmg, gd ? '#c3cede' : '#ff6a5a', this.big > 1 || dmg > 12 ? 2 : 1);
  }
  heal(s) { s.star = 0; const n = round(s.f.hp * 0.35); s.hp = min(s.f.hp, s.hp + n); sfx('sparkle'); const [x, y] = this.mid(s); this.fx.text(x, y - 30, '+' + n, '#8dff5a', 2); for (let i = 0; i < 6; i++) this.fx.heart(x, y); }
  goSuper(s) { s.star = 0; this.big = 1; this.taps = 0; this.set('super'); this.len = s.human ? 2.4 : 1.2; sfx('suit'); if (s.human) say('Tap tap tap!'); }

  // ---------- touches ----------
  down(x, y, id) {
    this.touches.set(id, [x, y, 0, 0]); const s = this.at;
    if (this.state === 'intro') { if (this.T > 1.2) this.T = max(this.T, 2.3); return; } if (this.state === 'end' || !s) return;
    if (this.state === 'block') this.press();
    else if (this.state === 'super' && s.human) { this.taps++; sfx('charge'); this.fx.burst(x, y, COL[s.f.cls], 5, 50, 0); }
    else if (this.state === 'attack' && s.human) {
      if (s.f.cls === 'trooper') { sfx('zap'); this.shotAt = 0.12; this.aim = [x, y]; const [hx, hy] = this.hand(s); this.fx.add({ x: hx, y: hy, life: 0.1, r: 5, c: '#ffffff' }); let best = null, bd = [22, 18, 15][s.level]; for (const q of this.targets) if (q.on && !q.hit) { const d = hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = q; } } if (best) { best.hit = 0.25; this.got++; sfx('pop'); this.fx.burst(best.x, best.y, COL.trooper, 10); } }
      if (s.f.cls === 'wizard') this.trace(x, y);
    }
  }
  move(x, y, id) {
    const t = this.touches.get(id); if (!t) return; const s = this.at, dx = x - t[0], dy = y - t[1];
    if (this.state === 'attack' && s && s.human) {
      if (s.f.cls === 'wizard') { const n = max(1, Math.ceil(hypot(dx, dy) / 6)); for (let i = 1; i <= n; i++) this.trace(t[0] + dx * i / n, t[1] + dy * i / n); t[0] = x; t[1] = y; return; }
      if (s.f.cls === 'warrior') { this.fx.add({ x, y, life: 0.22, c: '#ffffff', r: 3 }); if (hypot(dx, dy) > 17) { this.slash(dx, dy, x, y); t[0] = x; t[1] = y; } return; }
    }
    t[0] = x; t[1] = y;
  }
  up(x, y, id) { this.touches.delete(id); }
  slash(dx, dy, x, y) {
    if (this.ai >= this.arrows.length || this.T - (this.lastSlash || -1) < 0.16) return; const want = DIRS[this.arrows[this.ai]], l = hypot(dx, dy), right = (dx * want[0] + dy * want[1]) / l > 0.68, L = this.at.level;
    if (!right && L > 0) { if (this.T - (this.lastBad || -1) < 0.3) return; this.lastBad = this.T; sfx('miss'); if (L === 1) return; } else { this.got += right ? 1 : 0.8; sfx('slash'); const [mx, my] = this.mid(this.df); for (let i = -4; i <= 4; i++) this.fx.add({ x: mx + dx / l * i * 8, y: my + dy / l * i * 8, life: 0.25, c: i % 2 ? '#7ff4ff' : '#ffffff', r: 3.4 - abs(i) * 0.5 }); this.df.hurt = 0.12; }
    this.lastSlash = this.T; this.at.arm = this.ai % 2 ? -1 : 1; this.ai++;
  }
  trace(x, y) {
    const r = TIME.dot[this.at.level], next = this.lit.indexOf(0); this.fx.add({ x, y, life: 0.3, c: '#d79bff', r: 2.4 }); if (next < 0) return;
    this.dots.forEach(([u, v], i) => { if (this.lit[i] || hypot(u - x, v - y) > r) return; if (this.at.level > 0 && i !== next) return; this.lit[i] = 1; sfx('dot'); this.fx.burst(u, v, COL.wizard, 6, 40); this.shape.forEach(([a, b], j) => { if (this.at.level === 0 && a === this.shape[i][0] && b === this.shape[i][1]) this.lit[j] = 1; }); });
  }
  hand(s) { return s.at ? s.at.hand : this.mid(s); }

  // ---------- time ----------
  update(dt) {
    if (!this.w) return; this.t += dt; this.T += dt; this.fx.update(dt);
    for (const s of this.sides) { s.hurt = max(0, s.hurt - dt); s.guard = max(0, s.guard - dt); s.show += (s.hp - s.show) * min(1, dt * 6); if (abs(s.show - s.hp) < 0.3) s.show = s.hp; if (this.state !== 'attack') s.arm *= 1 - min(1, dt * 5); s.dx *= 1 - min(1, dt * 7); }
    const s = this.at, T = this.T;
    if (this.state === 'intro') {
      if (T > 0.8 && !this.A.gear) { this.A.gear = this.A.f.cls; this.B.gear = this.B.f.cls; this.flash = 0.25; sfx('suit'); for (const q of this.sides) this.fx.burst(...this.mid(q), COL[q.f.cls], 26, 110, 0); }
      if (T > 2.5) { this.big = 1; const e = R.edge(this.A.f.cls, this.B.f.cls); if (this.args.two === undefined && this.L === 2 && this.B.f.spd > this.A.f.spd) this.turn(this.B); else this.turn(this.A); this.edge = e; }
    } else if (this.state === 'attack') {
      if (!s.human) { s.arm = -min(1, T * 1.6); if (T > this.len) { this.big = 1; this.strike(max(0.15, this.foe.aim + random() * 0.6 - 0.3)); } return; }
      const c = s.f.cls; let done = false, p = 0; this.shotAt = max(0, (this.shotAt || 0) - dt);
      if (c === 'warrior') { p = this.got / this.arrows.length; done = this.ai >= this.arrows.length; } if (c === 'wizard') { const n = this.lit.filter(Boolean).length; p = n / this.lit.length; done = p === 1; s.arm = p; }
      if (c === 'trooper') { for (const q of this.targets) { q.on = T > q.at && T < q.at + TIME.life[s.level]; q.x = max(12, min(this.w - 12, q.x + q.vx * dt)); if (q.hit > 0) q.hit = max(0.001, q.hit - dt); } p = this.got / this.targets.length; done = this.got === this.targets.length; }
      if (done && !this.doneAt) this.doneAt = T; if ((done && T > this.doneAt + 0.2) || T > this.len) { this.doneAt = 0; this.lastSlash = this.lastBad = -1; this.strike(done ? p + 0.2 * max(0, 1 - T / this.len) : p); }
    } else if (this.state === 'block') {
      const len = this.shots[0].len, k = min(1, T / len); if (s.f.cls === 'warrior') { s.dx = s.dir * max(0, k - 0.55) / 0.45 * (abs(this.B.x - this.A.x) - 52) ; s.arm = k < 0.6 ? -k : 1; } else s.arm = 0.8;
      for (const q of this.shots) if (!q.done && T >= q.len) this.land(q);
      if (this.shots.every(q => q.done) && T > this.shots[this.shots.length - 1].len + 0.55) { this.big = 1; if (this.df.hp <= 0) this.knock(); else this.turn(this.df); }
    } else if (this.state === 'super') {
      if (!s.human) this.taps = T * 8; const full = this.taps / [9, 13, 16][s.level]; if (random() < dt * 40) { const [x, y] = this.mid(s), a = random() * 6.28; this.fx.add({ x: x + cos(a) * 40, y: y + sin(a) * 40, vx: -cos(a) * 80, vy: -sin(a) * 80, life: 0.45, c: COL[s.f.cls][random() * 3 | 0], r: 2 }); }
      if (T > this.len || (s.human && full >= 1.25)) { this.big = 1.35 + min(1, full) * 0.95; this.flash = 0.3; sfx('super'); G.shake = 6; this.strike(1); this.shots[0].len = max(this.shots[0].len, 1); }
    } else if (this.state === 'ko' && T > 1.5) this.finish();
    this.flash = max(0, (this.flash || 0) - dt);
  }
  knock() { this.set('ko'); this.won = this.B.hp <= 0; sfx('ko'); G.shake = 8; }
  finish() {
    this.set('end'); const p = G.player, two = this.args.two;
    if (two !== undefined) { const w = this.won ? p : G.save.players[two], l = this.won ? G.save.players[two] : p; this.news = R.wonFight(w, { ...this.foe, friend: true, id: l.beast.id }); R.lostFight(l, { friend: true }); sfx('win'); say(w.beast.name + ' wins!'); }
    else if (this.won) { this.news = R.wonFight(p, this.foe); sfx('win'); say(this.news.some(n => n.room) ? 'You beat the boss!' : 'You win!'); } else { this.news = R.lostFight(p, this.foe); sfx('lose'); say('Good try! Have a snack and get stronger.'); }
    store();
  }

  // ---------- drawing ----------
  draw(b, w, h) {
    if (this.w !== w || this.h !== h) this.resize(w, h);
    const { A, B, state, T } = this, s = this.at; b.copy(place(R.AREAS[this.foe.area].id, w, h, this.fl), 0, 0); if (state === 'super') b.tint(0, 0, w, h, '#0c0a38', 0.6);
    for (const q of [B, A]) {
      const lose = state === 'ko' || state === 'end' ? q.hp <= 0 : false, win = (state === 'ko' || state === 'end') && !lose, k = min(1, T * 2), me = state === 'intro' ? max(0, 1 - T * 2.2) : 0, charge = state === 'super' && q === s;
      const p = { t: G.t + (q === B ? 0.7 : 0), size: this.size(q) * (charge ? 1.06 + sin(G.t * 30) * 0.03 : 1), gear: q.gear, team: q.team, arm: q.arm, guard: q.guard > 0, eyes: lose ? 'x' : q.hurt ? 'x' : win ? 'happy' : q.gear ? 'mad' : 'open', hue: q.hue, mouth: charge ? 1 : q === s && state === 'attack' && !q.human ? 0.7 : 0, lift: win ? abs(sin(G.t * 7)) * 12 : 0, shadow: BIG[q.f.id] ? 30 : 19 };
      if (lose) { if (state === 'end' && q === A) { p.eyes = 'happy'; p.mouth = abs(sin(G.t * 9)); p.sy = 0.92; } else { p.rot = -k * 0.5; p.sy = 1 - k * 0.15; } } if (q.hurt) { p.rot = -0.12; } if (state === 'intro' && !q.gear) p.eyes = T > 0.4 ? 'mad' : 'open';
      const x = q.x + q.dx - q.dir * me * 90 - (q.hurt ? q.dir * sin(q.hurt * 50) * 3 : 0);
      q.at = putBeast(b, q.f.id, x, this.g, p, { flip: q.dir < 0, solid: (q.hurt > 0.36 || (this.flash > 0.1 && state === 'intro')) ? '#ffffff' : 0 });
      if (lose && state === 'ko') for (let i = 0; i < 3; i++) mini(b, 'star', x + cos(G.t * 5 + i * 2.1) * 18 - 3, this.g - 50 * this.size(q) + sin(G.t * 5 + i * 2.1) * 5);
      if (lose && state === 'end' && q === A && T < 6) icon(b, 'meat', q.at.mouth[0] + 13, q.at.mouth[1] + 2);
    }
    if (state === 'attack' && s.human) this.drawAttack(b, w); if (state === 'attack' && !s.human) { const [x] = this.mid(s); b.text('!', x, s.at.top - 16, '#ff5a4a', { align: 'c', zoom: 2, line: '#ffffff' }); }
    if (state === 'block') this.drawBlock(b);
    if (state === 'super' && s.human) { const v = min(1, this.taps / [9, 13, 16][s.level]); bar(b, w / 2 - 50, h - 24, 100, 12, v, v >= 1 ? '#ffffff' : '#ffd62a'); b.text('TAP TAP TAP!', w / 2, h * 0.3, '#ffe14a', { align: 'c', zoom: (G.t * 8 | 0) % 2 && w > 170 ? 2 : 1, line: '#1d1430' }); icon(b, 'hand', w / 2 + 30, h * 0.62 + abs(sin(G.t * 14)) * 10); }
    this.fx.draw(b); if (this.flash > 0.12 && state !== 'intro') b.tint(0, 0, w, h, '#ffffff', 0.7);
    this.bars(b, w); if (state === 'intro') this.versus(b, w, h); if (state === 'end') this.result(b, w, h);
  }
  bars(b, w) {
    b.tint(0, 0, w, 32, '#1d1430', 0.6); const bw = (w - 30) >> 1;
    this.sides.forEach((q, i) => { const x = i ? w - 8 - bw : 8, v = q.show / q.f.hp; b.text(q.f.name.slice(0, 11), i ? w - 8 : 8, 4, '#ffffff', { align: i ? 'r' : 0 }); bar(b, x, 13, bw, 9, v, v < 0.3 ? '#ff4a4a' : v < 0.6 ? '#ffb03a' : '#6cf05a'); bar(b, x, 23, bw, 6, q.star / 100, q.star >= 100 && (G.t * 6 | 0) % 2 ? '#ffffff' : '#ffd62a'); });
    const e = R.edge(this.A.f.cls, this.B.f.cls); if (e !== 1) { const i = e > 1; mini(b, 'up', i ? 11 + bw : w - 18 - bw, 13, '#8dff5a'); }
    if (this.args.two !== undefined && this.at && this.state !== 'end' && this.state !== 'ko') { const q = this.state === 'block' ? this.df : this.at; icon(b, this.state === 'block' ? 'shield' : 'hand', q.x, 48 + abs(sin(G.t * 6)) * 4); }
  }
  drawAttack(b, w) {
    const s = this.at, c = s.f.cls, [mx, my] = this.mid(this.df), L = s.level; bar(b, w / 2 - 40, this.h - 13, 80, 7, 1 - this.T / this.len, '#ffffff');
    if (c === 'warrior' && this.ai < this.arrows.length) {
      const d = DIRS[this.arrows[this.ai]], k = sin(G.t * 9) * 4, x = max(26, min(w - 26, mx)) + d[0] * k, y = my + d[1] * k, p = (u, v) => [x + d[0] * u - d[1] * v, y + d[1] * u + d[0] * v], A = z => [p(-20 - z, -6 - z), p(2, -6 - z), p(2, -15 - z * 1.6), p(22 + z * 1.6, 0), p(2, 15 + z * 1.6), p(2, 6 + z), p(-20 - z, 6 + z)];
      b.poly(A(2), '#1d1430'); b.poly(A(0), '#ffd62a'); b.poly([p(-18, -3), p(5, -3), p(5, -8), p(15, 0)], '#fff6b0'); for (let i = 0; i < this.arrows.length; i++) mini(b, 'star', w / 2 - this.arrows.length * 5 + i * 10, this.h - 24, i < this.ai ? '#ffd62a' : '#4a4270');
    }
    if (c === 'wizard') { const n = this.lit.indexOf(0); for (let i = 1; i < this.dots.length; i++) { const p = this.dots[i - 1], q = this.dots[i]; b.line(p[0], p[1], q[0], q[1], '#1d1430', 5); } for (let i = 1; i < this.dots.length; i++) { const p = this.dots[i - 1], q = this.dots[i]; b.line(p[0], p[1], q[0], q[1], this.lit[i] && this.lit[i - 1] ? '#ffe14a' : '#a86aff', 3); } this.dots.forEach(([x, y], i) => { const on = this.lit[i], z = i === n ? 6 + abs(sin(G.t * 8)) * 3 : 5; b.ell(x, y, z + 1, z + 1, '#1d1430'); b.ell(x, y, z, z, on ? '#ffe14a' : i === n ? '#ffffff' : '#d79bff'); }); if (n >= 0 && !this.touches.size) { const a = this.dots[max(0, n)], q = this.dots[min(this.dots.length - 1, n + 1)], k = (G.t * 0.9) % 1; icon(b, 'hand', a[0] + (q[0] - a[0]) * k + 4, a[1] + (q[1] - a[1]) * k + 10); } }
    if (c === 'trooper') { for (const q of this.targets) if (q.on && !q.hit) { const k = (this.T - q.at) / TIME.life[L], r = 12 * min(1, k * 8) * (k > 0.8 ? (1 - k) * 5 : 1); if (r < 2) continue; b.ell(q.x, q.y, r + 1.5, r + 1.5, '#1d1430'); b.ell(q.x, q.y, r, r, '#ff4a4a'); b.ell(q.x, q.y, r * 0.68, r * 0.68, '#ffffff'); b.ell(q.x, q.y, r * 0.36, r * 0.36, '#ff4a4a'); } if (this.shotAt > 0) { const [x, y] = this.hand(s); b.line(x, y, this.aim[0], this.aim[1], '#8dff5a', 3); b.line(x, y, this.aim[0], this.aim[1], '#ffffff', 1); } }
  }
  drawBlock(b) {
    const s = this.at, d = this.df, [x0, y0] = this.hand(s), [x1, y1] = this.mid(d), c = s.f.cls;
    this.shots.forEach((q, i) => {
      if (q.done) return; const start = i ? this.shots[i - 1].len - (q.len - this.shots[i - 1].len) : 0, k = max(0, min(1, (this.T - start) / (q.len - start))); let e = q.tease ? k < 0.45 ? k * 1.35 : k < 0.7 ? 0.607 + (k - 0.45) * 0.2 : 0.657 + (k - 0.7) * 1.143 : k; if (k <= 0) return;
      if (c !== 'warrior') { const u = e * e, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - sin(u * PI) * (c === 'wizard' ? 26 : 0), z = (c === 'wizard' ? 6 : 4) * (this.big > 1 ? 2.4 : 1); b.ell(x, y, z + 1.5, z + 1.5, COL[c][0]); b.ell(x, y, z, z, '#ffffff'); if (random() < 0.6) this.fx.add({ x, y, life: 0.3, c: COL[c][i % 3], r: 2.4 }); }
      if (d.human) { const left = q.len - this.T, good = left < TIME.good[d.level] * (1 + d.f.spd / 250), r = 15 + (1 - e) * 42, col = q.early ? '#7a7a8a' : q.guard ? '#ffffff' : left < TIME.perfect[d.level] ? '#ffe14a' : good && d.level ? '#8dff5a' : '#8fe8ff'; b.ring(x1, y1, 15, 2, '#ffffff'); b.ring(x1, y1, r, 5, '#1d1430'); b.ring(x1, y1, r, 3, col); }
    });
    if (d.human && d.level === 0 && !this.shots[0].guard) icon(b, 'shield', x1, y1 - 4 + abs(sin(G.t * 8)) * 4);
  }
  versus(b, w, h) {
    const T = this.T; if (T < 1) return; const k = min(1, (T - 1) * 5), y = round(h * 0.26); const e = R.edge(this.A.f.cls, this.B.f.cls);
    [[this.A, w * 0.25, -1], [this.B, w * 0.75, 1]].forEach(([q, x, d]) => { const X = x + d * (1 - k) * 80, good = d < 0 ? e > 1 : e < 1; b.ell(X, y, 20, 20, '#1d1430'); b.ell(X, y, 18, 18, good ? '#5cc04a' : '#4a3a8a'); icon(b, q.f.cls, X, y); if (good) mini(b, 'up', X + 13, y - 17 - abs(sin(G.t * 6)) * 3); });
    b.text('VS', w / 2, y - 7, '#ffe14a', { align: 'c', zoom: 2, line: '#1d1430' });
  }
  result(b, w, h) {
    const k = min(1, this.T * 3), y = round(h * 0.17 - (1 - k) * 70), two = this.args.two !== undefined; b.panel(w / 2 - 64, y, 128, 62, this.won || two ? '#4a8a3a' : '#4a5ab8', 7);
    b.text(two ? (this.won ? this.A : this.B).f.name + ' WINS!' : this.won ? 'YOU WIN!' : 'GOOD TRY!', w / 2, y + 8, '#ffe14a', { align: 'c', line: '#1d1430' }); const n = this.news || [];
    n.forEach((q, i) => { const x = w / 2 + (i - (n.length - 1) / 2) * 36, Y = y + 38 - (sin(this.T * 5 + i) > 0 ? 1 : 0); if (this.T < 0.4 + i * 0.25) return; icon(b, q.stat || (q.room ? 'room' : 'shell'), x, Y); if (q.stat) mini(b, 'up', x + 9, Y - 10); });
    if ((this.won || two) && random() < 0.25) this.fx.add({ x: random() * w, y: 34, vy: 30, vx: random() * 20 - 10, g: 30, life: 2, c: ['#ff5a7a', '#ffe14a', '#5ad8ff', '#8dff5a'][random() * 4 | 0], r: 2 });
  }
}

export class WorldMap {
  constructor(a) { this.full = true; this.music = 'map'; const p = G.player; this.max = min(5, p.beaten / 5 | 0); this.i = a.area !== undefined ? min(a.area, 5) : this.max; if (a.area !== undefined && p.beaten === (a.area + 1) * 5 && !p['saw' + p.beaten]) { p['saw' + p.beaten] = 1; this.i = min(5, a.area + 1); } this.i = min(this.i, this.max); }
  enter() { this.tell(); } tell() { say(this.i === 5 ? 'Star Tower!' : R.AREAS[this.i].name + '!'); }
  buttons() { return [{ icon: 'back', on: () => go('home') }, { icon: 'vs', on: () => go('versus'), color: '#e84aa0' }, this.i > 0 ? { icon: 'back', on: () => { this.i--; this.tell(); }, color: '#5cc04a' } : null, { icon: 'next', off: this.i >= this.max, on: () => { if (this.i < this.max) { this.i++; this.tell(); } else say('Beat the boss first!'); }, color: '#5cc04a' }]; }
  nodes(w, h) { const top = 52, bot = h - 20; return [0, 1, 2, 3, 4].map(j => ({ x: round(j === 4 ? w * 0.62 : w * (j % 2 ? 0.74 : 0.25)), y: round(bot - (bot - top) * (j / 4.35)), r: j === 4 ? 34 : 24 })); }
  down(x, y) {
    const p = G.player, w = G.view.w, h = G.view.h; if (this.i === 5) { sfx('tap'); go('fight', { n: 25 + p.tower }); return; }
    this.nodes(w, h).some((q, j) => { if (hypot(q.x - x, q.y - 14 - y) > q.r + 4) return false; const n = this.i * 5 + j; if (n > p.beaten) { sfx('no'); say('Beat the one before it first!'); } else { sfx('tap'); go('fight', { n }); } return true; });
  }
  update() {}
  draw(b, w, h) {
    const p = G.player; b.copy(place(this.i === 5 ? 'moon' : R.AREAS[this.i].id, w, h, round(h * 0.45)), 0, 0); b.tint(0, 0, w, h, '#1d1430', 0.18);
    if (this.i === 5) { const x = w / 2; for (let i = 0; i < 7; i++) { const y = h - 20 - i * 26, W = 72 - i * 4; b.rect(x - W / 2 - 1, y - 26, W + 2, 27, '#1d1430'); b.rect(x - W / 2, y - 25, W, 25, i % 2 ? '#8f7bc8' : '#a896e0'); b.rect(x + W / 2 - 9, y - 25, 9, 25, '#7a68b0'); b.ell(x, y - 12, 5, 7, (i + (G.t * 2 | 0)) % 3 ? '#ffe14a' : '#ff9a4a'); } const f = R.towerFoe(p.tower); b.panel(x - 46, h * 0.5 - 6, 92, 74, '#4a3a8a', 7); putBeast(b, f.id, x, h * 0.5 + 58, { size: f.boss ? 0.55 : 0.72, gear: BIG[f.id] ? null : f.cls, team: TEAMS[p.tower % 6], eyes: 'mad' }, { flip: true, noShadow: 1 }); b.text('FLOOR ' + (p.tower + 1), x, 26, '#ffe14a', { align: 'c', zoom: 2, line: '#1d1430' }); }
    else {
      const N = this.nodes(w, h); for (let j = 1; j < 5; j++) { const a = N[j - 1], c = N[j], on = this.i * 5 + j <= p.beaten; for (let k = 1; k < 9; k++) { const x = a.x + (c.x - a.x) * k / 9, y = a.y + (c.y - a.y) * k / 9; b.ell(x, y, 2.6, 2, '#1d1430'); b.ell(x, y, 1.8, 1.3, on ? '#ffe14a' : '#8a86a0'); } }
      for (let j = 4; j >= 0; j--) { const q = N[j], n = this.i * 5 + j, f = R.FIGHTS[n], open = n <= p.beaten, now = n === p.beaten; b.ell(q.x, q.y + 2, q.r, q.r * 0.4, '#1d1430'); b.ell(q.x, q.y, q.r - 1, q.r * 0.38, now ? '#ffe14a' : n < p.beaten ? '#5cc04a' : '#6a6484'); if (now) { const k = 2 + sin(G.t * 6) * 2; b.ell(q.x, q.y, q.r - 5 - k, q.r * 0.3 - k * 0.4, '#fff6b0'); }
        putBeast(b, f.id, q.x, q.y + 2, { t: G.t + j, size: f.boss ? 0.62 : R.SPECIES[f.id].stage === 2 ? 0.95 : 0.74, eyes: now ? 'mad' : n < p.beaten ? 'happy' : 'open', hue: f.boss ? 0 : [0, 18, -22, 34, -38][this.i] }, { flip: q.x > w / 2, solid: open ? 0 : '#2c2342', noShadow: 1 }); if (open) { b.ell(q.x + q.r - 5, q.y, 10, 9, '#1d1430'); b.ell(q.x + q.r - 5, q.y, 9, 8, '#ffffff'); icon(b, f.cls, q.x + q.r - 5, q.y); } if (n < p.beaten) mini(b, 'star', q.x - q.r + 2, q.y - 4); if (!open) icon(b, 'lock', q.x, q.y - 14); if (now) icon(b, 'fight', q.x, max(28, q.y - (f.boss ? 66 : 52) - abs(sin(G.t * 5)) * 4)); }
    }
    b.tint(0, 0, w, 16, '#1d1430', 0.6); b.text(this.i === 5 ? 'STAR TOWER' : R.AREAS[this.i].name, w / 2, 5, '#ffffff', { align: 'c' });
  }
}
