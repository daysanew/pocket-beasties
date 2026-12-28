// Robot players fight every battle on the real battle screen:  node test/bots.js
// skill 0.35 is about a 5-year-old, 0.65 an 8-year-old, 0.92 a sharp teenager.
import { G } from '../js/app.js';
import { Fight } from '../js/fight.js';
import * as R from '../js/rules.js';

const W = 168, H = 250, DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
// How strong a beast tends to be by each part of the map.
const PLAN = [['scorchit', 12], ['scorchit', 28], ['blazehorn', 45], ['blazehorn', 60], ['infernox', 80], ['infernox', 95]];
export function battle(n, level, skill, cls, losses = 0, beast) {
  const [id, st] = PLAN[Math.min(5, n / 5 | 0)], p = R.newPlayer(0, Date.now(), 'ember'); p.level = level; p.losses = losses;
  Object.assign(p.beast, beast || { id, stage: R.SPECIES[id].stage, cls, pow: st, spd: st * 0.7, tuf: st * 0.8 });
  G.save.players[0] = p; G.who = 0; G.scenes = {}; const f = new Fight({ n }); f.resize(W, H); let t = 0, think = 0, key = null;
  while (f.state !== 'end' && t < 400) {
    f.update(1 / 30); t += 1 / 30; const s = f.at; if (!s) continue; const k = f.state + (s === f.A);
    if (k !== key) { key = k; think = 0.25 + (1 - skill) * 0.7; } if ((think -= 1 / 30) > 0) continue;
    if (f.state === 'attack' && s.human) {
      if (cls === 'warrior') { think = 0.2 + (1 - skill) * 0.75; const d = f.arrows[f.ai]; if (d === undefined) continue; const g = DIRS[Math.random() < skill + 0.2 ? d : Math.random() * 4 | 0]; f.down(80, 120, 1); f.move(80 + g[0] * 30, 120 + g[1] * 30, 1); f.up(0, 0, 1); }
      else if (cls === 'wizard') { think = 0.1 + (1 - skill) * 0.55; const i = f.lit.indexOf(0); if (i < 0) continue; const e = (1 - skill) * 20, q = f.dots[i]; f.trace(q[0] + (Math.random() - 0.5) * e, q[1] + (Math.random() - 0.5) * e); }
      else { think = 0.14 + (1 - skill) * 0.6; const q = f.targets.find(q => q.on && !q.hit); if (!q) { think = 0.05; continue; } const e = (1 - skill) * 36; f.down(q.x + (Math.random() - 0.5) * e, q.y + (Math.random() - 0.5) * e, 1); f.up(0, 0, 1); }
      if (level && s.star >= 100 && Math.random() < 0.3) s.hp < s.f.hp * 0.5 ? f.heal(s) : f.goSuper(s);
    } else if (f.state === 'super' && s.human) { think = 0.1 + (1 - skill) * 0.15; f.down(80, 120, 1); }
    else if (f.state === 'block' && f.df.human) { const q = f.shots.find(q => !q.done && !q.guard && !q.early); if (!q) continue; if (q.plan === undefined) q.plan = level === 0 ? (Math.random() < 0.45 + skill * 0.5 ? 0.5 : -1) : 0.06 + Math.abs((Math.random() + Math.random() - 1)) * (1 - skill) * 0.9; if (q.len - f.T < q.plan) f.down(80, 120, 1); }
  }
  return { won: f.won, t, stuck: f.state !== 'end' };
}
if (process.argv[1].endsWith('bots.js')) {
  const N = 40; for (const [level, skill, who] of [[0, 0.35, 'age 5, easy'], [0, 0.65, 'age 8, easy'], [1, 0.65, 'age 8, medium'], [1, 0.92, 'teen, medium'], [2, 0.92, 'teen, hard']]) {
    console.log('\n' + who); for (let a = 0; a < 6; a++) for (const [lab, n] of [['wild', a * 5 + 1], ['boss', a * 5 + 4]]) {
      let line = R.AREAS[a] ? R.AREAS[a].id : 'tower'; line = line.padEnd(9) + lab + '  '; for (const c of R.CLASSES) { let w = 0, t = 0, stuck = 0; for (let i = 0; i < N; i++) { const r = battle(n, level, skill, c); w += r.won; t += r.t; stuck += r.stuck; } line += c + ' ' + String(Math.round(w / N * 100)).padStart(3) + '% ' + String(Math.round(t / N)).padStart(3) + 's' + (stuck ? ' STUCK' + stuck : '') + '   '; } console.log(line);
    }
  }
}
