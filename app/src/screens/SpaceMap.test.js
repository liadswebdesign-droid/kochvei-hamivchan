import { describe, it, expect, vi, afterEach } from 'vitest';
vi.mock('../lib/content.js', () => ({ t: (k, v) => k + (v ? ':' + v.n : ''), tx: (k) => k, loadPassage: async () => null }));
import { stage2Countdown } from './SpaceMap.jsx';

describe('space map countdown chip', () => {
  afterEach(() => vi.useRealTimers());
  const on = (y, m, d, testDate2) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(y, m - 1, d, 12));
    return stage2Countdown(testDate2);
  };
  it('with a date: days to it, then nothing', () => {
    expect(on(2027, 3, 1, '2027-03-14')).toBe('map.countdown:13');
    expect(on(2027, 3, 13, '2027-03-14')).toBe('map.countdown.one');
    expect(on(2027, 3, 14, '2027-03-14')).toBe('map.countdown.today');
    expect(on(2027, 3, 15, '2027-03-14')).toBe(null);
  });
  it('without a (valid) date: the planned months until the window has passed', () => {
    expect(on(2026, 12, 25, null)).toBe('s2.map.window');
    expect(on(2027, 4, 30, 'soon')).toBe('s2.map.window');
    expect(on(2027, 5, 1, null)).toBe(null);
  });
});
