// Soft synthesized sounds (WebAudio, no files). Everything is quiet, rounded (sine/triangle through a low-pass) and
// short; the "try again" boop is low and gentle, never a buzzer. Silent when the active profile's settings say
// sound: false (T6's parent screen sets it), and before the first touch unlocks audio.
// Phone speakers play almost nothing below about 500 Hz, so every sound has its body above that.
import { getActiveId, isSoundOn } from './storage.js';

let ctx = null;
let master = null;

function audio() {
  if (ctx) return ctx;
  const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!C) return null;
  try {
    ctx = new C();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 5200;
    master = ctx.createGain();
    master.gain.value = 1.5;
    master.connect(lp).connect(ctx.destination);
    ctx.onstatechange = flush;
  } catch {
    ctx = null;
  }
  return ctx;
}

// A sound asked for while the audio is still waking up is kept and played as soon as it runs, unless that takes so
// long that it would no longer belong to the tap.
const LATE_MS = 700;
let waiting = null;
function flush() {
  if (!waiting || !ctx || ctx.state !== 'running') return;
  const { fn, at } = waiting;
  waiting = null;
  if (performance.now() - at < LATE_MS) run(fn);
}

// 'suspended' before the first touch; an iPhone also says 'interrupted' after a call, the lock screen or another app.
function wake() {
  const c = audio();
  if (!c || c.state === 'running') return;
  try {
    Promise.resolve(c.resume()).then(flush, () => {});
  } catch {
    /* the next touch tries again */
  }
}

function run(fn) {
  try {
    fn();
  } catch {
    /* never let a sound break the app */
  }
}

function enabled() {
  const pid = getActiveId();
  return !pid || isSoundOn(pid);
}

// Browsers keep audio locked until a user gesture, and they differ on which part of a touch counts: Android takes the
// finger going down, an iPhone only the finger going up or the click. So all of them wake it, every time it sleeps.
// Every tap on an enabled button gets the soft tap sound.
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
export function initSound() {
  if (typeof window === 'undefined') return;
  for (const g of GESTURES) window.addEventListener(g, wake, { capture: true, passive: true });
  // Put to sleep with the page: iPhones can come back from another app with audio that says it runs and is silent.
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.visibilityState !== 'hidden') return wake();
    waiting = null;
    if (ctx.state === 'running') Promise.resolve(ctx.suspend()).catch(() => {});
  });
  window.addEventListener(
    'pointerdown',
    (e) => {
      const b = e.target && e.target.closest && e.target.closest('button:not(:disabled), [data-tap]');
      if (b && !b.hasAttribute('data-silent')) sfx.tap();
    },
    { passive: true },
  );
}

// One enveloped note. `at` = seconds from now.
function note(freq, { at = 0, dur = 0.18, gain = 0.12, type = 'sine', glide = null, attack = 0.008 } = {}) {
  const c = ctx;
  const t0 = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

// A bell-ish tone: fundamental + a quiet octave partial.
function bell(freq, at, dur = 0.42, gain = 0.1) {
  note(freq, { at, dur, gain, type: 'triangle' });
  note(freq * 2, { at, dur: dur * 0.6, gain: gain * 0.25 });
}

function noise(at, dur, gain, from, to) {
  const c = ctx;
  const t0 = c.currentTime + at;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(from, t0);
  bp.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(bp).connect(g).connect(master);
  src.start(t0);
}

const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5, G6 = 1568, C7 = 2093;

const play = (make) => (...args) => {
  if (!enabled()) return;
  const c = audio();
  if (!c) return;
  const fn = () => make(...args);
  if (c.state === 'running') return run(fn);
  waiting = { fn, at: performance.now() };
  wake();
};

const UP = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]; // a major pentatonic: any of its steps sounds right after any other

export const sfx = {
  tap: play(() => note(900, { dur: 0.07, gain: 0.08, glide: 680 })),
  // `streak` = how many answers in a row were right before this one: the chime climbs with it
  correct: play((streak = 0) => {
    const k = UP[Math.min(streak, UP.length - 1)];
    bell(C6 * k, 0, 0.32, 0.14);
    bell(E6 * k, 0.11, 0.5, 0.14);
    if (streak >= 2) bell(G6 * k, 0.22, 0.5, 0.1);
  }),
  tryAgain: play(() => { // "boo-boop": two soft steps down
    note(698, { dur: 0.18, gain: 0.13, glide: 659, attack: 0.02, type: 'triangle' });
    note(587, { at: 0.17, dur: 0.3, gain: 0.13, glide: 523, attack: 0.02, type: 'triangle' });
  }),
  hint: play(() => { // a small bulb lights up
    note(880, { dur: 0.14, gain: 0.08, type: 'triangle' });
    note(1175, { at: 0.1, dur: 0.3, gain: 0.08, type: 'triangle' });
  }),
  next: play(() => note(620, { dur: 0.14, gain: 0.09, glide: 1040, type: 'triangle' })), // a page of a lesson
  launch: play(() => { // the rocket
    noise(0, 0.75, 0.16, 500, 3200);
    note(420, { dur: 0.7, gain: 0.06, glide: 1500, attack: 0.15, type: 'triangle' });
  }),
  land: play(() => { // arriving at a planet
    note(1320, { dur: 0.26, gain: 0.07, glide: 700, attack: 0.03, type: 'triangle' });
    bell(C6, 0.24, 0.4, 0.08);
  }),
  timeUp: play(() => { // the chapter's clock ended: calm bells, no alarm
    [G5, E6, C6].forEach((f, i) => bell(f, i * 0.26, 0.7, 0.11));
  }),
  star: play(() => {
    [E6, G6, C7].forEach((f, i) => note(f, { at: i * 0.055, dur: 0.18, gain: 0.08, type: 'triangle' }));
  }),
  sticker: play(() => {
    noise(0, 0.22, 0.05, 900, 3500); // the peel
    note(880, { at: 0.24, dur: 0.12, gain: 0.08, glide: 1175, type: 'triangle' }); // the pop as it sticks
    bell(C7 * 0.75, 0.3, 0.4, 0.05);
  }),
  fanfare: play(() => {
    [C5, E5, G5].forEach((f, i) => bell(f, i * 0.12, 0.28, 0.12));
    [C5, E5, G5, C6].forEach((f) => bell(f, 0.4, 0.9, 0.08));
    note(E6, { at: 0.42, dur: 0.6, gain: 0.05, type: 'triangle' });
  }),
};
