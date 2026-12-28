// Training: smash a boulder (power), jump the hurdles (speed), pop falling space rocks (toughness).
import { G, go, store, putBeast, Sparks, bar, mini, inside, SIZE } from './app.js';
import { place, floorAt, icon } from './places.js';
import { sfx, say, cry } from './sound.js';
import * as R from './rules.js';

const { sin, abs, max, min, round, random, hypot, PI } = Math;
const COLORS = { pow: '#e8503a', spd: '#e8b02a', tuf: '#3b8fe8' }, SAY = { pow: 'Smash! Tap when it is green!', spd: 'Run! Tap to jump!', tuf: 'Pop the space rocks!' };

export class Gym {
  constructor() { this.full = true; this.music = 'home'; }
  enter() { say('Pick your training!'); }
  buttons() { return [{ icon: 'back', on: () => go('home') }]; }
  cards(w, h) { const n = R.STATS.length, ch = min(66, (h - 50) / n | 0); return R.STATS.map((s, i) => ({ s, x: 8, y: 36 + i * (ch + 4), w: w - 16, h: ch })); }
  down(x, y) { const c = this.cards(G.view.w, G.view.h).find(c => inside(x, y, c)); if (c) { sfx('tap'); go({ pow: 'smash', spd: 'dash', tuf: 'rocks' }[c.s]); } }
  update() {}
  draw(b, w, h) {
    b.copy(place('meadow', w, h, floorAt(h)), 0, 0); b.tint(0, 0, w, h, '#1d1430', 0.35); b.text('TRAINING', w / 2, 9, '#ffe14a', { align: 'c', line: '#1d1430' });
    const q = G.beast, cap = R.STAT_CAP[q.stage], left = R.goodGoes(q, G.now());
    for (let i = 0; i < R.GOOD_GOES; i++) mini(b, 'star', round(w / 2) - 63 + i * 13, 23, i < left ? '#ffd62a' : '#3a3358'); // a star goes dark with each good go
    this.cards(w, h).forEach((c, i) => {
      b.panel(c.x, c.y, c.w, c.h, COLORS[c.s], 7); const m = c.y + (c.h >> 1), bob = round(abs(sin(G.t * 3 + i)) * 2);
      icon(b, c.s, c.x + 24, m - bob); bar(b, c.x + 44, m - 6, c.w - 92, 12, q[c.s] / cap, '#ffffff', '#5a2a4a'); b.text(q[c.s], c.x + c.w - 26, m - 7, '#ffffff', { align: 'c', zoom: 2, line: '#1d1430' });
    });
  }
}

class Game { // what the three games share: a start, a finish, and a prize
  constructor(stat) { this.full = true; this.music = 'train'; this.stat = stat; this.fx = new Sparks(); this.t = 0; this.over = 0; this.ready = 0.9; }
  enter() { say(SAY[this.stat]); }
  buttons() { return this.over > 0.9 ? [{ icon: 'back', on: () => go('gym') }, null, null, { icon: 'undo', on: () => go(G.name), color: '#5cc04a', want: 1 }] : [{ icon: 'back', on: () => go('gym') }]; }
  finish(score) { if (this.over) return; this.score = score; this.gain = R.train(G.beast, this.stat, score, G.now()); this.stars = score > 0.85 ? 3 : score > 0.5 ? 2 : 1; this.over = 0.001; store(); sfx('tada'); cry(G.beast.id); }
  update(dt) { this.fx.update(dt); if (this.over) { this.over += dt; return; } if (this.ready > 0) { this.ready -= dt; return; } this.t += dt; this.play(dt); }
  card(b, w, h) {
    if (!this.over) { if (this.ready > 0) b.text('READY!', w / 2, h * 0.3, '#ffe14a', { align: 'c', zoom: 2, line: '#1d1430' }); return; }
    const k = min(1, this.over * 4), y = round(h * 0.18 - (1 - k) * 60); b.panel(w / 2 - 62, y, 124, 70, '#4a3a8a', 7);
    for (let i = 0; i < 3; i++) if (this.over > 0.25 + i * 0.25) icon(b, 'star', w / 2 + (i - 1) * 30, y + 20 - (i === 1 ? 4 : 0), i < this.stars ? undefined : { solid: '#2c2342' });
    icon(b, this.stat, w / 2 - 20, y + 50); b.text(this.gain ? '+' + this.gain : 'MAX', w / 2 + 16, y + 43, '#8dff5a', { align: 'c', zoom: 2, line: '#1d1430' });
  }
}

export class Smash extends Game {
  constructor() { super('pow'); this.n = 0; this.pts = 0; this.a = 0; this.hitT = 0; this.crack = 0; }
  down() { if (this.over || this.ready > 0 || this.hitT > 0) return; const d = abs(this.pos()); this.last = d < 0.16 ? 1 : d < 0.36 ? 0.7 : 0.3; this.pts += this.last; this.hitT = 0.7; this.landed = false; }
  pos() { return sin(this.a); } // -1 to 1 along the bar, green in the middle
  play(dt) {
    if (this.hitT > 0) {
      this.hitT -= dt;
      if (!this.landed && this.hitT < 0.45) { this.landed = true; this.n++; this.crack = this.n; sfx('bang'); G.shake = this.last * 6; this.fx.burst(this.w * 0.7, this.g - 10, ['#9aa6be', '#6a7898', '#d8e2f0'], 8 + this.last * 14 | 0); this.fx.text(this.w * 0.68, this.g - 60, this.last === 1 ? 'POW!' : this.last > 0.5 ? 'BAM!' : 'BONK', this.last === 1 ? '#ffe14a' : '#ffffff', this.last === 1 ? 2 : 1); if (this.n >= 5) { this.fx.burst(this.w * 0.7, this.g - 20, ['#ffe14a', '#5ad8ff', '#ff7a9a', '#ffffff'], 40, 110); sfx('sparkle'); this.finish(this.pts / 5); } }
    } else this.a += dt * (2.3 + this.n * 0.25 + G.player.level * 0.9);
  }
  draw(b, w, h) {
    this.w = w; this.g = floorAt(h) + 22; const g = this.g, q = G.beast; b.copy(place('caves', w, h, floorAt(h)), 0, 0);
    const rx = round(w * 0.7); if (this.n < 5) { const s = 1 - this.n * 0.05; b.ell(rx, g - 22 * s, 27 * s, 25 * s, '#1d1430'); b.ell(rx, g - 22 * s, 26 * s, 24 * s, '#6a7898'); b.ell(rx - 3, g - 25 * s, 21 * s, 18 * s, '#9aa6be'); b.ell(rx - 9, g - 34 * s, 8, 5, '#c3cede'); b.rect(rx - 28, g, 56, 3, '#1d1430'); for (let i = 0; i < this.crack; i++) { const a = [[-4, -40, 3, -28], [3, -28, -5, -16], [3, -28, 14, -20], [-5, -16, -16, -12], [14, -20, 10, -6]][i]; b.line(rx + a[0], g + a[1], rx + a[2], g + a[3], '#2c2342', 2); } } else for (let i = 0; i < 5; i++) b.ell(rx + (i - 2) * 12, g - 3, 7, 5, i % 2 ? '#9aa6be' : '#6a7898');
    const a = this.hitT > 0.45 ? (0.7 - this.hitT) / 0.25 : this.hitT > 0 ? this.hitT / 0.45 : 0; putBeast(b, q.id, w * 0.26 + a * w * 0.16, g, { size: SIZE[q.stage], eyes: this.over ? 'happy' : 'mad', up: this.over ? 1 : a > 0 && this.hitT > 0.45, lift: this.over ? abs(sin(G.t * 6)) * 10 : sin(a * PI) * 18, rot: a * 0.2, mouth: a });
    const W = min(140, w - 30), x = (w - W) >> 1, y = h - 26; b.round(x - 3, y - 3, W + 6, 18, 6, '#1d1430'); b.rect(x, y, W, 12, '#e8433c'); b.rect(x + W * 0.32, y, W * 0.36, 12, '#ffd24a'); b.rect(x + W * 0.42, y, W * 0.16, 12, '#5cc04a'); const m = round(x + W / 2 + this.pos() * (W / 2 - 3)); b.rect(m - 3, y - 6, 6, 24, '#1d1430'); b.rect(m - 2, y - 5, 4, 22, '#ffffff');
    for (let i = 0; i < 5; i++) mini(b, 'star', w / 2 - 28 + i * 12, 8, i < this.n ? '#ffd62a' : '#4a4270'); this.fx.draw(b); this.card(b, w, h);
  }
}

export class Dash extends Game {
  constructor() { super('spd'); this.z = 0; this.vz = 0; this.d = 0; this.obs = []; this.next = 1; this.made = 0; this.good = 0; this.trip = 0; this.jumps = 0; this.total = 14; this.coins = 0; }
  down() { if (this.over || this.ready > 0) return; if (this.z <= 0.5) { this.vz = 218; this.jumps = 1; sfx('jump'); } else if (this.jumps === 1) { this.vz = 180; this.jumps = 2; sfx('jump'); } }
  play(dt) {
    const v = [72, 96, 118][G.player.level] * (1 + this.t * 0.012); this.d += v * dt; this.trip = max(0, this.trip - dt); this.vz -= 560 * dt; this.z = max(0, this.z + this.vz * dt); if (this.z <= 0) this.vz = max(0, this.vz);
    if ((this.next -= dt) < 0 && this.made < this.total) { this.made++; const rock = this.made % 3 !== 0; this.obs.push({ x: this.w + 20, rock, k: random() * 3 | 0 }); if (rock && random() < 0.6) this.obs.push({ x: this.w + 20, rock: false, k: 0, extra: 1, high: 1 }); this.next = 1.05 + random() * 0.6; }
    const X = this.w * 0.26;
    for (const o of this.obs) { o.x -= v * dt; if (o.done) continue; if (o.rock) { if (abs(o.x - X) < 11 && this.z < 13) { o.done = 1; this.trip = 0.6; sfx('knock'); G.shake = 3; this.fx.burst(X, this.g - 10, ['#ffffff', '#ffe14a'], 8); } else if (o.x < X - 14) { o.done = 1; this.good++; } } else if (abs(o.x - X) < 17 && this.z > (o.high ? 14 : -1) && this.z < 60) { o.done = o.got = 1; if (!o.extra) this.good++; this.coins++; sfx('coin'); this.fx.burst(o.x, this.g - (o.high ? 48 : 22), ['#ffe14a', '#ffffff'], 7, 40); } }
    this.obs = this.obs.filter(o => o.x > -30 && !o.got); if (this.made >= this.total && !this.obs.length) this.finish(this.good / this.total);
  }
  draw(b, w, h) {
    this.w = w; const f = floorAt(h); this.g = f + 24; const g = this.g, q = G.beast, bg = place('meadow', w, h, f); b.copy(bg, 0, 0);
    const off = round(this.d) % 24; for (let x = -off; x < w; x += 24) { b.rect(x, g + 12, 12, 3, '#4fae4a'); b.rect(x + 14, g + 26, 9, 2, '#4fae4a'); b.rect(x + 5, f + 5, 5, 1, '#3f9a42'); }
    for (const o of this.obs) if (o.rock) { if (o.k === 0) { b.round(o.x - 9, g - 12, 18, 14, 4, '#1d1430'); b.round(o.x - 8, g - 11, 16, 12, 3, '#9a6a3c'); b.ell(o.x, g - 5, 4, 4, '#d8a86a'); } else if (o.k === 1) { b.ell(o.x, g - 5, 10, 8, '#1d1430'); b.ell(o.x, g - 5, 9, 7, '#9aa6be'); b.ell(o.x - 3, g - 8, 3, 2, '#d8e2f0'); } else { b.rect(o.x - 6, g - 14, 12, 15, '#1d1430'); b.rect(o.x - 5, g - 13, 10, 13, '#ff8a2a'); b.rect(o.x - 5, g - 9, 10, 3, '#ffffff'); } } else icon(b, 'star', o.x, g - (o.high ? 48 : 20) + sin(G.t * 6) * 2);
    putBeast(b, q.id, w * 0.26, g, { size: SIZE[q.stage] * 0.92, walk: this.over || this.z > 1 ? undefined : G.t * 16, lift: this.over ? abs(sin(G.t * 6)) * 10 : this.z, up: this.z > 1 || this.over, eyes: this.trip ? 'x' : this.over ? 'happy' : 'open', rot: this.trip ? sin(this.trip * 14) * 0.25 : this.z > 1 ? -0.08 : 0.05, mouth: this.z > 1 ? 0.6 : 0 });
    bar(b, 10, 8, w - 20, 8, this.made / this.total, '#ffd62a'); this.fx.draw(b); this.card(b, w, h);
  }
}

export class Rocks extends Game {
  constructor() { super('tuf'); this.r = []; this.next = 0.2; this.made = 0; this.good = 0; this.total = 18; this.ouch = 0; }
  down(x, y) {
    if (this.over || this.ready > 0) return; let best = null, bd = 24; for (const r of this.r) { const d = hypot(r.x - x, r.y - y) - r.k; if (d < bd) { bd = d; best = r; } }
    if (!best) { this.fx.add({ x, y, life: 0.2, c: '#ffffff', r: 3 }); return; } this.r.splice(this.r.indexOf(best), 1); this.good++; sfx('pop'); this.fx.burst(best.x, best.y, best.c, 14, 80); if (this.good % 5 === 0) this.fx.text(best.x, best.y - 8, this.good, '#ffe14a', 2);
  }
  play(dt) {
    const L = G.player.level, v = [34, 50, 66][L] + this.made * 1.1; this.ouch = max(0, this.ouch - dt);
    if ((this.next -= dt) < 0 && this.made < this.total) { this.made++; this.r.push({ x: 16 + random() * (this.w - 32), y: -12, k: 9 + random() * 5, s: random() * 6, c: [['#ff9a5a', '#a85a3a'], ['#b0a0ff', '#6a58d8'], ['#8fe8ff', '#3a94c4']][random() * 3 | 0] }); this.next = max(0.3, [0.95, 0.75, 0.55][L] - this.made * 0.012); }
    const X = this.w / 2, Y = this.g - 44; for (const r of this.r) { const d = hypot(X - r.x, Y - r.y) || 1; r.x += (X - r.x) / d * v * dt * 0.7; r.y += v * dt; if (random() < dt * 20) this.fx.add({ x: r.x, y: r.y - r.k, vy: -10, life: 0.35, c: '#ffb03a', r: 2.2 }); if (r.y > Y) { r.hit = 1; this.ouch = 0.6; sfx('boing'); this.fx.burst(r.x, r.y, r.c, 8); G.shake = 2; } }
    this.r = this.r.filter(r => !r.hit); if (this.made >= this.total && !this.r.length) this.finish(this.good / this.total);
  }
  draw(b, w, h) {
    this.w = w; const f = floorAt(h); this.g = f + 26; const q = G.beast; b.copy(place('moon', w, h, f), 0, 0);
    putBeast(b, q.id, w / 2, this.g, { size: SIZE[q.stage], eyes: this.over ? 'happy' : this.ouch ? 'x' : 'open', up: this.over || this.ouch > 0, lift: this.over ? abs(sin(G.t * 6)) * 10 : 0, sy: this.ouch ? 1 - this.ouch * 0.3 : 1, sx: this.ouch ? 1 + this.ouch * 0.2 : 1 });
    for (const r of this.r) { b.ell(r.x, r.y, r.k + 1, r.k + 1, '#1d1430'); b.ell(r.x, r.y, r.k, r.k, r.c[1]); b.ell(r.x - 1.5, r.y - 1.5, r.k * 0.75, r.k * 0.75, r.c[0]); b.ell(r.x + 2, r.y + 2, 2, 1.6, r.c[1]); b.ell(r.x - 4, r.y - 2, 1.6, 1.4, r.c[1]); }
    bar(b, 10, 8, w - 20, 8, this.made / this.total, '#4ab8ff'); this.fx.draw(b); this.card(b, w, h);
  }
}
