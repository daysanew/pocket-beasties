// Every beep, tune and spoken word. All made on the spot, no sound files.
let ac = null, master = null, tune = null, tuneName = '', timer = 0;
export const audio = { sound: true, voice: true };

export function unlock() { // browsers only allow sound after a touch
  if (!ac) {
    const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
export function hush(quiet) { if (ac) quiet ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); }

function tone(f, at, len, { type = 'square', vol = 0.12, to = 0 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.02);
}
let noiseBuf;
function noise(at, len, vol = 0.15, f = 1800, to = 0) {
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at;
  s.buffer = noiseBuf; s.loop = true; q.type = 'bandpass'; q.frequency.setValueAtTime(f, t); if (to) q.frequency.exponentialRampToValueAtTime(to, t + len); q.Q.value = 0.8;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(q); q.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
}
const run = (notes, gap, o) => notes.forEach((f, i) => f && tone(f, i * gap, gap * 1.6, o));

const FX = {
  tap: () => tone(660, 0, 0.06, { vol: 0.08 }), no: () => run([220, 175], 0.09, { vol: 0.09 }),
  munch: () => { noise(0, 0.08, 0.22, 900); tone(240, 0, 0.07, { vol: 0.07, to: 140 }); }, gulp: () => tone(200, 0, 0.16, { type: 'sine', vol: 0.25, to: 520 }),
  giggle: () => run([880, 1040, 920, 1180], 0.06, { type: 'triangle', vol: 0.16 }), heart: () => run([780, 1170], 0.07, { type: 'triangle', vol: 0.13 }),
  scrub: () => noise(0, 0.07, 0.07, 4200), rinse: () => noise(0, 0.9, 0.14, 2600, 900), sparkle: () => run([1320, 1760, 2090, 2640], 0.05, { type: 'triangle', vol: 0.1 }),
  boing: () => tone(180, 0, 0.2, { type: 'triangle', vol: 0.25, to: 620 }), throw: () => noise(0, 0.16, 0.1, 700, 2600), flick: () => { noise(0, 0.2, 0.12, 500, 3000); tone(300, 0, 0.18, { vol: 0.06, to: 1200 }); },
  snore: () => tone(110, 0, 0.5, { type: 'sawtooth', vol: 0.05, to: 70 }), yawn: () => tone(520, 0, 0.7, { type: 'triangle', vol: 0.14, to: 200 }), lull: () => run([523, 440, 392, 330], 0.2, { type: 'sine', vol: 0.18 }),
  wake: () => run([392, 523, 659], 0.09, { type: 'triangle', vol: 0.16 }), crack: () => { noise(0, 0.05, 0.3, 2400); noise(0.07, 0.04, 0.2, 3200); }, knock: () => tone(170, 0, 0.09, { type: 'triangle', vol: 0.3, to: 90 }),
  grow: () => { for (let i = 0; i < 16; i++) tone(220 * 2 ** (i / 8), i * 0.11, 0.12, { vol: 0.07 }); }, tada: () => { run([523, 659, 784, 1047], 0.11, { vol: 0.12 }); [523, 659, 784, 1047].forEach(f => tone(f, 0.48, 0.7, { type: 'triangle', vol: 0.1 })); },
  slash: () => { noise(0, 0.14, 0.22, 3400, 900); tone(1300, 0, 0.1, { type: 'sawtooth', vol: 0.05, to: 500 }); }, zap: () => tone(1500, 0, 0.14, { type: 'sawtooth', vol: 0.08, to: 260 }), dot: () => tone(880 + Math.random() * 300, 0, 0.12, { type: 'triangle', vol: 0.15 }),
  cast: () => { run([440, 660, 990, 1480], 0.05, { type: 'triangle', vol: 0.13 }); noise(0.1, 0.4, 0.08, 1200, 4000); }, bang: () => { noise(0, 0.32, 0.4, 500, 120); tone(140, 0, 0.25, { type: 'triangle', vol: 0.35, to: 45 }); },
  block: () => { tone(700, 0, 0.1, { vol: 0.1, to: 480 }); noise(0, 0.06, 0.2, 3000); }, perfect: () => run([988, 1480], 0.06, { vol: 0.12 }), miss: () => noise(0, 0.12, 0.08, 800, 400), warn: () => run([740, 740], 0.1, { vol: 0.07 }),
  charge: () => tone(260 + Math.random() * 60, 0, 0.09, { type: 'sawtooth', vol: 0.08, to: 520 }), suit: () => { noise(0, 0.5, 0.1, 400, 5000); run([330, 440, 554, 659, 880], 0.07, { vol: 0.1 }); }, super: () => { for (let i = 0; i < 9; i++) tone(200 + i * 110, i * 0.05, 0.14, { type: 'sawtooth', vol: 0.07 }); noise(0.4, 0.8, 0.35, 300, 90); },
  ko: () => { tone(500, 0, 0.7, { vol: 0.13, to: 70 }); noise(0.55, 0.25, 0.3, 300, 80); }, win: () => run([523, 523, 523, 698, 0, 587, 698, 880], 0.11, { vol: 0.12 }), lose: () => run([440, 392, 349, 294], 0.2, { type: 'triangle', vol: 0.16 }),
  jump: () => tone(300, 0, 0.16, { vol: 0.09, to: 760 }), pop: () => { tone(500, 0, 0.07, { vol: 0.12, to: 1500 }); noise(0, 0.05, 0.12, 2000); }, step: () => noise(0, 0.03, 0.05, 400), coin: () => run([988, 1319], 0.07, { vol: 0.09 }), sick: () => tone(300, 0, 0.35, { type: 'sawtooth', vol: 0.05, to: 160 }),
};
export function sfx(name) { if (ac && audio.sound && ac.state === 'running') try { FX[name](); } catch { /* a missing beep is no reason to stop the game */ } }

// Each creature has its own little call, worked out from its name.
export function cry(id, happy = true) {
  if (!ac || !audio.sound) return;
  let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const big = /ox|maul|back|oak|naut|gloop|clank|wood|scale|cosmos/.test(id) ? 0.45 : 1, f = (380 + h % 420) * big, type = ['square', 'triangle', 'sawtooth'][h % 3], v = type === 'triangle' ? 0.2 : 0.09;
  for (let i = 0; i < 2 + h % 2; i++) { const n = f * [1, 1.26, 0.84, 1.5][(h >> i * 2) & 3]; tone(n, i * 0.11, 0.13, { type, vol: v, to: n * (happy ? 1.25 : 0.7) }); }
}

const TUNES = { // melody, bass, seconds a step
  home: [[659, 0, 784, 0, 880, 784, 659, 0, 587, 0, 659, 0, 523, 0, 0, 0, 587, 0, 698, 0, 784, 698, 587, 0, 523, 0, 587, 0, 392, 0, 0, 0], [131, 0, 196, 0, 165, 0, 196, 0, 147, 0, 196, 0, 131, 0, 98, 0], 0.21, 0.03],
  map: [[523, 659, 784, 659, 880, 0, 784, 0, 698, 587, 698, 784, 659, 0, 0, 0], [131, 131, 0, 131, 110, 110, 0, 110, 147, 147, 0, 147, 98, 98, 0, 98], 0.17, 0.035],
  fight: [[440, 0, 440, 523, 0, 440, 587, 523, 440, 0, 392, 440, 0, 330, 392, 0, 440, 0, 440, 523, 0, 659, 587, 523, 698, 659, 587, 523, 587, 0, 494, 0], [110, 110, 220, 110, 110, 220, 110, 110, 87, 87, 175, 87, 98, 98, 196, 98], 0.135, 0.035],
  boss: [[330, 0, 349, 330, 0, 294, 330, 0, 415, 0, 440, 415, 0, 349, 330, 0, 494, 0, 523, 494, 0, 415, 440, 0, 349, 330, 294, 330, 247, 0, 0, 0], [82, 82, 82, 165, 82, 82, 87, 175, 82, 82, 82, 165, 73, 73, 98, 98], 0.12, 0.04],
  train: [[784, 0, 784, 880, 988, 0, 784, 0, 659, 0, 659, 784, 880, 0, 0, 0], [196, 0, 294, 0, 165, 0, 247, 0], 0.15, 0.03],
};
let step = 0, next = 0;
export function music(name) {
  if (name === tuneName) return;
  tuneName = name || ''; tune = TUNES[name] || null; step = 0; next = 0;
  if (!timer) timer = setInterval(() => {
    if (!ac || !tune || !audio.sound || ac.state !== 'running') { next = 0; return; }
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.25) {
      const [m, b, d, v] = tune, at = next - ac.currentTime, a = m[step % m.length], c = b[step % b.length];
      if (a) tone(a, at, d * 1.3, { vol: v }); if (c) tone(c, at, d * 1.1, { type: 'triangle', vol: v * 2.4 });
      step++; next += d;
    }
  }, 60);
}

let voice = null;
export function say(text) { // read out loud for players who can't read yet
  const s = globalThis.speechSynthesis; if (!s || !audio.voice || !audio.sound) return;
  try {
    if (!voice) { const v = s.getVoices().filter(v => /^en/i.test(v.lang)); voice = v.find(v => v.localService && /US/.test(v.lang)) || v[0] || null; }
    s.cancel(); const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.lang = 'en-US'; u.rate = 0.98; u.pitch = 1.25; s.speak(u);
  } catch { /* no voice on this phone */ }
}
