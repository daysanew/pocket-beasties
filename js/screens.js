// All the other screens: title, players, eggs, growing up, picking a class, the album, settings and so on.
import { G, go, store, layout, putBeast, Sparks, mini, bar, inside, SIZE } from './app.js';
import { place, floorAt, icon, iconBuf, paintShell } from './places.js';
import { TEAMS } from './beasts.js';
import { sfx, say, cry, audio } from './sound.js';
import { qr } from './qr.js';
import * as R from './rules.js';

const { sin, cos, abs, max, min, round, random, PI } = Math;
const FACES = ['scorchit', 'orbeep', 'sproutle', 'nebbit', 'cindertail', 'flitterfern']; // one little face for each player
const LINE = '#1d1430';
const card = (b, r, c, lit) => { if (lit) b.round(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 8, '#ffe14a'); b.panel(r.x, r.y, r.w, r.h, c, 7); };
export function grid(n, w, h, top, bot, cols, maxH = 80) { const rows = Math.ceil(n / cols), g = 5, cw = ((w - 8 - g * (cols - 1)) / cols) | 0, ch = min(maxH, ((h - top - bot - g * (rows - 1)) / rows) | 0); return Array.from({ length: n }, (_, i) => ({ x: ((w - cw * cols - g * (cols - 1)) >> 1) + i % cols * (cw + g), y: top + (i / cols | 0) * (ch + g), w: cw, h: ch })); }
const cols = (w, h, n = 2) => w > h * 1.15 ? n + 1 : n;

export class Title {
  constructor() { this.full = true; this.music = 'home'; this.shell = 'cherry'; this.fx = new Sparks(); }
  start() { const some = G.save.players.filter(Boolean); if (!some.length) go('newface', { slot: 0 }); else if (some.length === 1 && !G.challenge) { G.who = G.save.players.findIndex(Boolean); go('home'); } else go('who'); }
  buttons() { return [{ icon: 'games', on: () => { store(); location.href = G.homeUrl; }, color: '#8a5ae0' }, { icon: G.save.sound ? 'sound' : 'mute', on: () => toggle('sound') }, { icon: 'who', on: () => go('who') }, { icon: 'next', on: () => this.start(), color: '#5cc04a', want: 1 }]; }
  down() { sfx('tap'); this.start(); }
  update(dt) { this.fx.update(dt); }
  draw(b, w, h) {
    const g = floorAt(h), wide = w > h * 1.2; b.copy(place('meadow', w, h, g), 0, 0); const t = G.t, z = w > 230 ? 3 : 2, y = round(h * 0.12);
    if (wide) b.text('POCKET BEASTIES', w / 2, y + sin(t * 2) * 2, '#ffe14a', { align: 'c', zoom: z, line: LINE }); else { b.text('POCKET', w / 2, y + sin(t * 2) * 2, '#ffffff', { align: 'c', zoom: 3, line: LINE }); b.text('BEASTIES', w / 2, y + 30 + sin(t * 2 + 0.5) * 2, '#ffe14a', { align: 'c', zoom: 3, line: LINE }); }
    const L = ['infernox', 'titanaut', 'prismaria'], k = R.CLASSES; L.forEach((id, i) => putBeast(b, id, w * [0.2, 0.52, 0.82][i], g + [8, 26, 10][i], { t: t + i, size: wide ? 0.8 : w < 175 ? 0.72 : 0.8, gear: (t * 0.4 + i * 0.3 | 0) % 2 ? k[i] : null, team: TEAMS[i], eyes: 'happy', up: 1 }, { flip: i === 2 }));
    ['flick', 'bobbud', 'twinklet'].forEach((id, i) => putBeast(b, id, w * (wide ? 0.36 + i * 0.29 : 0.3 + i * 0.2), h - 12, { t: t + i, size: 1, lift: abs(sin(t * 4 + i)) * 7, walk: t * 6 }));
  }
}
function toggle(k) { G.save[k] = !G.save[k]; audio[k] = G.save[k]; store(); if (k === 'voice') say('Hello!'); if (!G.save.sound && globalThis.speechSynthesis) speechSynthesis.cancel(); }

export class Who {
  constructor(a) { this.full = true; this.music = 'home'; this.shell = 'sky'; this.edit = false; this.ask = null; this.back = a.back; }
  enter() { say(G.challenge ? 'A challenger! Who is playing?' : 'Who is playing?'); }
  buttons() { if (this.ask) return [{ icon: 'back', on: () => { this.ask = null; } }]; return [{ icon: 'back', on: () => go('title') }, null, null, { icon: 'trash', lit: this.edit, on: () => { this.edit = !this.edit; }, color: '#8a86a0' }]; }
  cells(w, h) { return grid(6, w, h, 22, 6, cols(w, h)); }
  down(x, y) {
    const w = G.view.w, h = G.view.h;
    if (this.ask) { const i = grid(4, w, h, h * 0.5 | 0, 10, 2, 40).findIndex(r => inside(x, y, r)); if (i < 0) return; if (this.ask.opts[i] === this.ask.a * this.ask.b) { G.save.old[this.ask.slot] = G.save.players[this.ask.slot]; G.save.players[this.ask.slot] = null; if (G.who === this.ask.slot) G.who = -1; store(); sfx('flick'); } else sfx('no'); this.ask = null; this.edit = false; return; }
    const i = this.cells(w, h).findIndex(r => inside(x, y, r)); if (i < 0) return; const p = G.save.players[i], old = G.save.old[i]; sfx('tap');
    if (this.edit) { if (p) { const a = 6 + (random() * 4 | 0), b = 6 + (random() * 4 | 0), v = a * b, o = [v, v + a, v - b, v + 10].sort(() => random() - 0.5); this.ask = { slot: i, a, b, opts: o }; } else if (old) { G.save.players[i] = old; G.save.old[i] = null; this.edit = false; store(); sfx('sparkle'); } return; }
    if (!p) { go('newface', { slot: i }); return; } G.who = i; G.save.last = i; store();
    if (G.challenge) { if (p.beast.cls) go('fight', { friend: G.challenge }); else { say('Your beastie needs to grow a little before it can battle.'); go('home'); } } else go('home');
  }
  update() {}
  draw(b, w, h) {
    b.grad(0, 0, w, h, ['#3b2f7a', '#6a4ab8']);
    if (this.ask) { b.text('GROWN-UPS:', w / 2, h * 0.12, '#ffffff', { align: 'c' }); b.text('START THIS PLAYER OVER?', w / 2, h * 0.12 + 14, '#ffffff', { align: 'c' }); b.text(this.ask.a + ' * ' + this.ask.b + ' = ?', w / 2, h * 0.32, '#ffe14a', { align: 'c', zoom: 2, line: LINE }); grid(4, w, h, h * 0.5 | 0, 10, 2, 40).forEach((r, i) => { card(b, r, '#5a6ad8'); b.text(this.ask.opts[i], r.x + r.w / 2, r.y + r.h / 2 - 7, '#ffffff', { align: 'c', zoom: 2 }); }); return; }
    b.text(G.challenge ? 'CHALLENGER!' : "WHO'S PLAYING?", w / 2, 8, '#ffe14a', { align: 'c', line: LINE });
    this.cells(w, h).forEach((r, i) => {
      const p = G.save.players[i], x = r.x + r.w / 2, y = r.y + r.h; card(b, r, p ? TEAMS[p.icon % 6] : '#4a3f7a'); b.clip(r.x + 2, r.y + 2, r.w - 4, r.h - 5);
      if (p) { const q = p.beast; putBeast(b, q.id, x, y - 15, { t: G.t + i, egg: R.EGGS.indexOf(q.egg), size: q.stage < 2 ? 1 : [0, 0, 0.95, 0.85, 0.72][q.stage] * min(1, r.h / 66), eyes: q.asleep ? 'shut' : 'happy' }); b.text(q.name, x, y - 12, '#ffffff', { align: 'c', line: LINE }); if (this.edit) icon(b, 'trash', r.x + r.w - 14, r.y + 14); } else if (this.edit && G.save.old[i]) icon(b, 'undo', x, y - r.h / 2); else b.text('+', x, y - r.h / 2 - 9, '#b8a8ff', { align: 'c', zoom: 3 }); b.noClip();
    });
  }
}

export class NewFace {
  constructor(a) { this.full = true; this.slot = a.slot; this.shell = 'sky'; this.music = 'home'; }
  enter() { say('Pick your color!'); }
  buttons() { return [{ icon: 'back', on: () => go(G.save.players.some(Boolean) ? 'who' : 'title') }]; }
  down(x, y) { const i = grid(6, G.view.w, G.view.h, 22, 6, cols(G.view.w, G.view.h)).findIndex(r => inside(x, y, r)); if (i >= 0) { sfx('tap'); go('neweggs', { slot: this.slot, face: i }); } }
  update() {}
  draw(b, w, h) { b.grad(0, 0, w, h, ['#3b2f7a', '#6a4ab8']); b.text('PICK YOUR COLOR', w / 2, 8, '#ffe14a', { align: 'c', line: LINE }); grid(6, w, h, 22, 6, cols(w, h)).forEach((r, i) => { card(b, r, TEAMS[i]); putBeast(b, FACES[i], r.x + r.w / 2, r.y + r.h - 9, { t: G.t + i * 0.7, size: 0.9 * min(1, r.h / 60), eyes: 'happy', up: sin(G.t * 2 + i) > 0.4 }); }); }
}

export class Eggs { // choosing an egg, for a new player or after a beast has lived a full life
  constructor(a) { this.full = true; this.a = a; this.shell = a.again ? undefined : 'sky'; this.music = 'home'; }
  enter() { say('Pick an egg!'); }
  buttons() { return [{ icon: 'back', on: () => this.a.again ? go('home') : go('newface', { slot: this.a.slot }) }]; }
  spots(w, h) { return [0, 1, 2].map(i => ({ x: round(w * (0.2 + i * 0.3)), y: floorAt(h) + 14 + (i === 1 ? 14 : 0) })); }
  down(x, y) {
    const i = this.spots(G.view.w, G.view.h).findIndex(s => abs(x - s.x) < 27 && y < s.y + 14 && y > s.y - 76); if (i < 0) return; sfx('coin'); const egg = R.EGGS[i], now = G.now();
    if (this.a.again) R.retire(G.player, egg, now); else { const p = R.newPlayer(this.a.face, now, egg); p.shell = ['cherry', 'sky'][this.a.face % 2]; G.save.players[this.a.slot] = p; G.who = G.save.last = this.a.slot; }
    store(); go('home');
  }
  update() {}
  draw(b, w, h) { b.copy(place('forest', w, h, floorAt(h)), 0, 0); b.text('PICK AN EGG', w / 2, 14, '#ffe14a', { align: 'c', zoom: w > 150 ? 2 : 1, line: LINE }); this.spots(w, h).forEach((s, i) => { b.ell(s.x, s.y + 1, 24, 6, '#a8743a'); b.ell(s.x, s.y, 20, 4, '#d8a85a'); putBeast(b, 'egg', s.x, s.y, { egg: i, size: 1.3, rot: sin(G.t * 3 + i * 2) * 0.07 }, { noShadow: 1 }); }); }
}

export class Grow { // the big moment
  constructor() { this.full = true; this.music = null; this.fx = new Sparks(); this.T = 0; this.from = G.beast.id; this.old = G.beast.stage; this.egg = R.EGGS.indexOf(G.beast.egg); this.to = R.nextForm(G.beast); }
  enter() { say(this.old ? 'Something is happening!' : 'It is hatching!'); sfx('grow'); }
  buttons() { return this.T > 3.4 ? [null, null, null, { icon: 'yes', on: () => this.next(), color: '#5cc04a', want: 1 }] : []; }
  down() { if (this.T > 3.6) this.next(); }
  next() { if (this.left) return; this.left = true; go(this.old === R.BABY ? 'class' : 'home'); }
  update(dt) { const was = this.T; this.T += dt; this.fx.update(dt); const T = this.T; if (T < 2.4 && random() < dt * 50) { const a = random() * 6.28; this.fx.add({ x: this.w / 2 + cos(a) * 80, y: this.g - 34 + sin(a) * 80, vx: -cos(a) * 130, vy: -sin(a) * 130, life: 0.55, c: ['#ffffff', '#ffe14a', '#8fe8ff'][random() * 3 | 0], r: 2 }); } if (was < 1.2 && T >= 1.2) sfx('grow'); if (was < 2.6 && T >= 2.6) { R.evolve(G.beast); G.player.album[G.beast.id] = 2; store(); sfx('tada'); cry(this.to); G.shake = 6; this.fx.burst(this.w / 2, this.g - 34, ['#ffe14a', '#ff7a9a', '#8fe8ff', '#ffffff'], 60, 150); say((this.old ? 'It grew into ' : 'It is ') + R.nameOf(this.to) + '!'); } }
  draw(b, w, h) {
    this.w = w; this.g = floorAt(h) + 14; const T = this.T, g = this.g, done = T >= 2.6, x = w / 2; b.copy(place(G.player.room, w, h, floorAt(h)), 0, 0); b.tint(0, 0, w, h, '#0c0a38', done ? max(0.25, 0.75 - (T - 2.6)) : min(0.75, T));
    for (let i = 0; i < 10; i++) { const a = G.t * 0.7 + i * PI / 5, R1 = 150; if (T > 0.8) b.poly([[x, g - 34], [x + cos(a) * R1, g - 34 + sin(a) * R1], [x + cos(a + 0.16) * R1, g - 34 + sin(a + 0.16) * R1]], done ? '#5a4ab8' : '#3a2f7a'); }
    const fl = !done && T > 0.6, swap = fl && sin(T * T * 9) > 0, id = done || swap ? this.to : this.from, st = done || swap ? this.old + 1 : this.old;
    putBeast(b, id, x, g, { egg: this.egg, size: SIZE[st], crack: 1, rot: fl ? sin(T * 40) * 0.04 : 0, eyes: done ? 'happy' : 'shut', up: done, lift: done ? abs(sin(G.t * 5)) * 10 : 0 }, { solid: fl ? '#ffffff' : 0 });
    this.fx.draw(b); if (done) { b.text(R.nameOf(this.to), x, 16, '#ffe14a', { align: 'c', zoom: b.textWidth(R.nameOf(this.to), 2) < w - 10 ? 2 : 1, line: LINE }); } if (done && T < 2.72) b.tint(0, 0, w, h, '#ffffff', 0.9);
  }
}

export class PickClass { // a sword, a wand and a blaster fall from the sky
  constructor() { this.full = true; this.music = 'map'; this.T = 0; this.pick = -1; this.fx = new Sparks(); this.thud = 0; }
  enter() { say('Look! Pick one!'); }
  buttons() { return this.pick >= 0 ? [null, null, null, { icon: 'yes', on: () => this.done(), color: '#5cc04a', want: 1 }] : []; }
  done() { if (this.left) return; this.left = true; G.beast.cls = R.CLASSES[this.pick]; store(); sfx('win'); say('Your beastie is a ' + G.beast.cls + '! Now it can battle!'); go('home'); }
  spots(w, h) { return [0, 1, 2].map(i => ({ x: round(w * (0.19 + i * 0.31)), y: h - 26 })); }
  down(x, y) { const i = this.spots(G.view.w, G.view.h).findIndex(s => abs(x - s.x) < 26 && y > s.y - 40); if (i >= 0 && this.T > 1.2) { this.pick = i; sfx('suit'); say(['Warrior! Swipe with a sword!', 'Wizard! Draw magic shapes!', 'Trooper! Blast the targets!'][i]); this.fx.burst(this.w / 2, this.g - 34, [['#7ff4ff', '#ffffff'], ['#c86bff', '#ffe14a'], ['#8dff5a', '#ffffff']][i], 30, 100, 0); } }
  update(dt) { this.T += dt; this.fx.update(dt); const n = min(3, (this.T - 0.55) / 0.25 | 0); if (n > this.thud) { this.thud = n; sfx('bang'); G.shake = 4; } }
  draw(b, w, h) {
    const g = this.g = round(h * 0.62); this.w = w; b.copy(place(G.player.room, w, h, round(h * 0.52)), 0, 0); const c = R.CLASSES[this.pick]; b.text(c ? c : 'PICK ONE!', w / 2, 14, '#ffe14a', { align: 'c', zoom: 2, line: LINE });
    putBeast(b, G.beast.id, w / 2, g, { size: 1.4, gear: c, team: TEAMS[G.player.icon % 6], eyes: this.T < 0.9 ? 'open' : 'happy', arm: c ? sin(G.t * 4) * 0.8 : 0, up: !c && this.T > 1.2, lift: !c && this.T < 1.4 ? abs(sin(this.T * 9)) * 5 : 0 });
    this.spots(w, h).forEach((s, i) => { const k = min(1, max(0, (this.T - 0.3 - i * 0.25) / 0.25)), y = -30 + (s.y + 30) * k * k; if (k <= 0) return; if (k === 1) card(b, { x: s.x - 23, y: s.y - 21, w: 46, h: 42 }, ['#3a8ab8', '#6a3ab8', '#3f8a3a'][i], this.pick === i); const z = k === 1 && this.pick < 0 ? abs(sin(G.t * 4 + i)) * 4 : 0; icon(b, R.CLASSES[i], s.x, y - z); }); this.fx.draw(b);
  }
}

export class Gift {
  constructor() { this.full = true; this.T = 0; this.open = 0; this.fx = new Sparks(); }
  enter() { say('A present! Tap it!'); }
  buttons() { return this.open > 0.8 ? [null, null, null, { icon: 'yes', on: () => go('home'), color: '#5cc04a', want: 1 }] : []; }
  down() { if (!this.open) { this.open = 0.001; this.g = R.openGift(G.player, G.now()); store(); sfx('tada'); G.shake = 4; this.fx.burst(this.w / 2, this.h * 0.55, ['#ffe14a', '#ff5a9a', '#5ad8ff', '#8dff5a'], 50, 140); say(this.g.toy ? 'A new toy!' : this.g.shell ? 'A new shell!' : 'You got stronger!'); layout(); } else if (this.open > 0.9) go('home'); }
  update(dt) { this.T += dt; this.fx.update(dt); if (this.open) this.open += dt; }
  draw(b, w, h) {
    this.w = w; this.h = h; const x = w / 2, y = round(h * 0.6); b.grad(0, 0, w, h, ['#ff8ab8', '#ffd0a0']); for (let i = 0; i < 8; i++) { const a = G.t * 0.5 + i * PI / 4; b.poly([[x, y - 20], [x + cos(a) * 220, y - 20 + sin(a) * 220], [x + cos(a + 0.35) * 220, y - 20 + sin(a + 0.35) * 220]], '#ffb8c8'); }
    if (!this.open) { const s = abs(sin(this.T * 5)) * 5; b.ell(x, y + 26, 40, 7, '#d86a8a'); b.panel(x - 32, y - 24 - s, 64, 48, '#e8433c', 4); b.rect(x - 6, y - 23 - s, 12, 45, '#ffe14a'); b.panel(x - 36, y - 34 - s, 72, 15, '#ff6a5a', 4); b.rect(x - 6, y - 33 - s, 12, 12, '#ffe14a'); b.ell(x - 13, y - 41 - s, 12, 7, '#ffd24a'); b.ell(x + 13, y - 41 - s, 12, 7, '#ffd24a'); icon(b, 'hand', x + 36, y + 34 + s); } else { const q = this.g, k = min(1, this.open * 3), Y = round(y - k * 30); if (q.shell) { b.round(x - 27, Y - 35, 54, 70, 13, LINE); const r = { x: x - 25, y: Y - 33 }; paintShell(b, q.shell, r.x + 4, r.y, 42, 66); b.round(x - 17, Y - 24, 34, 28, 4, LINE); b.rect(x - 15, Y - 22, 30, 24, '#bff0c8'); for (const i of [-11, 0, 11]) b.ell(x + i, Y + 18, 4, 4, '#ffe14a'); } else { b.ell(x, Y, 32, 32, '#ffffff'); b.blit(iconBuf(q.toy || q.stat), x - 40, Y - 40, { zoom: 2 }); } }
    this.fx.draw(b);
  }
}

export class Retire { // a grown beast can go off and explore the stars, leaving an egg behind
  constructor() { this.full = true; this.T = 0; }
  enter() { say(G.beast.name + ' is all grown up! Do you want a new egg? ' + G.beast.name + ' will fly off to explore the stars, and stay in your album.'); }
  buttons() { return [{ icon: 'no', on: () => go('home') }, null, null, { icon: 'yes', on: () => { if (!this.go) { this.go = 0.001; sfx('super'); say('Goodbye, ' + G.beast.name + '! Have fun!'); } }, color: '#5cc04a' }]; }
  update(dt) { this.T += dt; if (this.go) { this.go += dt; if (this.go > 2.6 && !this.left) { this.left = true; go('neweggs', { again: true }); } } }
  draw(b, w, h) {
    const g = floorAt(h) + 16, z = this.go || 0, up = z * z * 70, x = round(w * 0.5); b.copy(place('moon', w, h, floorAt(h)), 0, 0); if (z) for (let i = 0; i < 5; i++) b.ell(x + sin(G.t * 20 + i) * 6, g - up + 8 + i * 6, 9 - i, 8 - i, i % 2 ? '#ffb03a' : '#ff6a3a');
    b.poly([[x - 26, g - up], [x - 30, g - 40 - up], [x, g - 108 - up], [x + 30, g - 40 - up], [x + 26, g - up]], LINE); b.poly([[x - 24, g - 2 - up], [x - 28, g - 40 - up], [x, g - 105 - up], [x + 28, g - 40 - up], [x + 24, g - 2 - up]], '#e8eef8'); b.poly([[x - 14, g - 74 - up], [x, g - 105 - up], [x + 14, g - 74 - up]], '#e8433c'); b.ell(x, g - 40 - up, 23, 23, LINE); b.ell(x, g - 40 - up, 21, 21, '#8fd8ff'); b.poly([[x - 27, g - 24 - up], [x - 44, g + 3 - up], [x - 25, g - 2 - up]], '#e8433c'); b.poly([[x + 27, g - 24 - up], [x + 44, g + 3 - up], [x + 25, g - 2 - up]], '#e8433c');
    putBeast(b, G.beast.id, x, g - 21 - up, { size: 0.55, eyes: 'happy', up: 1 }, { noShadow: 1 }); if (!z) { icon(b, 'egg' + R.EGGS.indexOf(G.beast.egg), w * 0.86, g + 6); b.text('NEW EGG?', w / 2, 12, '#ffe14a', { align: 'c', zoom: 2, line: LINE }); }
  }
}

export class Album {
  constructor(a) { this.full = true; this.page = a.page || 0; this.see = null; this.per = 12; }
  enter() { const n = Object.values(G.player.album).filter(v => v === 2).length; say('You have raised ' + n + (n === 1 ? ' beastie!' : ' beasties!')); }
  get pages() { return Math.ceil(R.SPECIES_IDS.length / this.per) + (G.player.friends.length ? 1 : 0); }
  buttons() { if (this.see) return [{ icon: 'back', on: () => { this.see = null; } }]; return [{ icon: 'back', on: () => go('home') }, null, this.page > 0 ? { icon: 'back', on: () => this.page--, color: '#5cc04a' } : null, this.page < this.pages - 1 ? { icon: 'next', on: () => this.page++, color: '#5cc04a' } : null]; }
  list() { const base = Math.ceil(R.SPECIES_IDS.length / this.per); return this.page < base ? R.SPECIES_IDS.slice(this.page * this.per, (this.page + 1) * this.per).map(id => ({ id, have: G.player.album[id] || 0 })) : G.player.friends.slice(-this.per).reverse().map(f => ({ id: f.id, have: 2, f })); }
  cells(w, h) { return grid(this.per, w, h, 20, 5, w > h * 1.15 ? 6 : 3); }
  down(x, y) { if (this.see) { cry(this.see.id); this.hop = G.t; return; } const i = this.cells(G.view.w, G.view.h).findIndex(r => inside(x, y, r)), q = this.list()[i]; if (!q) return; this.see = q; sfx('tap'); if (q.have === 2) { cry(q.id); say(q.f ? q.f.name + ', the ' + R.SPECIES[q.id].name : R.SPECIES[q.id].name); } else say('You have not raised this one yet.'); }
  update() {}
  draw(b, w, h) {
    b.grad(0, 0, w, h, ['#f6e2b8', '#e8c890']); const n = Object.values(G.player.album).filter(v => v === 2).length;
    if (this.see) {
      const q = this.see, s = R.SPECIES[q.id], g = round(h * 0.58), hop = this.hop && G.t - this.hop < 0.5 ? sin((G.t - this.hop) * 2 * PI) * 14 : 0; b.ell(w / 2, g, 50, 12, '#c8a060'); putBeast(b, q.id, w / 2, g, { size: s.stage < 2 ? 1.8 : s.stage === 2 ? 1.5 : 1.2, eyes: 'happy', lift: max(0, hop) }, { solid: q.have === 2 ? 0 : '#5a4630' });
      const nm = q.have ? (q.f ? q.f.name : s.name) : '???'; b.text(nm, w / 2, 12, '#ffffff', { align: 'c', zoom: b.textWidth(nm, 2) < w - 12 ? 2 : 1, line: LINE });
      if (q.f) { icon(b, q.f.cls, w / 2 - 44, h * 0.76); icon(b, 'cup', w / 2 + 6, h * 0.76); b.text(q.f.wins, w / 2 + 32, h * 0.76 - 6, '#ffffff', { align: 'c', zoom: 2, line: LINE }); } else s.hint.forEach((k, i) => { const x = w / 2 + (i - (s.hint.length - 1) / 2) * 32, y = round(h * 0.78); b.ell(x, y, 15, 15, LINE); b.ell(x, y, 14, 14, '#ffffff'); icon(b, k, x, y); }); return;
    }
    b.text(this.page >= Math.ceil(R.SPECIES_IDS.length / this.per) ? 'OLD FRIENDS' : 'ALBUM ' + n + '/' + R.SPECIES_IDS.length, w / 2, 7, '#7a4a2c', { align: 'c' }); const L = this.list();
    this.cells(w, h).forEach((r, i) => { const q = L[i]; if (!q) return; b.panel(r.x, r.y, r.w, r.h, q.have === 2 ? '#fff8e8' : '#d8b880', 5, '#8a6038'); const st = R.SPECIES[q.id].stage; b.clip(r.x + 1, r.y + 1, r.w - 2, r.h - 3); putBeast(b, q.id, r.x + r.w / 2, r.y + r.h - 8, { t: q.have === 2 ? G.t + i * 0.4 : 0.3, size: [0, 0.95, 0.85, 0.66, 0.58][st] * min(1, r.h / 48) }, { solid: q.have === 2 ? 0 : q.have ? '#8a6038' : '#a8885a', noShadow: 1 }); if (R.SPECIES[q.id].secret && q.have < 2) mini(b, 'star', r.x + r.w - 11, r.y + 4); b.noClip(); });
  }
}

export class Settings {
  constructor() { this.full = true; }
  enter() {}
  buttons() { return [{ icon: 'back', on: () => go('home') }]; }
  items() { const s = G.save, p = G.player; return [
    { icon: s.sound ? 'sound' : 'mute', c: '#3a8ab8', on: () => toggle('sound') }, { icon: s.voice ? 'voice' : 'quiet', c: '#3a8ab8', on: () => toggle('voice') }, { icon: ['baby', 'claw', 'skull'][p.level], c: ['#5cc04a', '#e8a02a', '#d8433a'][p.level], n: p.level + 1, on: () => { p.level = (p.level + 1) % 3; p.losses = 0; store(); say(['Easy', 'Medium', 'Hard'][p.level]); } },
    { icon: 'shell', c: '#8a5ae0', on: () => go('pick', { k: 'shell' }) }, { icon: 'room', c: '#8a5ae0', on: () => go('pick', { k: 'room' }) }, { icon: p.toy, c: '#8a5ae0', on: () => go('pick', { k: 'toy' }) },
    { word: 'ABC', c: '#e84aa0', on: () => go('naming') }, { icon: 'who', c: '#6a7898', on: () => go('who') }, { icon: 'games', c: '#6a7898', on: () => { store(); location.href = G.homeUrl; } }]; }
  cells(w, h) { return grid(9, w, h, 8, 8, 3); }
  down(x, y) { const i = this.cells(G.view.w, G.view.h).findIndex(r => inside(x, y, r)); if (i >= 0) { this.items()[i].on(); sfx('tap'); } }
  update() {}
  draw(b, w, h) { b.grad(0, 0, w, h, ['#2c2a5a', '#4a4a8a']); const it = this.items(); this.cells(w, h).forEach((r, i) => { const q = it[i], x = r.x + (r.w >> 1), y = r.y + (r.h >> 1); card(b, r, q.c); if (q.word) b.text(q.word, x, y - 7, '#ffffff', { align: 'c', zoom: 2, line: LINE }); else icon(b, q.icon, x, y - (q.n ? 5 : 0)); if (q.n) for (let k = 0; k < 3; k++) b.ell(x + (k - 1) * 9, y + 14, 3, 3, k < q.n ? '#ffffff' : LINE); }); }
}

export class Pick { // choosing a shell, a room or a toy
  constructor(a) { this.full = true; this.k = a.k; this.all = { shell: R.SHELLS, room: ['meadow', ...R.AREAS.map(a => a.id)], toy: R.TOYS }[a.k]; this.list = G.player[a.k + 's']; }
  buttons() { return [{ icon: 'back', on: () => go('settings') }]; }
  cells(w, h) { const n = this.all.length; return grid(n, w, h, 8, 8, w > h * 1.15 ? (n > 8 ? 5 : 3) : n > 8 ? 3 : 2); }
  down(x, y) { const i = this.cells(G.view.w, G.view.h).findIndex(r => inside(x, y, r)); if (i < 0) return; if (!this.list.includes(this.all[i])) { sfx('no'); say(this.k === 'room' || i >= 8 && i < 13 ? 'Beat a boss to get this one!' : 'Open presents to get this one!'); return; } G.player[this.k] = this.all[i]; sfx('sparkle'); store(); layout(); }
  update() {}
  draw(b, w, h) {
    b.grad(0, 0, w, h, ['#2c2a5a', '#4a4a8a']); this.cells(w, h).forEach((r, i) => { const id = this.all[i], have = this.list.includes(id), on = G.player[this.k] === id, x = r.x + r.w / 2, y = r.y + r.h / 2; if (on) b.round(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 5, '#ffe14a'); b.round(r.x, r.y, r.w, r.h, 4, LINE); b.clip(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      if (this.k === 'shell') { paintShell(b, id, r.x + 2, r.y + 2, r.w - 4, r.h - 4); b.round(x - 11, y - 10, 22, 17, 3, LINE); b.rect(x - 9, y - 8, 18, 13, '#bff0c8'); } else if (this.k === 'room') b.copy(place(id, r.w - 4, r.h - 4, floorAt(r.h - 4)), r.x + 2, r.y + 2); else { b.rect(r.x, r.y, r.w, r.h, '#6a5ae0'); icon(b, id, x, y); }
      if (!have) { b.tint(r.x, r.y, r.w, r.h, LINE, 0.68); icon(b, 'lock', x, y); } b.noClip(); });
  }
}

export class Naming {
  constructor() { this.full = true; this.s = ''; this.keys = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '<']; }
  enter() { say('Spell a name, or roll the dice!'); }
  buttons() { return [{ icon: 'back', on: () => go('settings') }, null, { icon: 'dice', on: () => { this.s = R.randomName().toUpperCase(); say(this.s.toLowerCase()); }, color: '#e8a02a' }, { icon: 'yes', off: !this.s, on: () => { if (!this.s) return; G.beast.name = this.s[0] + this.s.slice(1).toLowerCase(); store(); cry(G.beast.id); say(G.beast.name); go('home'); }, color: '#5cc04a' }]; }
  cells(w, h) { return grid(27, w, h, 62, 6, w > h * 1.15 ? 9 : 6, 34); }
  down(x, y) { const i = this.cells(G.view.w, G.view.h).findIndex(r => inside(x, y, r)); if (i < 0) return; sfx('tap'); if (this.keys[i] === '<') this.s = this.s.slice(0, -1); else if (this.s.length < 8) this.s += this.keys[i]; }
  update() {}
  draw(b, w, h) { b.grad(0, 0, w, h, ['#2c2a5a', '#4a4a8a']); b.round(8, 14, w - 16, 34, 6, LINE); b.text(this.s || G.beast.name, w / 2, 24, this.s ? '#ffffff' : '#7a74a8', { align: 'c', zoom: 2 }); this.cells(w, h).forEach((r, i) => { b.panel(r.x, r.y, r.w, r.h, this.keys[i] === '<' ? '#d8433a' : '#5a6ad8', 4); if (this.keys[i] === '<') mini(b, 'z', r.x + r.w / 2 - 3, r.y + r.h / 2 - 4, '#d8433a', '#d8433a'), b.line(r.x + r.w / 2 - 5, r.y + r.h / 2, r.x + r.w / 2 + 5, r.y + r.h / 2, '#ffffff', 2), b.poly([[r.x + r.w / 2 - 8, r.y + r.h / 2 + 0.5], [r.x + r.w / 2 - 2, r.y + r.h / 2 - 5], [r.x + r.w / 2 - 2, r.y + r.h / 2 + 6]], '#ffffff'); else b.text(this.keys[i], r.x + r.w / 2, r.y + r.h / 2 - 4, '#ffffff', { align: 'c' }); }); }
}

export class Versus { // battle a brother, a sister or a friend
  constructor() { this.full = true; this.music = 'map'; this.code = null; }
  enter() { say('Battle a friend!'); }
  get others() { return G.save.players.map((p, i) => ({ p, i })).filter(q => q.p && q.i !== G.who); }
  buttons() { return [{ icon: 'back', on: () => { if (this.code) { this.code = null; } else go('map'); } }]; }
  cells(w, h) { return grid(this.others.length + 1, w, h, 22, 6, cols(w, h), 90); }
  down(x, y) {
    if (this.code) return; const i = this.cells(G.view.w, G.view.h).findIndex(r => inside(x, y, r)); if (i < 0) return; if (i === 0) { sfx('sparkle'); this.code = qr(G.linkUrl + '#v=' + R.packBeast(G.beast)); say('Point another phone or tablet camera at this!'); return; }
    const q = this.others[i - 1]; if (!q.p.beast.cls) { sfx('no'); say('That one is too little to battle.'); return; } sfx('tap'); go('fight', { two: q.i });
  }
  update() {}
  draw(b, w, h) {
    b.grad(0, 0, w, h, ['#7a2a5a', '#d8503a']);
    if (this.code) { const n = this.code.length, z = max(1, min((w - 6) / (n + 8), (h - 40) / (n + 8)) | 0), W = (n + 8) * z, x = (w - W) >> 1, y = max(4, (h - W - 34) >> 1); b.rect(x, y, W, W, '#ffffff'); this.code.forEach((r, j) => r.forEach((v, i) => { if (v) b.rect(x + (i + 4) * z, y + (j + 4) * z, z, z, '#000000'); })); b.text('SCAN WITH ANOTHER', w / 2, y + W + 7, '#ffffff', { align: 'c', line: LINE }); b.text("PHONE'S CAMERA", w / 2, y + W + 19, '#ffffff', { align: 'c', line: LINE }); return; }
    b.text('BATTLE A FRIEND', w / 2, 8, '#ffe14a', { align: 'c', line: LINE });
    this.cells(w, h).forEach((r, i) => { const x = r.x + r.w / 2, y = r.y + r.h; if (!i) { card(b, r, '#5a6ad8'); icon(b, 'qr', x, y - r.h / 2 - 5); b.text('SCAN', x, y - 15, '#ffffff', { align: 'c', line: LINE }); return; } const { p } = this.others[i - 1], q = p.beast; card(b, r, TEAMS[p.icon % 6]); b.clip(r.x + 2, r.y + 2, r.w - 4, r.h - 5); putBeast(b, q.id, x, y - 16, { t: G.t + i, egg: R.EGGS.indexOf(q.egg), size: [0.9, 1, 0.95, 0.85, 0.72][q.stage] * min(1, r.h / 66), gear: q.cls, team: TEAMS[p.icon % 6], eyes: 'mad' }); b.text(q.name, x, y - 13, '#ffffff', { align: 'c', line: LINE }); if (!q.cls) { b.tint(r.x, r.y, r.w, r.h, LINE, 0.5); icon(b, 'lock', x, y - r.h / 2); } b.noClip(); });
  }
}
