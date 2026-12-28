import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import * as R from '../js/rules.js';
import { DRAWN, drawBeast } from '../js/beasts.js';
import { ICON_NAMES, SHELL_LOOK, PLACE_IDS } from '../js/places.js';

const at = (d, h, m = 0) => new Date(2026, 5, d, h, m).getTime();
const grown = (egg, set = {}) => { const b = R.newBeast(egg, at(1, 9)); while (b.stage < (set.until ?? 3)) R.evolve(b); return Object.assign(b, set); };

test('an egg hatches in two minutes, and sooner if it is rubbed', () => {
  const b = R.newBeast('ember', at(1, 9)); R.tick(b, at(1, 9, 1)); assert.ok(!R.readyToGrow(b)); R.tick(b, at(1, 9, 2)); assert.ok(R.readyToGrow(b));
  const c = R.newBeast('ember', at(1, 9)); for (let i = 0; i < 30; i++) R.hurry(c, 1.2); R.tick(c, at(1, 9) + 40e3); assert.ok(R.readyToGrow(c));
});
test('a well-kept beast passes through five stages in about a week', () => {
  const b = R.newBeast('moss', at(1, 9)); let t = at(1, 9); const when = [];
  while (b.stage < 4 || !R.readyToRetire(b)) {
    t += 10 * R.MIN; b.seen = t; R.tick(b, t); if (b.stage) { if (b.food < 50) R.eat(b, 'fruit'); if (b.clean < 50) R.wash(b); if (b.happy < 60) R.pet(b, 30); if (b.energy < 25 && !b.asleep) R.tuckIn(b, t); while (b.poops) R.flushPoop(b); }
    if (R.readyToGrow(b)) { R.evolve(b); when.push((t - at(1, 9)) / R.DAY); } assert.ok(t < at(30, 0));
  }
  assert.ok(when[1] < 0.1 && when[2] < 1.1 && when[3] < 4.2, when.join()); assert.ok((t - at(1, 9)) / R.DAY < 7.5); assert.notEqual(b.id, 'kinggloop');
});
test('school and sleep are not punished', () => {
  const b = grown('ember', { until: 2, food: 90, happy: 90, clean: 95, energy: 80 }); b.last = b.seen = at(2, 19); R.tick(b, at(3, 16)); // bedtime until after school
  assert.ok(b.food > 25, 'food ' + b.food); assert.ok(b.happy > 25); assert.ok(b.mess < 0.5, 'mess ' + b.mess); assert.ok(!b.sick);
});
test('a month alone makes it hungry and grumpy but never gone', () => {
  const b = grown('star', { until: 2 }); b.last = b.seen = at(1, 9); R.tick(b, at(1, 9) + 40 * R.DAY); assert.equal(b.food, 0); assert.ok(b.stage === 2); assert.ok(R.readyToGrow(b));
  R.medicine(b); R.wake(b); for (let i = 0; i < 4; i++) R.eat(b, 'meat'); R.wash(b); while (b.poops) R.flushPoop(b); R.pet(b, 80); assert.equal(R.mood(b), 'great');
});
test('a clock set backwards does no harm', () => { const b = grown('star', { until: 2 }), f = b.food; b.last = at(9, 9); R.tick(b, at(1, 9)); assert.equal(b.food, f); R.tick(b, at(1, 10)); assert.ok(b.food < f); });
test('every kind of beast can be raised', () => {
  const got = new Set();
  for (const egg of R.EGGS) {
    const b = R.newBeast(egg, 0); got.add(R.evolve(b)); got.add(R.evolve(b));
    const go = (kid, teen = {}) => { const c = { ...b, ...kid }; got.add(R.evolve(c)); Object.assign(c, teen); got.add(R.evolve(c)); return c.id; };
    go({ pow: 30, meat: 5 }, { pow: 60 }); go({ spd: 30, fruit: 5 }, { spd: 60 }); go({ tuf: 30 }, { tuf: 60 }); assert.equal(go({ mess: 9 }, { mess: 9 }), 'kinggloop'); assert.equal(go({ cake: 9 }, { mess: 0, care: 80, careT: 1 }), 'goldigloop');
    assert.equal(go({ pow: 30 }, { pow: 50, spd: 50, tuf: 50, nights: 3, care: 80, careT: 1 }), 'prismaria'); assert.equal(go({ pow: 30 }, { pow: 60, wins: 45 }), 'dracosmos');
  }
  assert.deepEqual([...got].sort(), [...R.SPECIES_IDS].sort());
});
test('the training stars match what a go is worth', () => {
  const b = grown('moss', { until: 2 }); Object.assign(b, { pow: 0, energy: 100, trainDay: '', trainN: 0 }); assert.equal(R.goodGoes(b, at(2, 10)), 10);
  for (let i = 9; i >= 0; i--) { b.energy = 100; b.pow = 0; assert.equal(R.train(b, 'pow', 1, at(2, 10)), 4); assert.equal(R.goodGoes(b, at(2, 10)), i); }
  b.pow = 0; assert.equal(R.train(b, 'pow', 1, at(2, 10)), 1); assert.equal(R.goodGoes(b, at(2, 10)), 0); assert.equal(R.goodGoes(b, at(3, 10)), 10);
  b.energy = 5; b.pow = 0; assert.equal(R.goodGoes(b, at(3, 10)), 0); assert.equal(R.train(b, 'pow', 1, at(3, 10)), 1);
});

test('training helps, slows down after ten a day, and stops at the limit', () => {
  const b = grown('moss', { until: 2 }); assert.equal(R.train(b, 'pow', 1, at(2, 10)), 4); for (let i = 0; i < 60; i++) R.train(b, 'pow', 1, at(2, 11)); assert.equal(b.pow, 35); assert.equal(R.train(b, 'pow', 1, at(2, 12)), 0);
  for (let i = 0; i < 12; i++) R.train(b, 'spd', 1, at(3, 12)); assert.ok(b.spd <= 35);
});
test('a new egg keeps a little strength, and the old beast is remembered', () => { const p = R.newPlayer(0, at(1, 9), 'ember'); p.beast = grown('ember', { until: 4, pow: 100, cls: 'wizard' }); R.retire(p, 'star', at(9, 9)); assert.equal(p.beast.pow, 20); assert.equal(p.beast.stage, 0); assert.equal(p.friends.length, 1); assert.equal(p.beast.gen, 2); });
test('one present a day, and they never run out', () => { const p = R.newPlayer(0, at(1, 9), 'ember'); R.evolve(p.beast); for (let d = 1; d < 28; d++) { assert.ok(R.giftWaiting(p, at(d, 9))); const g = R.openGift(p, at(d, 9)); assert.ok(g.toy || g.shell || g.stat); assert.ok(!R.giftWaiting(p, at(d, 21))); } assert.equal(new Set(p.shells).size, p.shells.length); });
test('battle codes survive the trip and junk is turned away', () => {
  const b = grown('star', { until: 4, cls: 'trooper', pow: 77, spd: 3, tuf: 100, name: 'Ziggy' }), c = R.unpackBeast(R.packBeast(b)); for (const k of ['id', 'cls', 'pow', 'spd', 'tuf', 'name']) assert.equal(c[k], b[k]);
  for (const s of ['', null, 'x', '1', '1z0000000', '100000000', '1a9aaaaaa', '1f0zzzzzz<script>', '__proto__']) assert.equal(R.unpackBeast(s), null, String(s)); assert.equal(R.unpackBeast('1f0zzzzzzBob').pow, R.STAT_CAP[R.SPECIES[R.unpackBeast('1f0zzzzzzBob').id].stage]);
});
test('beating bosses opens rooms and shells once each', () => { const p = R.newPlayer(0, at(1, 9), 'ember'); p.beast = grown('ember', { until: 4, cls: 'warrior' }); for (let n = 0; n < 25; n++) R.wonFight(p, R.foeFor(n, 1)); assert.equal(p.beaten, 25); assert.equal(p.rooms.length, 6); assert.equal(p.shells.length, 7); R.wonFight(p, R.foeFor(24, 1)); assert.equal(p.rooms.length, 6); R.wonFight(p, R.foeFor(25, 1)); assert.equal(p.tower, 1); });
test('there is a picture for everything', () => {
  for (const id of [...R.SPECIES_IDS, ...Object.keys(R.BOSSES)]) { assert.ok(DRAWN.includes(id), id); for (const gear of [null, ...R.CLASSES]) for (const t of [0, 1.3]) { const s = drawBeast(id, { t, gear, arm: 1, size: 1.1 }); assert.ok(s.buf.d.some(Boolean)); assert.ok([...s.head, ...s.mouth, ...s.hand, s.top].every(Number.isFinite), id); } }
  for (const s of Object.values(R.SPECIES)) for (const h of s.hint) assert.ok(ICON_NAMES.includes(h), h); for (const s of R.SHELLS) assert.ok(SHELL_LOOK[s], s); for (const t of [...R.TOYS, ...R.STATS, ...R.CLASSES]) assert.ok(ICON_NAMES.includes(t), t); for (const a of R.AREAS) assert.ok(PLACE_IDS.includes(a.id));
});
test('every file is saved for playing with no internet', { skip: !existsSync(new URL('../sw.js', import.meta.url)) }, () => { const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8'); for (const f of readdirSync(new URL('../js/', import.meta.url))) assert.ok(sw.includes("'js/" + f + "'"), f); });
