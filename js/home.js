// Home: where the beast lives. You look after it by touching things, not by picking from menus.
import { G, go, store, putBeast, shadow, SIZE, Sparks, mini, bar, inside } from './app.js';
import { place, floorAt, icon } from './places.js';
import { TEAMS } from './beasts.js';
import { sfx, cry, say } from './sound.js';
import * as R from './rules.js';

const { sin, cos, abs, max, min, hypot, round, random, PI } = Math;
const WISH = { medicine: 'I feel yucky!', meat: 'I am hungry!', moon: 'I am sleepy!', bath: 'I need a bath!', ball: 'Play with me!' };

export class Home {
  constructor() {
    this.music = 'home'; this.fx = new Sparks(); this.mode = null; this.x = null; this.dir = 1; this.act = null; this.actT = 0; this.idle = 1; this.drag = null; this.suds = []; this.sleepy = 0;
    this.toy = null; this.poops = []; this.wishT = 1.5; this.lastWish = ''; this.eggWob = 0; this.taps = 0; this.trail = 0; this.flying = [];
    const b = G.beast; b.seen = G.now();
  }
  resize(w, h) { this.w = w; this.h = h; this.g = floorAt(h); this.y = round(this.g + (h - this.g) * (h > 220 ? 0.42 : 0.08)); if (this.x === null) this.x = w / 2; this.x = min(this.x, w - 20); this.tray = ['meat', 'fruit', 'cake'].map((k, i) => ({ k, x: round(w / 2 + (i - 1) * min(50, w * 0.3)), y: h - 20 })); this.poops = []; }
  enter() {
    const b = G.beast; if (b.stage === R.EGG) say('Tap the egg!'); else if (!b.asleep) { cry(b.id); this.do('wave', 1.2); }
    this.lampX = 0;
  }
  do(a, t) { this.act = a; this.actT = t; this.actLen = t; }
  get zoom() { return max(0.8, min(1.25, this.w / 145, (this.h || 200) / 185)); }
  get size() { const b = G.beast; return SIZE[b.stage] * (0.94 + R.growPart(b) * 0.1) * this.zoom; }
  get tall() { return [54, 42, 52, 58, 68][G.beast.stage] * this.zoom; }
  hit(x, y) { return abs(x - this.x) < 30 && y < this.y + 10 && y > this.y - this.tall - 14; }

  buttons() {
    const b = G.beast, egg = b.stage === R.EGG, want = R.wants(b, G.now()), m = this.mode, z = b.asleep;
    const set = k => () => { if (egg) { say('It has to hatch first! Tap the egg!'); this.eggWob = 1; return; } if (z && k !== 'bed') { this.wakeUp(); } this.setMode(m === k ? null : k); };
    const ask = (ok, f, why) => () => ok ? f() : say(why);
    return [
      { icon: 'meat', on: set('food'), lit: m === 'food', want: want === 'meat' && !m, off: egg, color: '#e8804a' },
      { icon: 'bath', on: set('bath'), lit: m === 'bath', want: want === 'bath' && !m, off: egg, color: '#4ab8e8' },
      { icon: G.player.toy, on: set('toy'), lit: m === 'toy', want: want === 'ball' && !m, off: egg, color: '#5cc04a' },
      { icon: z ? 'sun' : 'moon', on: z ? () => this.wakeUp() : set('bed'), lit: m === 'bed', want: want === 'moon' && !m, off: egg, color: '#5a4ab8' },
      { icon: 'train', on: ask(!egg, () => { if (z) this.wakeUp(); go('gym'); }, 'It has to hatch first! Tap the egg!'), off: egg, color: '#e8a02a' },
      { icon: 'fight', on: ask(!!b.cls, () => { if (z) this.wakeUp(); go('map'); }, egg ? 'It has to hatch first!' : 'Your baby needs to grow a little before it can battle.'), off: !b.cls, color: '#d8433a' },
      { icon: 'book', on: () => go('album'), color: '#8a5ae0' },
      { icon: 'gear', on: () => go('settings'), color: '#6a7898' },
    ];
  }
  setMode(m) {
    this.mode = m; this.drag = null; this.suds = []; this.sleepy = 0; this.toy = null; this.rinse = 0;
    if (m === 'toy') this.toy = { x: this.w * 0.5, y: this.g - 40, vx: 0, vy: 0, held: false, rest: 0 };
    if (m) say({ food: 'Pick some food!', bath: 'Scrub scrub scrub!', toy: 'Throw it!', bed: 'Pet it gently to sleep.' }[m]);
  }
  wakeUp() { const b = G.beast; R.wake(b); sfx('wake'); cry(b.id); this.do('stretch', 1); this.mode = null; }

  // ---------- touching things ----------
  down(x, y, id) {
    if (this.touch) return; const b = G.beast; this.touch = { id, x, y, sx: x, sy: y, moved: 0, t: 0, vx: 0, vy: 0 };
    if (b.stage === R.EGG) { this.rubEgg(1.2); return; }
    if (this.giftBox && inside(x, y, this.giftBox)) { this.touch.kind = 'gift'; go('gift'); return; }
    if (this.nest && inside(x, y, this.nest)) { this.touch.kind = 'gift'; go('retire'); return; }
    if (b.sick && hypot(x - this.w * 0.16, y - (this.h - 26)) < 20) { this.drag = { k: 'medicine', x, y }; return; }
    const p = this.poops.find(p => hypot(x - p.x, y - p.y) < 15); if (p) { this.touch.kind = 'poop'; this.touch.poop = p; return; }
    if (this.mode === 'food') { const f = this.tray.find(f => hypot(x - f.x, y - f.y) < 24); if (f) { this.drag = { k: f.k, x, y }; sfx('pop'); return; } }
    if (this.mode === 'toy' && this.toy) { const t = this.toy; t.held = true; t.fetch = false; t.x = x; t.y = y; this.touch.kind = 'toy'; return; }
    if (this.mode === 'bath') { this.touch.kind = 'scrub'; this.sponge = [x, y]; return; }
    this.touch.kind = this.hit(x, y) ? 'beast' : 'floor';
  }
  move(x, y, id) {
    const t = this.touch; if (!t || t.id !== id) return; const d = hypot(x - t.x, y - t.y); t.moved += d;
    t.vx = t.vx * 0.6 + (x - t.x) * 24; t.vy = t.vy * 0.6 + (y - t.y) * 24; t.x = x; t.y = y;
    const b = G.beast;
    if (b.stage === R.EGG) { if ((this.trail += d) > 16) { this.trail = 0; this.rubEgg(0.5); } return; }
    if (this.drag) { this.drag.x = x; this.drag.y = y; if (abs(x - this.x) > 24) this.dir = x > this.x ? 1 : -1; }
    else if (t.kind === 'toy' && this.toy) { this.toy.x = x; this.toy.y = min(y, this.y); }
    else if (t.kind === 'scrub') { this.sponge = [x, y]; if (this.hit(x, y) && (this.trail += d) > 9) { this.trail = 0; this.scrub(x, y); } }
    else if (this.hit(x, y) && (this.trail += d) > 15) { this.trail = 0; this.stroke(x, y); if (t.kind === 'floor') t.kind = 'beast'; }
  }
  up(x, y, id) {
    const t = this.touch; if (!t || t.id !== id) return; this.touch = null; const b = G.beast; this.sponge = null;
    if (this.drag) { this.drop(this.drag, x, y, t.moved); this.drag = null; return; }
    if (t.kind === 'toy' && this.toy) { const q = this.toy; q.held = false; q.vx = max(-260, min(260, t.vx)); q.vy = max(-300, min(200, t.vy)); if (t.moved < 8) { q.vx = (random() - 0.5) * 160; q.vy = -170; } q.rest = 0; q.live = true; sfx('throw'); return; }
    if (t.kind === 'poop') { const a = t.moved > 6 ? [t.vx, t.vy - 60] : [random() < 0.5 ? -190 : 190, -200]; this.flying.push({ x: t.poop.x, y: t.poop.y, vx: a[0] * 1.2, vy: min(-90, a[1]), t: 0 }); R.flushPoop(b); this.poops = this.poops.filter(p => p !== t.poop); sfx('flick'); if (!b.poops) { this.fx.burst(this.x, this.y - 30, ['#ffffff', '#bff4ff', '#ffe14a']); sfx('sparkle'); } return; }
    if (t.kind === 'beast' && t.moved < 8) this.tickle(x, y);
    if (t.kind === 'floor' && t.moved < 8 && !b.asleep) { this.goal = max(24, min(this.w - 24, x)); this.idle = 2; }
  }
  rubEgg(n) {
    const b = G.beast; R.hurry(b, n); this.eggWob = 1; sfx('knock'); if (random() < 0.4) this.fx.heart(this.w / 2 + random() * 20 - 10, this.y - 50);
    const q = min(4, R.growPart(b) * 5 | 0); if (q !== this.cr) { if (this.cr !== undefined) { sfx('crack'); this.fx.burst(this.w / 2, this.y - 30, ['#ffffff', '#ffe9c0'], 8); } this.cr = q; }
  }
  tickle(x, y) {
    const b = G.beast;
    if (b.asleep) { if (++this.taps >= 2) { this.taps = 0; this.wakeUp(); } else { sfx('snore'); this.do('twitch', 0.4); } return; }
    R.pet(b, 3); sfx('giggle'); this.fx.heart(x, y - 6); const top = y < this.y - this.tall * 0.55;
    this.do(top ? 'giggle' : ['jump', 'spin', 'giggle', 'wave'][random() * 4 | 0], 0.8); if (random() < 0.4) cry(b.id);
  }
  stroke(x, y) {
    const b = G.beast; if (b.asleep) return; this.fx.heart(x, y);
    if (this.mode === 'bed') { this.sleepy += 9; if (random() < 0.4) this.fx.add({ x: this.x + 16, y: this.y - this.tall, vx: 8, vy: -16, life: 1.2, mini: 'z' }); if (this.sleepy >= 100) { R.tuckIn(b, G.now()); this.mode = null; sfx('lull'); say('Good night, ' + b.name + '.'); store(); } else if (random() < 0.25) sfx('yawn'); return; }
    R.pet(b, 1.5); if (random() < 0.5) sfx('heart'); this.do('love', 0.7);
  }
  scrub(x, y) {
    if (this.rinse) return; sfx('scrub'); this.suds.push({ x: x - this.x + random() * 12 - 6, y: y - this.y + random() * 12 - 6, r: 3 + random() * 4 }); this.do('love', 0.4);
    if (random() < 0.3) this.fx.add({ x, y, vx: random() * 20 - 10, vy: -18, life: 1.4, c: '#d8f4ff', r: 2.6 });
    if (this.suds.length >= 26) { this.rinse = 1.5; sfx('rinse'); }
  }
  drop(d, x, y, moved) {
    const near = hypot(x - this.x, y - (this.y - this.tall * 0.6)) < 46 || moved < 8;
    if (d.k === 'medicine') { if (near) { R.medicine(G.beast); sfx('gulp'); this.fx.burst(this.x, this.y - 40, ['#8dff5a', '#ffffff']); this.do('jump', 1); say('All better!'); } return; }
    if (near) this.feed(d.k, x, y); else this.meal = { k: d.k, x: max(20, min(this.w - 20, x)), y, vy: 0 };
  }
  feed(k) {
    const b = G.beast;
    if (!R.eat(b, k)) { this.do('no', 0.8); sfx('no'); say('I am full!'); return; }
    this.eating = { k, t: 0, n: 0 }; this.do('eat', 1.3);
  }

  // ---------- living ----------
  update(dt) {
    const b = G.beast, now = G.now(); b.seen = now; this.fx.update(dt); this.eggWob = max(0, this.eggWob - dt * 2);
    if (R.readyToGrow(b) && !this.touch && !b.asleep && !this.eating && (this.growT = (this.growT || 0) + dt) > 0.6) { go('grow'); return; }
    if (b.stage === R.EGG) { this.x = this.w / 2; return; }
    if (this.actT > 0 && (this.actT -= dt) <= 0) this.act = null;
    if (this.touch && this.touch.kind === 'beast' && !b.asleep) this.idle = 1.5;
    // poops sit where they landed
    while (this.poops.length > b.poops) this.poops.pop();
    while (this.poops.length < b.poops) { const i = this.poops.length; this.poops.push({ x: round(this.w * [0.82, 0.2, 0.66, 0.36][i]), y: round(this.g + (this.h - this.g) * [0.62, 0.72, 0.22, 0.2][i]) }); }
    for (const p of this.flying) { p.t += dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } this.flying = this.flying.filter(p => p.t < 1.6);
    if (this.eating) { const e = this.eating; e.t += dt; if (e.t > (e.n + 1) * 0.36) { e.n++; sfx(e.n > 2 ? 'gulp' : 'munch'); this.fx.burst(this.x + this.dir * 12, this.y - this.tall * 0.62, { meat: ['#d8743a', '#a8502a'], fruit: ['#e8333c', '#fff0d0'], cake: ['#ff9ac0', '#fff0d0'] }[e.k], 5, 40); if (e.n > 2) { this.eating = null; this.fx.heart(this.x, this.y - this.tall); cry(b.id); this.do('happy', 0.9); } } }
    if (this.rinse > 0) { for (let i = 0; i < 3; i++) this.fx.add({ x: this.x + random() * 70 - 35, y: this.y - this.tall - 30, vy: 190, life: 0.45, c: '#8fd8ff', r: 1.6 }); if (random() < dt * 40) this.suds.shift(); if ((this.rinse -= dt) <= 0) { this.suds = []; R.wash(b); this.rinse = 0; this.mode = null; sfx('sparkle'); this.fx.burst(this.x, this.y - 30, ['#ffffff', '#ffe14a', '#bff4ff'], 22); this.do('jump', 1); say('Squeaky clean!'); } }
    if (this.meal) { const m = this.meal; if (m.y < this.y) { m.vy += 500 * dt; m.y = min(this.y, m.y + m.vy * dt); } this.goal = m.x - this.dir * 14; if (abs(this.x - this.goal) < 6 && m.y >= this.y) { this.meal = null; this.goal = null; this.feed(m.k); } }
    if (this.toy) this.play(dt);
    if (b.asleep) { this.goal = null; this.mode = this.mode === 'bed' ? null : this.mode; if (random() < dt * 0.8) this.fx.add({ x: this.x + 18, y: this.y - this.tall * 0.8, vx: 7, vy: -14, life: 1.8, mini: 'z' }); return; }
    // wander about
    const busy = this.mode === 'bath' || this.mode === 'bed' || this.drag || this.eating || (this.touch && this.touch.kind === 'beast');
    if (!busy && this.goal == null && this.mode !== 'toy') { if ((this.idle -= dt) < 0) { this.idle = 1.5 + random() * 3; if (random() < 0.6) this.goal = 30 + random() * (this.w - 60); else this.do(['jump', 'wave', 'look'][random() * 3 | 0], 0.9); } }
    if (this.goal != null && !this.eating) { const d = this.goal - this.x, v = this.mode === 'toy' || this.meal ? 95 : 34; if (abs(d) < 3) this.goal = null; else { this.dir = d > 0 ? 1 : -1; this.x += this.dir * min(abs(d), v * dt); this.walk = (this.walk || 0) + dt * v * 0.24; } }
    const want = R.wants(b, now); if (want && !this.mode) { if ((this.wishT -= dt) < 0) { this.wishT = 14; say(WISH[want]); } } else this.wishT = 1.2;
  }
  play(dt) {
    const t = this.toy, k = G.player.toy, floaty = k === 'balloon' ? 0.16 : k === 'saucer' ? 0.35 : 1, spring = { ball: 0.72, bone: 0.35, saucer: 0.2, star: 0.92, balloon: 0.5 }[k];
    if (!t.held) {
      t.vy += 520 * floaty * dt; t.vx *= 1 - dt * (floaty < 1 ? 0.9 : 0.35); if (floaty < 1) t.vy *= 1 - dt * (k === 'balloon' ? 2.2 : 1.6); t.x += t.vx * dt; t.y += t.vy * dt;
      if (t.x < 9 || t.x > this.w - 9) { t.x = max(9, min(this.w - 9, t.x)); t.vx *= -0.8; sfx('knock'); } if (t.y < 10) { t.y = 10; t.vy = abs(t.vy) * 0.6; }
      if (t.y > this.y - 7) { t.y = this.y - 7; if (abs(t.vy) > 40) sfx('boing'); t.vy *= -spring; if (abs(t.vy) < 45) t.vy = 0; t.vx *= 0.8; }
      if (t.live) {
        this.goal = max(20, min(this.w - 20, t.x)); const dx = abs(t.x - this.x), dy = this.y - t.y;
        if (dx < 15 && dy < this.tall + 8) { // caught it: bop it back up
          R.fetch(G.beast); sfx('boing'); cry(G.beast.id); this.fx.heart(this.x, this.y - this.tall); this.do('jump', 0.6); t.vy = floaty < 1 ? -190 : -260; const to = this.touch ? 0 : (this.w / 2 - this.x) * 1.3; t.vx = to + random() * 60 - 30; t.hits = (t.hits || 0) + 1; if (t.hits % 3 === 0) { t.live = false; this.goal = null; this.fx.burst(this.x, this.y - 40, ['#ffe14a', '#ff7a9a', '#8fe8ff'], 14); }
        }
      }
    }
  }

  // ---------- drawing ----------
  pose() {
    const b = G.beast, a = this.act, k = this.actLen ? 1 - this.actT / this.actLen : 0, m = R.mood(b), p = { t: G.t, size: this.size, eyes: 'open' };
    if (m === 'great') p.eyes = sin(G.t * 0.8) > 0.55 ? 'happy' : 'open'; if (m === 'sad' || m === 'sick') p.eyes = 'sad'; if (m === 'grumpy') p.eyes = 'mad';
    if (this.goal != null && !this.eating) p.walk = this.walk;
    if (a === 'jump') { p.lift = abs(sin(k * PI * 2)) * 16; p.eyes = 'happy'; p.up = 1; } if (a === 'spin') { p.sx = cos(k * PI * 4); if (abs(p.sx) < 0.15) p.sx = 0.15; p.eyes = 'happy'; } if (a === 'giggle') { p.rot = sin(G.t * 26) * 0.07; p.eyes = 'happy'; p.mouth = 0.6; }
    if (a === 'wave' || a === 'stretch') { p.up = 1; p.eyes = 'happy'; if (a === 'stretch') { p.sy = 1 + sin(k * PI) * 0.14; p.mouth = 0.8; } } if (a === 'love' || a === 'happy') p.eyes = 'happy'; if (a === 'no') { p.rot = sin(G.t * 18) * 0.05; p.eyes = 'shut'; } if (a === 'look') p.look = sin(G.t * 3);
    if (this.eating) { p.mouth = abs(sin(G.t * 11)); p.eyes = 'happy'; } if (this.drag) { p.mouth = hypot(this.drag.x - this.x, this.drag.y - (this.y - this.tall * 0.6)) < 60 ? 1 : 0.35; p.look = 1; p.eyes = 'open'; }
    if (this.mode === 'bed') { p.eyes = this.sleepy > 40 ? 'shut' : 'open'; p.mouth = sin(G.t * 1.5) > 0.7 ? 0.8 : 0; } if (b.asleep) { p.eyes = 'shut'; p.sy = 0.95 + sin(G.t * 1.8) * 0.025; p.sx = 1.03; p.t = G.t * 0.3; } if (a === 'twitch') p.rot = sin(G.t * 30) * 0.03;
    return p;
  }
  draw(b, w, h) {
    if (this.w !== w || this.h !== h) this.resize(w, h);
    const q = G.beast, P = G.player, now = G.now(), night = R.isNight(now); b.copy(place(P.room, w, h, this.g), 0, 0);
    if (night && !q.asleep) b.tint(0, 0, w, h, '#141050', 0.3);
    if (q.stage === R.EGG) {
      const e = this.eggWob, c = R.growPart(q); b.ell(w / 2, this.y + 3, 32, 7, '#a8743a'); b.ell(w / 2, this.y + 1, 28, 5, '#d8a85a'); for (let i = -3; i < 4; i++) b.line(w / 2 + i * 9 - 5, this.y + 4, w / 2 + i * 9 + 4, this.y, '#8a5a2c');
      putBeast(b, 'egg', w / 2, this.y + 2, { egg: R.EGGS.indexOf(q.egg), size: 1.5 * this.zoom, rot: sin(G.t * 24) * 0.12 * e + (sin(G.t * 1.3) > 0.9 ? sin(G.t * 30) * 0.04 : 0), crack: c }, { noShadow: 1 });
      this.fx.draw(b); const y = this.y - 74 + sin(G.t * 5) * 4; if (e < 0.1) icon(b, 'hand', w / 2 + 34, y + 44); bar(b, w / 2 - 34, 16, 68, 8, c, '#ffd24a'); mini(b, 'heart', w / 2 - 46, 16); return;
    }
    if (R.giftWaiting(P, now)) { const x = round(w * 0.86), y = this.g + 6 - abs(sin(G.t * 4)) * 4; shadow(b, x, this.g + 16, 10); icon(b, 'gift', x, round(y)); this.giftBox = { x: x - 16, y: y - 18, w: 32, h: 36 }; } else this.giftBox = null;
    if (R.readyToRetire(q)) { const x = round(w * 0.14), y = this.g + 6; b.ell(x, y + 9, 13, 4, '#a8743a'); icon(b, 'egg' + (R.EGGS.indexOf(q.egg)), x, round(y - abs(sin(G.t * 3)) * 2)); if ((G.t * 2 | 0) % 2) mini(b, 'star', x + 7, y - 14); this.nest = { x: x - 16, y: y - 16, w: 32, h: 32 }; } else this.nest = null;
    for (const p of this.poops) if (p.y < this.y) { shadow(b, p.x, p.y + 9, 9); icon(b, 'poop', p.x, p.y); }
    const p = this.pose(), at = putBeast(b, q.id, round(this.x), this.y, p, { flip: this.dir < 0 });
    if (q.asleep) { const c = TEAMS[P.icon % 6], x = round(this.x); b.round(x - 34, this.y - 13, 68, 19, 7, '#1d1430'); b.round(x - 33, this.y - 12, 66, 17, 6, c); b.rect(x - 31, this.y - 9, 62, 3, '#ffffff'); for (let i = -2; i < 3; i++) b.ell(x + i * 13, this.y, 2.5, 2.5, '#ffe9a0'); }
    if (q.sick) { const [x, y] = at.head; if (sin(G.t * 3) > 0) mini(b, 'drop', x + 12, y + 4, '#8dff5a'); }
    if (q.clean < 35) for (let i = 0; i < 3; i++) { const a = G.t * 2.4 + i * 2.1; b.rect(this.x + cos(a) * 28, this.y - 34 + sin(a * 1.7) * 15, 2, 2, '#4a3a20'); b.px(this.x + cos(a) * 28 + 2, this.y - 35 + sin(a * 1.7) * 15, '#ffffff'); }
    for (const s of this.suds) { b.ell(this.x + s.x, this.y + s.y, s.r, s.r, '#a8dcf4'); b.ell(this.x + s.x, this.y + s.y, s.r - 1, s.r - 1, '#ffffff'); }
    for (const p of this.poops) if (p.y >= this.y) { shadow(b, p.x, p.y + 9, 9); icon(b, 'poop', p.x, p.y); if (sin(G.t * 3 + p.x) > 0.3) b.line(p.x - 5, p.y - 14, p.x - 3, p.y - 18, '#b8d86a'); }
    for (const p of this.flying) icon(b, 'poop', p.x, p.y);
    if (this.meal) icon(b, this.meal.k, this.meal.x, this.meal.y - 9); if (this.eating) { const [x, y] = at.mouth, n = this.eating.n; icon(b, this.eating.k, x + this.dir * (14 - n * 4), y + 1); }
    if (this.toy) { const t = this.toy; if (!t.held) shadow(b, t.x, this.y + 1, 7); icon(b, P.toy, t.x, t.y); }
    if (this.rinse > 0) { icon(b, 'bath', this.x, this.y - this.tall - 34); }
    if (q.asleep) { b.tint(0, 0, w, h, '#0c0a38', 0.52); }
    if (this.mode === 'bed') b.tint(0, 0, w, h, '#0c0a38', 0.2 + this.sleepy * 0.003);
    const want = R.wants(q, now); if (want && !this.mode && !this.eating) { const x = max(20, min(w - 20, at.head[0] + this.dir * 24)), y = max(44, at.top - 8); b.ell(x, y, 16, 14, '#1d1430'); b.ell(x, y, 15, 13, '#ffffff'); b.ell(x - this.dir * 13, y + 14, 4, 3.4, '#1d1430'); b.ell(x - this.dir * 13, y + 14, 3, 2.4, '#ffffff'); icon(b, want === 'ball' ? P.toy : want, x, y); }
    this.fx.draw(b);
    if (this.mode === 'food') { b.round(4, h - 42, w - 8, 38, 6, '#1d1430'); b.round(5, h - 41, w - 10, 36, 5, '#f6e2b8'); for (const f of this.tray) { b.ell(f.x, f.y + 6, 17, 5, '#ffffff'); if (!(this.drag && this.drag.k === f.k)) icon(b, f.k, f.x, f.y - round(abs(sin(G.t * 4 + f.x)) * 2)); } }
    if (q.sick && !(this.drag && this.drag.k === 'medicine')) icon(b, 'medicine', round(w * 0.16), h - 26 - round(abs(sin(G.t * 4)) * 5));
    if (this.mode === 'bed') { bar(b, w / 2 - 36, h - 14, 72, 8, this.sleepy / 100, '#8f7bff'); if (!this.touch) icon(b, 'hand', this.x + sin(G.t * 3) * 20, this.y - 24); }
    if (this.mode === 'bath' && !this.rinse) { bar(b, w / 2 - 36, h - 14, 72, 8, this.suds.length / 26, '#8fd8ff'); const [x, y] = this.sponge || [this.x + sin(G.t * 3) * 26, this.y - 30]; icon(b, 'bath', x, y); }
    if (this.drag) icon(b, this.drag.k, this.drag.x, this.drag.y - 6);
    // the four needs, along the top
    const bw = (w - 10) / 4 | 0; b.tint(0, 0, w, 15, '#1d1430', 0.55); [['meat', q.food, '#ff9a4a'], ['heart', q.happy, '#ff5a7a'], ['drop', q.clean, '#4ab8ff'], ['bolt', q.energy, '#ffd62a']].forEach(([m, v, c], i) => { const x = 6 + i * bw, low = v < 30 && sin(G.t * 7) > 0; mini(b, m, x, 4, low ? '#ffffff' : undefined); bar(b, x + 10, 4, bw - 14, 7, v / 100, v < 30 ? '#ff4a4a' : c); });
    if (this.mode !== 'food' && !this.mode) b.text(q.name, w / 2, h - 11, '#ffffff', { align: 'c', line: '#1d1430' });
  }
}
