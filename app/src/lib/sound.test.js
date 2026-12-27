import { beforeEach, describe, expect, it, vi } from 'vitest';

// A stand-in for the browser's audio: it counts started notes and wakes only when `allow` says the gesture counts.
let made, started, allow, listeners, clock;
class FakeAudio {
  constructor() { this.state = 'suspended'; this.currentTime = 0; this.sampleRate = 8000; this.destination = {}; made.push(this); }
  set(state) { this.state = state; this.onstatechange?.(); }
  resume() { return allow ? Promise.resolve().then(() => this.set('running')) : new Promise(() => {}); }
  suspend() { this.set('suspended'); return Promise.resolve(); }
  node() { const p = { setValueAtTime() {}, exponentialRampToValueAtTime() {}, value: 0 }; return { gain: p, frequency: p, Q: p, connect: (x) => x, start: () => started.push(this.state), stop() {} }; }
  createGain() { return this.node(); }
  createOscillator() { return this.node(); }
  createBiquadFilter() { return this.node(); }
  createBufferSource() { return this.node(); }
  createBuffer(_, n) { return { getChannelData: () => new Float32Array(n) }; }
}
const fire = async (name, visible) => {
  if (visible) document.visibilityState = visible;
  (listeners[name] || []).forEach((f) => f({ target: null }));
  await new Promise((r) => setTimeout(r));
};

let sfx;
beforeEach(async () => {
  [made, started, allow, listeners, clock] = [[], [], false, {}, 1000];
  const target = { addEventListener: (n, f) => (listeners[n] ||= []).push(f) };
  vi.stubGlobal('window', { ...target, AudioContext: FakeAudio });
  vi.stubGlobal('document', { ...target, visibilityState: 'visible' });
  vi.stubGlobal('performance', { now: () => clock });
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} });
  vi.resetModules();
  const m = await import('./sound.js');
  m.initSound();
  sfx = m.sfx;
});

describe('waking the audio', () => {
  it('an iPhone: the finger going down does not count, the finger going up does, and the sound still comes', async () => {
    await fire('pointerdown');
    sfx.correct();
    expect(started).toEqual([]);
    allow = true;
    await fire('touchend');
    expect(started.length).toBeGreaterThan(0);
    expect(new Set(started)).toEqual(new Set(['running']));
  });
  it('comes back after a call or another app', async () => {
    allow = true;
    await fire('click');
    made[0].state = 'interrupted';
    await fire('click');
    sfx.star();
    expect(made[0].state).toBe('running');
    expect(started.length).toBe(3);
  });
  it('sleeps with the page and wakes with it', async () => {
    allow = true;
    await fire('click');
    await fire('visibilitychange', 'hidden');
    expect(made[0].state).toBe('suspended');
    await fire('visibilitychange', 'visible');
    expect(made[0].state).toBe('running');
  });
  it('a sound that waited too long is dropped', async () => {
    sfx.correct();
    clock += 5000;
    allow = true;
    await fire('click');
    expect(started).toEqual([]);
  });
  it('makes one audio only', async () => {
    for (const g of ['pointerdown', 'pointerup', 'touchend', 'click']) await fire(g);
    expect(made.length).toBe(1);
  });
});

it('every sound plays without an error, at every streak', async () => {
  allow = true;
  await fire('click');
  for (const name of Object.keys(sfx)) {
    const before = started.length;
    sfx[name]();
    expect(started.length, name).toBeGreaterThan(before);
  }
  for (let s = 0; s < 12; s++) sfx.correct(s);
});
