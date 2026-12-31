import { root } from './root.js';
const KEY = 'sound';
let ac = null,
  bank = null,
  on = false,
  asked = 0;
const dress = () => {
  document.body.dataset.sound = on ? 'on' : 'off';
  for (const b of document.querySelectorAll('[data-mute]')) b.setAttribute('aria-pressed', on);
};
export function turn(to, quiet) {
  on = to;
  dress();
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {}
  if (!on) {
    hush();
    calm?.pause();
  } else {
    audio();
    if (!quiet) pluck(440, 0.16);
  }
}
try {
  on = localStorage.getItem(KEY) === 'on';
} catch {}
dress();
document.addEventListener('click', (e) => {
  if (e.target.closest?.('[data-mute]')) turn(!on);
});
function hint() {
  if (performance.now() - asked < 2500) return;
  asked = performance.now();
  for (const b of document.querySelectorAll('[data-mute]')) {
    b.classList.remove('ask');
    void b.offsetWidth;
    b.classList.add('ask');
  }
}
const kept = {},
  playing = new Set();
// With the side switch on silent, an iPhone mutes web audio unless the page asks for playback, or is playing an <audio>. In a frame only the second works, so a silent one runs while sound is on.
let calm = null;
function silence() {
  const n = 16000,
    b = new Uint8Array(44 + n).fill(128),
    d = new DataView(b.buffer),
    put = (at, s) => {
      for (let i = 0; i < s.length; i++) b[at + i] = s.charCodeAt(i);
    };
  put(0, 'RIFF');
  d.setUint32(4, 36 + n, true);
  put(8, 'WAVEfmt ');
  d.setUint32(16, 16, true);
  d.setUint16(20, 1, true);
  d.setUint16(22, 1, true);
  d.setUint32(24, 8000, true);
  d.setUint32(28, 8000, true);
  d.setUint16(32, 1, true);
  d.setUint16(34, 8, true);
  put(36, 'data');
  d.setUint32(40, n, true);
  const a = new Audio(`data:audio/wav;base64,${btoa(String.fromCharCode(...b))}`);
  a.loop = true;
  a.setAttribute('playsinline', '');
  return a;
}
function audio() {
  ac ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state !== 'running') ac.resume();
  if (navigator.audioSession) {
    try {
      navigator.audioSession.type = 'playback';
    } catch {}
    calm ||= silence();
    if (calm.paused) calm.play().catch(() => {});
  }
  return ac;
}
for (const e of ['touchend', 'click', 'keydown'])
  addEventListener(
    e,
    () => {
      if (on && (ac?.state !== 'running' || calm?.paused)) audio();
    },
    { capture: true, passive: true },
  );
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    calm?.pause();
    ac?.suspend();
  } else if (on) ac?.resume();
});

// A plucked string: a burst of noise going round a short delay line (Karplus and Strong, 1983).
export function pluck(freq, loud = 0.2) {
  if (!on) return hint();
  try {
    audio();
    if (!kept[freq]) {
      const n = (ac.sampleRate * 1.8) | 0,
        p = Math.round(ac.sampleRate / freq),
        b = ac.createBuffer(1, n, ac.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = i < p ? Math.random() * 2 - 1 : (d[i - p] + d[i - p + 1]) * 0.498;
      kept[freq] = b;
    }
    const s = ac.createBufferSource(),
      g = ac.createGain();
    s.buffer = kept[freq];
    g.gain.value = loud;
    s.connect(g).connect(ac.destination);
    s.start();
  } catch {}
}

// file: [quarter tones above low G, how sharp the recording is in cents]
const NOTES = {
  G3: [0, -1],
  A3: [4, -3.3],
  C4: [10, -3],
  E4: [18, -1.6],
  G4: [24, 10],
  A4: [28, 20.8],
  C5: [34, 1.6],
  E5: [42, 23.9],
};
export const hertz = (q) => 195.998 * 2 ** (q / 24);
export function violin() {
  if (!on) return Promise.resolve(null);
  try {
    audio();
  } catch {
    return Promise.resolve(null);
  }
  return (bank ||= Promise.all(
    Object.entries(NOTES).map(async ([n, [q, cents]]) => {
      const f = await (await fetch(`${root}sounds/${n}.mp3`)).arrayBuffer();
      return { q, cents, b: await new Promise((yes, no) => ac.decodeAudioData(f, yes, no)) };
    }),
  ).catch(() => (bank = null)));
}
export const rate = (q, s) => 2 ** ((q - s.q) / 24 - s.cents / 1200);
export async function bow(q, len = 0.6, loud = 0.5) {
  if (!on) return hint();
  const all = await violin();
  if (!all) return pluck(hertz(q), loud * 0.5);
  const s = all.reduce((x, y) => (Math.abs(y.q - q) < Math.abs(x.q - q) ? y : x)),
    n = ac.createBufferSource(),
    g = ac.createGain(),
    t = ac.currentTime + 0.01;
  n.buffer = s.b;
  n.playbackRate.value = rate(q, s);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(loud, t + 0.04);
  g.gain.setValueAtTime(loud, t + len);
  g.gain.linearRampToValueAtTime(0, t + len + 0.16);
  n.connect(g).connect(ac.destination);
  n.start(t, 0.05);
  n.stop(t + len + 0.2);
  const it = { n, g };
  playing.add(it);
  n.onended = () => playing.delete(it);
}
export function hush() {
  for (const { n, g } of playing)
    try {
      const t = ac.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0, t, 0.03);
      n.stop(t + 0.15);
    } catch {}
  playing.clear();
}
