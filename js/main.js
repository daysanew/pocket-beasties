// Starts the game.
import { G, setup, load, store, frame, go, layout } from './app.js';
import { Home } from './home.js';
import { Gym, Smash, Dash, Rocks } from './gym.js';
import { Fight, WorldMap } from './fight.js';
import { Title, Who, NewFace, Eggs, Grow, PickClass, Gift, Retire, Album, Settings, Pick, Naming, Versus } from './screens.js';
import { hush } from './sound.js';
import { unpackBeast } from './rules.js';

Object.assign(G.scenes, { title: Title, who: Who, newface: NewFace, neweggs: Eggs, home: Home, gym: Gym, smash: Smash, dash: Dash, rocks: Rocks, fight: Fight, map: WorldMap, grow: Grow, class: PickClass, gift: Gift, retire: Retire, album: Album, settings: Settings, pick: Pick, naming: Naming, versus: Versus });
G.homeUrl = '../'; // the page with all the games
G.linkUrl = location.origin + location.pathname.replace(/index\.html$/, '');

function readLink() { // somebody scanned a battle code
  const m = /^#v=(.+)$/.exec(location.hash); if (!m) return false;
  history.replaceState(null, '', location.pathname + location.search); G.challenge = unpackBeast(decodeURIComponent(m[1])); return !!G.challenge;
}
load(); setup(document.getElementById('game')); layout(); readLink(); go('title', {}, true);
addEventListener('hashchange', () => { if (readLink()) go('title'); });
document.addEventListener('visibilitychange', () => { hush(document.hidden); if (document.hidden) store(); });
addEventListener('pagehide', store);
const loop = ms => { requestAnimationFrame(loop); frame(ms); }; requestAnimationFrame(loop);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // ask the browser to keep the beasts safe
if ('serviceWorker' in navigator && !/^(localhost|127\.)/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
if (/^(localhost|127\.)/.test(location.hostname)) globalThis.G = G; // for testing by hand
