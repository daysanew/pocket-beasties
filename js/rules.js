// The rules of raising a beast: growing, needs, what it turns into, how strong it is.
// Nothing in here draws or makes noise, so it can all be tested with plain node.

export const MIN = 60e3, HOUR = 3600e3, DAY = 24 * HOUR;
export const EGGS = ['ember', 'moss', 'star'];
export const CLASSES = ['warrior', 'wizard', 'trooper'];
export const BEATS = { warrior: 'trooper', trooper: 'wizard', wizard: 'warrior' };
export const STATS = ['pow', 'spd', 'tuf'];
export const EGG = 0, BABY = 1, KID = 2, TEEN = 3, GROWN = 4;

// How long each stage lasts. Eggs and babies also hurry up when somebody plays with them.
export const STAGE_TIME = [2 * MIN, 30 * MIN, 22 * HOUR, 3 * DAY, 3 * DAY];
export const STAT_CAP = [0, 10, 35, 65, 100];

// hint: what the album shows for a beast nobody has raised yet.
export const SPECIES = {
  flick:       { name: 'Flick', stage: 1, egg: 'ember', hint: ['egg0'] },
  bobbud:      { name: 'Bobbud', stage: 1, egg: 'moss', hint: ['egg1'] },
  twinklet:    { name: 'Twinklet', stage: 1, egg: 'star', hint: ['egg2'] },
  scorchit:    { name: 'Scorchit', stage: 2, egg: 'ember', hint: ['egg0'] },
  sproutle:    { name: 'Sproutle', stage: 2, egg: 'moss', hint: ['egg1'] },
  orbeep:      { name: 'Orbeep', stage: 2, egg: 'star', hint: ['egg2'] },
  blazehorn:   { name: 'Blazehorn', stage: 3, egg: 'ember', hint: ['egg0', 'pow', 'meat'] },
  cindertail:  { name: 'Cindertail', stage: 3, egg: 'ember', hint: ['egg0', 'spd', 'fruit'] },
  thornox:     { name: 'Thornox', stage: 3, egg: 'moss', hint: ['egg1', 'pow', 'meat'] },
  flitterfern: { name: 'Flitterfern', stage: 3, egg: 'moss', hint: ['egg1', 'spd', 'fruit'] },
  gizmutt:     { name: 'Gizmutt', stage: 3, egg: 'star', hint: ['egg2', 'pow', 'meat'] },
  nebbit:      { name: 'Nebbit', stage: 3, egg: 'star', hint: ['egg2', 'spd', 'fruit'] },
  gloopo:      { name: 'Gloopo', stage: 3, hint: ['cake', 'poop'] },
  infernox:    { name: 'Infernox', stage: 4, egg: 'ember', hint: ['egg0', 'pow'] },
  solvix:      { name: 'Solvix', stage: 4, egg: 'ember', hint: ['egg0', 'spd'] },
  magmaul:     { name: 'Magmaul', stage: 4, egg: 'ember', hint: ['egg0', 'tuf'] },
  briarback:   { name: 'Briarback', stage: 4, egg: 'moss', hint: ['egg1', 'pow'] },
  sylvanix:    { name: 'Sylvanix', stage: 4, egg: 'moss', hint: ['egg1', 'spd'] },
  elderoak:    { name: 'Elderoak', stage: 4, egg: 'moss', hint: ['egg1', 'tuf'] },
  titanaut:    { name: 'Titanaut', stage: 4, egg: 'star', hint: ['egg2', 'pow'] },
  cometail:    { name: 'Cometail', stage: 4, egg: 'star', hint: ['egg2', 'spd'] },
  satursnail:  { name: 'Satursnail', stage: 4, egg: 'star', hint: ['egg2', 'tuf'] },
  kinggloop:   { name: 'King Gloop', stage: 4, hint: ['cake', 'poop'] },
  prismaria:   { name: 'Prismaria', stage: 4, secret: true, hint: ['pow', 'spd', 'tuf', 'heart', 'moon'] },
  dracosmos:   { name: 'Dracosmos', stage: 4, secret: true, hint: ['fight', 'fight', 'fight'] },
  goldigloop:  { name: 'Goldigloop', stage: 4, secret: true, hint: ['poop', 'heart'] },
};
export const SPECIES_IDS = Object.keys(SPECIES);
const LINES = {
  ember: { baby: 'flick', kid: 'scorchit', a: 'blazehorn', b: 'cindertail', pow: 'infernox', spd: 'solvix', tuf: 'magmaul' },
  moss: { baby: 'bobbud', kid: 'sproutle', a: 'thornox', b: 'flitterfern', pow: 'briarback', spd: 'sylvanix', tuf: 'elderoak' },
  star: { baby: 'twinklet', kid: 'orbeep', a: 'gizmutt', b: 'nebbit', pow: 'titanaut', spd: 'cometail', tuf: 'satursnail' },
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const FOODS = {
  meat:  { food: 34, happy: 4, energy: 6 },
  fruit: { food: 26, happy: 6, energy: 4, clean: 2 },
  cake:  { food: 14, happy: 22, energy: 2 },
};

export const NAMES = ['Bibo', 'Zuzu', 'Pogo', 'Miko', 'Taffy', 'Rumble', 'Dot', 'Waffle', 'Nix', 'Boomer', 'Pip', 'Yoyo', 'Kazoo', 'Fizz', 'Momo', 'Turbo', 'Biscuit', 'Zap', 'Noodle', 'Gus', 'Pixel', 'Tango', 'Moxie', 'Ziggy'];
export const randomName = (r = Math.random) => NAMES[Math.floor(r() * NAMES.length)];

export function newBeast(egg, now, parent) {
  const b = {
    egg, id: 'egg', name: randomName(), stage: EGG, grow: 0, age: 0, last: now, seen: now,
    food: 70, happy: 70, clean: 100, energy: 100, poops: 0, belly: 0, sick: 0, sickClock: 0, asleep: false, tucked: false,
    pow: 0, spd: 0, tuf: 0, cls: null, meat: 0, fruit: 0, cake: 0, mess: 0, care: 0, careT: 0,
    wins: 0, nights: 0, lastNight: '', trainDay: '', trainN: 0, gen: 1,
  };
  if (parent) { // an egg keeps a little of what its parent learned
    for (const s of STATS) b[s] = Math.min(20, Math.floor(parent[s] * 0.2));
    b.gen = (parent.gen || 1) + 1;
  }
  return b;
}

export const newPlayer = (icon, now, egg) => ({
  icon, level: 0, beast: newBeast(egg, now), album: {}, friends: [], shells: ['cherry', 'sky'], shell: 'cherry',
  rooms: ['meadow'], room: 'meadow', toys: ['ball'], toy: 'ball', beaten: 0, tower: 0, losses: 0, gift: '', gifts: 0,
});

export const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
export const isNight = t => { const h = new Date(t).getHours(); return h >= 20 || h < 7; };

// How fast needs run down. Nights and long times away (school, a day out) hardly count.
export function needRate(b, t) {
  let r = isNight(t) ? 0.25 : 1;
  if (t - b.seen > 4 * HOUR) r = Math.min(r, 0.2);
  return r;
}

// Moves a beast's life forward to `now`. Safe to call every frame or after a month away.
export function tick(b, now) {
  if (!(now > b.last)) { // the clock went backwards: just carry on from here
    if (b.last - now > MIN) { b.last = now; b.seen = Math.min(b.seen, now); }
    return;
  }
  if (now - b.last > 21 * DAY) { const skip = now - b.last - 21 * DAY; b.grow += skip; b.age += skip; b.last += skip; }
  while (b.last < now) {
    const dt = Math.min(10 * MIN, now - b.last);
    b.last += dt; b.grow += dt; b.age += dt;
    if (b.stage === EGG) continue;
    const r = needRate(b, b.last), h = dt / HOUR * r, away = b.last - b.seen > HOUR;
    b.food = clamp(b.food - h * (b.asleep ? 6 : 12), 0, 100);
    b.happy = clamp(b.happy - h * (b.asleep ? 3 : 11), 0, 100);
    b.clean = clamp(b.clean - h * (6 + b.poops * 6), 0, 100);
    if (b.asleep) {
      b.energy = clamp(b.energy + dt / HOUR * 60, 0, 100);
      if (b.energy >= 99 && !isNight(b.last)) b.asleep = b.tucked = false;
    } else {
      b.energy = clamp(b.energy - h * 7, 0, 100);
      if (b.energy <= 0 || (away && isNight(b.last))) b.asleep = true; // nods off by itself
      b.belly += h * 0.12;
      if (b.belly >= 1) { b.belly = 0; b.poops = Math.min(4, b.poops + 1); }
    }
    const nasty = (b.poops >= 3) + (b.clean < 12) + (b.food < 5);
    b.sickClock = nasty ? b.sickClock + h * nasty : Math.max(0, b.sickClock - h);
    if (b.sickClock > 3) b.sick = 1;
    b.mess += h * ((b.food < 15) + (b.happy < 12) + (b.poops >= 3) + (b.sick ? 1 : 0));
    b.care += h * (b.food + b.happy + b.clean + b.energy) / 4; b.careT += h;
  }
}

export const avgCare = b => b.careT > 0.05 ? b.care / b.careT : (b.food + b.happy + b.clean + b.energy) / 4;
export const readyToGrow = b => b.stage < GROWN && b.grow >= STAGE_TIME[b.stage];
export const readyToRetire = b => b.stage === GROWN && b.grow >= STAGE_TIME[GROWN];
export const growPart = b => clamp(b.grow / STAGE_TIME[b.stage], 0, 1);

// Playing with an egg or a baby makes it grow sooner.
export function hurry(b, amount = 1) {
  if (b.stage === EGG) b.grow += 2500 * amount;
  else if (b.stage === BABY) b.grow += 50e3 * amount;
}

export function topStat(b) {
  return STATS.reduce((a, s) => b[s] > b[a] ? s : a, STATS[(b.meat + b.fruit) % 3]);
}

export function nextForm(b) {
  const line = LINES[b.egg];
  if (b.stage === EGG) return line.baby;
  if (b.stage === BABY) return line.kid;
  const meals = b.meat + b.fruit + b.cake;
  if (b.stage === KID) {
    if (b.mess >= 6 || (meals >= 8 && b.cake / meals > 0.6)) return 'gloopo';
    const a = b.pow + b.tuf * 0.45 + b.meat * 1.2, z = b.spd + b.tuf * 0.45 + b.fruit * 1.2;
    return a > z || (a === z && b.name.length % 2) ? line.a : line.b;
  }
  if (b.id === 'gloopo') return b.mess < 2 && avgCare(b) >= 60 ? 'goldigloop' : 'kinggloop';
  if (b.mess >= 12) return 'kinggloop';
  const lo = Math.min(b.pow, b.spd, b.tuf), hi = Math.max(b.pow, b.spd, b.tuf);
  if (lo >= 40 && lo >= hi * 0.75 && avgCare(b) >= 60 && b.nights >= 2) return 'prismaria';
  if (b.wins >= 40) return 'dracosmos';
  return line[topStat(b)];
}

export function evolve(b) {
  b.id = nextForm(b); b.stage++; b.grow = 0;
  b.meat = b.fruit = b.cake = 0; b.mess = b.care = b.careT = 0;
  b.food = Math.max(b.food, 60); b.happy = 100; b.energy = Math.max(b.energy, 60);
  b.asleep = b.tucked = false; b.sick = 0; b.sickClock = 0;
  return b.id;
}

export const isFull = b => b.food >= 96;
export function eat(b, kind) {
  const f = FOODS[kind];
  if (isFull(b)) {
    if (kind !== 'cake') return false;
    b.mess += 0.5; // there is always room for cake, and it always makes a mess
  }
  b.food = clamp(b.food + f.food, 0, 100); b.happy = clamp(b.happy + f.happy, 0, 100);
  b.energy = clamp(b.energy + f.energy, 0, 100); b.clean = clamp(b.clean + (f.clean || (kind === 'cake' ? -6 : -2)), 0, 100);
  b[kind]++; b.belly += 0.3; hurry(b);
  if (b.belly >= 1) { b.belly = 0; b.poops = Math.min(4, b.poops + 1); }
  return true;
}
export const pet = (b, n = 1) => { b.happy = clamp(b.happy + n, 0, 100); hurry(b, n * 0.12); };
export const wash = b => { b.clean = 100; b.happy = clamp(b.happy + 8, 0, 100); hurry(b); };
export const flushPoop = b => { if (b.poops) { b.poops--; b.clean = clamp(b.clean + 5, 0, 100); hurry(b, 0.5); } };
export const medicine = b => { if (!b.sick) return false; b.sick = 0; b.sickClock = 0; b.happy = clamp(b.happy + 10, 0, 100); return true; };
export const fetch = b => { b.happy = clamp(b.happy + 5, 0, 100); b.energy = clamp(b.energy - 1, 0, 100); hurry(b, 0.6); };
export function tuckIn(b, now) {
  b.asleep = b.tucked = true; hurry(b);
  if (isNight(now) || b.energy < 30) {
    const k = dayKey(now - 7 * HOUR);
    if (b.lastNight !== k) { b.lastNight = k; b.nights++; }
  }
}
export const wake = b => { b.asleep = b.tucked = false; if (b.energy < 10) b.energy = 10; };

const raise = (b, s, n) => { const was = b[s]; b[s] = Math.max(was, Math.min(STAT_CAP[b.stage], was + n)); return b[s] - was; };

export const GOOD_GOES = 10; // training goes a day that count fully
export const goodGoes = (b, now) => b.energy < 8 ? 0 : b.trainDay === dayKey(now) ? Math.max(0, GOOD_GOES - b.trainN) : GOOD_GOES; // how many are left right now; none while worn out

// score is 0 to 1. Always worth something; after ten goes in a day it is mostly for fun.
export function train(b, stat, score, now) {
  const k = dayKey(now);
  if (b.trainDay !== k) { b.trainDay = k; b.trainN = 0; }
  const gain = goodGoes(b, now) ? 1 + Math.round(clamp(score, 0, 1) * 3) : 1; b.trainN++;
  b.food = clamp(b.food - 3, 0, 100); b.energy = clamp(b.energy - 4, 1, 100); b.happy = clamp(b.happy + 3, 0, 100);
  hurry(b, 1.5);
  return raise(b, stat, gain);
}

export function wants(b, now) { // what the thought bubble shows
  if (b.stage === EGG || b.asleep) return null;
  if (b.sick) return 'medicine';
  if (b.food < 35) return 'meat';
  if (b.energy < 20 || (isNight(now) && b.energy < 75)) return 'moon';
  if (b.clean < 35) return 'bath';
  if (b.happy < 40) return 'ball';
  return null;
}
export const mood = b => b.sick ? 'sick' : Math.min(b.food, b.happy) < 15 ? 'grumpy' : (b.food + b.happy + b.clean) / 3 < 40 ? 'sad' : b.happy > 75 ? 'great' : 'fine';

// ---------- fighting ----------
export function fighter(b) {
  const s = SPECIES[b.id].stage;
  return { id: b.id, name: b.name, cls: b.cls || 'warrior', hp: Math.round([0, 20, 34, 48, 62][s] + b.tuf * 0.6), atk: [0, 5, 8, 10.5, 13][s] + b.pow * 0.12, spd: b.spd };
}

export const AREAS = [
  { id: 'castle', name: 'Old Castle', foes: [['scorchit', 'warrior'], ['sproutle', 'wizard'], ['orbeep', 'trooper'], ['thornox', 'warrior'], ['sirclank', 'warrior']] },
  { id: 'forest', name: 'Whisper Wood', foes: [['flitterfern', 'wizard'], ['cindertail', 'trooper'], ['gloopo', 'warrior'], ['nebbit', 'wizard'], ['grumblewood', 'wizard']] },
  { id: 'caves', name: 'Crystal Caves', foes: [['blazehorn', 'warrior'], ['gizmutt', 'trooper'], ['nebbit', 'trooper'], ['magmaul', 'wizard'], ['shardback', 'warrior']] },
  { id: 'starship', name: 'Lost Starship', foes: [['gizmutt', 'wizard'], ['solvix', 'warrior'], ['kinggloop', 'trooper'], ['titanaut', 'trooper'], ['glitch9', 'trooper']] },
  { id: 'moon', name: 'Moon Base', foes: [['satursnail', 'wizard'], ['briarback', 'warrior'], ['cometail', 'trooper'], ['infernox', 'warrior'], ['jetscale', 'trooper']] },
];
export const BOSSES = { sirclank: 'Sir Clank', grumblewood: 'Grumblewood', shardback: 'Shardback', glitch9: 'Glitch 9', jetscale: 'Jetscale' };
export const FIGHTS = AREAS.flatMap((a, i) => a.foes.map(([id, cls], j) => ({ id, cls, area: i, n: i * 5 + j, boss: j === 4 })));
export const nameOf = id => BOSSES[id] || SPECIES[id].name;

const TOUGH = [ // easy, medium, hard
  { hp: 0.66, atk: 0.95, aim: 0.55, block: 0 },
  { hp: 1.15, atk: 2.5, aim: 0.75, block: 0.15 },
  { hp: 1.6, atk: 4.1, aim: 0.9, block: 0.3 },
];
// losses: how many times in a row this player has lost. Each one makes the next try a bit kinder.
export function foeFor(n, level, losses = 0) {
  const f = FIGHTS[n] || towerFoe(n - FIGHTS.length), L = TOUGH[level], kind = 1 - Math.min(0.6, losses * [0.15, 0.1, 0.08][level]);
  return {
    ...f, name: nameOf(f.id), aim: L.aim, block: L.block, spd: Math.min(100, n * 3),
    hp: Math.round((26 + n * 3.3) * (f.boss ? 1.25 : 1) * L.hp * kind), atk: (6.5 + n * 0.5) * (f.boss ? 0.86 : 1) * L.atk * kind,
  };
}
export function towerFoe(floor) { // the tower after the moon: the same floor is always the same foe
  let x = Math.imul(floor + 11, 2654435761) >>> 0;
  const pick = n => { x = Math.imul(x ^ x >>> 13, 1274126177) >>> 0; return (x >>> 7) % n; };
  const boss = floor % 5 === 4, ids = boss ? Object.keys(BOSSES) : SPECIES_IDS.filter(i => SPECIES[i].stage === GROWN);
  return { id: ids[pick(ids.length)], cls: CLASSES[pick(3)], area: pick(5), n: FIGHTS.length + floor, boss, tower: true };
}

export const edge = (a, b) => BEATS[a] === b ? 1.18 : BEATS[b] === a ? 0.9 : 1;
// perf: how well the attack was played, 0 to about 1.2. guard: 0 none, 1 blocked, 2 perfect.
export function damage(att, def, perf, guard = 0, big = 1) {
  return Math.max(1, Math.round(att.atk * (0.25 + perf * 0.85) * edge(att.cls, def.cls) * [1, 0.45, 0.12][guard] * big));
}

export const SHELLS = ['cherry', 'sky', 'lime', 'grape', 'tiger', 'bubblegum', 'ocean', 'camo', 'knight', 'mushroom', 'crystal', 'robot', 'galaxy', 'gold'];
const BOSS_SHELL = ['knight', 'mushroom', 'crystal', 'robot', 'galaxy'];

export function wonFight(p, foe) {
  const b = p.beast, first = !foe.friend && !foe.tower && foe.n >= p.beaten, news = [];
  b.wins++; b.happy = clamp(b.happy + 8, 0, 100); b.food = clamp(b.food - 4, 0, 100); b.energy = clamp(b.energy - 5, 1, 100); p.losses = 0;
  if (SPECIES[foe.id] && !p.album[foe.id]) p.album[foe.id] = 1;
  if (first) {
    p.beaten = foe.n + 1;
    if (foe.boss) {
      const room = AREAS[foe.area].id, shell = BOSS_SHELL[foe.area];
      if (!p.rooms.includes(room)) { p.rooms.push(room); news.push({ room }); }
      if (!p.shells.includes(shell)) { p.shells.push(shell); news.push({ shell }); }
    }
  }
  if (foe.tower) p.tower = Math.max(p.tower, foe.n - FIGHTS.length + 1);
  const stat = STATS[b.wins % 3];
  raise(b, stat, first ? 2 : 1); news.push({ stat });
  return news;
}
export function lostFight(p, foe) { // plop down, have a snack, get up a little stronger
  const b = p.beast, stat = STATS[(b.wins + p.losses) % 3];
  if (!foe.friend) p.losses++;
  raise(b, stat, 1); b.food = clamp(b.food + 8, 0, 100);
  return [{ stat }];
}

// ---------- presents ----------
export const TOYS = ['ball', 'bone', 'saucer', 'star', 'balloon'];
const GIFTS = [{ toy: 'bone' }, { shell: 'lime' }, { toy: 'saucer' }, { shell: 'grape' }, { shell: 'tiger' }, { toy: 'star' }, { shell: 'bubblegum' }, { shell: 'ocean' }, { toy: 'balloon' }, { shell: 'camo' }, { shell: 'gold' }];
export const giftWaiting = (p, now) => p.beast.stage > EGG && p.gift !== dayKey(now);
export function openGift(p, now) {
  p.gift = dayKey(now);
  const g = GIFTS[p.gifts++];
  if (!g) { const stat = STATS[p.gifts % 3]; raise(p.beast, stat, 3); p.beast.happy = 100; return { stat }; }
  if (g.toy) { p.toys.push(g.toy); p.toy = g.toy; } else p.shells.push(g.shell);
  return g;
}

export function retire(p, egg, now) {
  const b = p.beast;
  p.friends.push({ id: b.id, name: b.name, cls: b.cls, pow: b.pow, spd: b.spd, tuf: b.tuf, gen: b.gen, wins: b.wins });
  if (p.friends.length > 40) p.friends.shift();
  p.beast = newBeast(egg, now, b);
}

// ---------- the code another phone can scan ----------
const n36 = (n, w) => Math.round(n).toString(36).padStart(w, '0');
export function packBeast(b) {
  return '1' + n36(SPECIES_IDS.indexOf(b.id), 1) + CLASSES.indexOf(b.cls) + STATS.map(s => n36(b[s], 2)).join('') + b.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 8);
}
export function unpackBeast(s) { // a link could say anything, so every part is checked
  const m = /^1([0-9a-z])([0-2])([0-9a-z]{2})([0-9a-z]{2})([0-9a-z]{2})([A-Za-z0-9]{0,8})$/.exec(s || '');
  if (!m) return null;
  const id = SPECIES_IDS[parseInt(m[1], 36)];
  if (!id || SPECIES[id].stage < KID) return null;
  const [pow, spd, tuf] = [3, 4, 5].map(i => clamp(parseInt(m[i], 36), 0, STAT_CAP[SPECIES[id].stage]));
  return { id, stage: SPECIES[id].stage, cls: CLASSES[+m[2]], pow, spd, tuf, name: m[6] || SPECIES[id].name };
}
