// Pictures of the game's screens without a browser:  node tools/shots.js out.png [home|fight|menus|games] [wide]
import { writeFileSync } from 'node:fs';
import { G } from '../js/app.js';
import { Buf } from '../js/pix.js';
import { Home } from '../js/home.js';
import { Gym, Smash, Dash, Rocks } from '../js/gym.js';
import { Fight, WorldMap } from '../js/fight.js';
import * as X from '../js/screens.js';
import * as R from '../js/rules.js';
import { png } from './sheet.js';

const [, , out = 'shots.png', what = 'home', shape] = process.argv, wide = shape === 'wide', now = Date.now();
G.skew = new Date(new Date(now).setHours(what === 'night' ? 21 : 12, 0, 0, 0)).getTime() - now;
const player = (i, id, cls, o = {}) => { const p = R.newPlayer(i, G.now(), R.SPECIES[id].egg || 'ember'); Object.assign(p.beast, { id, cls, stage: R.SPECIES[id].stage, pow: 40, spd: 30, tuf: 35, food: 80, happy: 80, energy: 80, clean: 90, name: R.NAMES[i * 3] }, o); p.gift = R.dayKey(G.now()); return p; };
const set = (p, L = 1) => { p.level = L; G.save.players[0] = p; G.who = 0; return p; };
const shots = [], full = wide ? [330, 188] : [183, 320], home = wide ? [276, 188] : [183, 272];
function shot(scene, size, secs = 0.1, then) { G.view = { x: 0, y: 0, w: size[0], h: size[1] }; const b = new Buf(...size); scene.draw(b, ...size); const run = s => { for (let i = 0; i < s * 30; i++) { G.t += 1 / 30; scene.update(1 / 30); if (i % 8 === 0) scene.draw(b, ...size); } }; run(secs); if (then) then(scene, run); b.noClip(); scene.draw(b, ...size); shots.push(b); }
const until = (s, run, f) => { for (let i = 0; i < 900 && !f(s); i++) run(1 / 30); };

if (what === 'home' || what === 'night') {
  set(player(0, 'flick', null)); shot(new Home(), home, 1); set(player(0, 'scorchit', null, { food: 20, poops: 2 })); shot(new Home(), home, 0.6);
  set(player(1, 'nebbit', 'wizard')); shot(new Home(), home, 0.3, (s, run) => { s.setMode('food'); s.down(s.tray[0].x, s.tray[0].y, 1); s.move(s.x + 24, s.y - 46, 1); run(0.2); });
  set(player(2, 'elderoak', 'warrior')); shot(new Home(), home, 0.3, (s, run) => { s.setMode('bath'); s.down(s.x, s.y - 30, 1); for (let i = 0; i < 16; i++) s.move(s.x - 24 + i % 5 * 12, s.y - 60 + i * 3.4, 1); run(0.1); });
  set(player(3, 'solvix', 'trooper')); shot(new Home(), home, 0.3, (s, run) => { s.setMode('toy'); s.down(40, 90, 1); s.move(60, 70, 1); s.move(90, 60, 1); s.up(90, 60, 1); run(0.5); });
  set(player(4, 'infernox', 'warrior', { asleep: true, tucked: true, energy: 40 })); shot(new Home(), home, 2); { const p = set(player(5, 'gloopo', 'wizard', { sick: 1, clean: 20, poops: 4, happy: 20 })); p.gift = ''; p.room = 'castle'; } shot(new Home(), home, 0.5); { const p = set(player(0, 'prismaria', 'wizard', { grow: 4 * R.DAY, happy: 100 })); p.room = 'moon'; p.gift = ''; } shot(new Home(), home, 0.5);
} else if (what === 'fight') {
  const mk = (n, id, cls, L) => { set(player(n % 5, id, cls), L); return new Fight({ n }); };
  shot(mk(0, 'scorchit', 'warrior', 0), full, 0.5); shot(mk(4, 'cindertail', 'wizard', 1), full, 1.6); const att = (s, run) => until(s, run, s => s.state === 'attack' && s.at === s.A);
  shot(mk(9, 'thornox', 'warrior', 1), full, 0, (s, run) => { att(s, run); run(0.5); }); shot(mk(14, 'solvix', 'wizard', 1), full, 0, (s, run) => { att(s, run); for (let i = 0; i < 2; i++) s.down(...s.dots[i], 1); run(0.3); }); shot(mk(19, 'titanaut', 'trooper', 0), full, 0, (s, run) => { att(s, run); run(1.3); });
  shot(mk(24, 'cometail', 'wizard', 1), full, 0, (s, run) => { until(s, run, s => s.state === 'block' && s.df === s.A && s.T > 0.5); }); shot(mk(6, 'nebbit', 'trooper', 1), full, 0, (s, run) => { att(s, run); s.goSuper(s.A); run(0.6); for (let i = 0; i < 8; i++) s.down(90, 150, 1); run(0.1); });
  shot(mk(12, 'briarback', 'warrior', 0), full, 0, (s, run) => { until(s, run, s => s.state === 'attack'); s.B.hp = 1; until(s, run, s => s.state === 'end'); run(1.4); }); shot(mk(12, 'briarback', 'warrior', 0), full, 0, (s, run) => { until(s, run, s => s.state === 'attack' && s.at === s.B); s.A.hp = 1; until(s, run, s => s.state === 'end'); run(1.4); });
  { const p = set(player(1, 'sylvanix', 'wizard')); p.beaten = 7; } shot(new WorldMap({}), full, 1); { const p = set(player(1, 'sylvanix', 'wizard')); p.beaten = 24; } shot(new WorldMap({}), full, 1); { const p = set(player(1, 'sylvanix', 'wizard')); p.beaten = 25; p.tower = 4; } shot(new WorldMap({}), full, 1);
} else if (what === 'games') {
  for (const [C, id] of [[Smash, 'magmaul'], [Dash, 'cindertail'], [Rocks, 'orbeep']]) { set(player(0, id, 'warrior')); shot(new C(), full, 3.2); shot(new C(), full, 0.95, (s, run) => { for (let i = 0; i < 400 && !s.over; i++) { if (s instanceof Smash ? Math.abs(s.pos()) < 0.1 : true) { const q = s.r && s.r[0]; s.down(q ? q.x : 80, q ? q.y : 90, 1); } run(0.1); } run(1.4); }); } set(player(0, 'gizmutt', 'warrior')); shot(new Gym(), full, 1);
} else {
  G.save.players = [player(0, 'infernox', 'warrior'), player(1, 'nebbit', 'wizard'), player(2, 'bobbud', null), player(3, 'gizmutt', 'trooper'), null, null]; G.who = 0; const p = G.player; R.SPECIES_IDS.forEach((id, i) => { if (i % 3) p.album[id] = i % 3 === 1 ? 2 : 1; }); G.linkUrl = 'https://daysanew.github.io/pocket-beasties/';
  shot(new X.Title(), full, 1); shot(new X.Who({}), full, 1); shot(new X.Album({}), full, 1); shot(new X.Album({ page: 1 }), full, 1); shot(new X.Album({}), full, 0.1, s => { s.see = { id: 'prismaria', have: 0 }; }); shot(new X.Settings(), full, 1); shot(new X.Pick({ k: 'shell' }), full, 1); shot(new X.Pick({ k: 'room' }), full, 1); shot(new X.Naming(), full, 1); shot(new X.Versus(), full, 1); shot(new X.Versus(), full, 0.1, s => { const c = s.cells(...full)[0]; s.down(c.x + 5, c.y + 5); });
  shot(new X.Gift(), full, 1); shot(new X.Gift(), full, 0.5, (s, run) => { s.open = 0.01; s.g = { shell: 'galaxy' }; run(1); }); shot(new X.Retire(), full, 0.5, (s, run) => { s.go = 0.5; run(0.4); }); set(player(1, 'orbeep', null)); shot(new X.PickClass(), full, 2, (s, run) => { s.pick = 1; run(0.3); }); set(player(1, 'twinklet', null)); shot(new X.Grow(), full, 1.7); set(player(1, 'orbeep', 'wizard')); shot(new X.Grow(), full, 3.2);
}
const n = wide ? 4 : 6, W = shots[0].w + 6, H = shots[0].h + 6, b = new Buf(W * n, H * Math.ceil(shots.length / n)); b.clear('#1d1430'); shots.forEach((s, i) => b.copy(s, i % n * W + 3, (i / n | 0) * H + 3)); writeFileSync(out, png(b, +(process.env.Z || 1.5)));
