import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  applyStreak, currentStreak, prevDay, localDay, nextSticker, emptyRewards, practiceRewards,
  awardSticker, onPracticeComplete, onMockComplete, onGameComplete, getRewards, streakDays, goldCount, earnedCount,
} from './rewards.js';
import { STICKER_COUNT } from '../config.js';
import { saveRewardsRaw } from './storage.js';

// Local-time dates (the streak is counted in the device's calendar, never UTC).
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h);
let pid = 0;
const freshProfile = () => ({ id: 'test-' + ++pid });

describe('local calendar days', () => {
  it('formats the local date, not UTC', () => {
    expect(localDay(at(2026, 11, 14, 0))).toBe('2026-11-14'); // just after local midnight
    expect(localDay(at(2026, 11, 14, 23))).toBe('2026-11-14');
  });
  it('steps back across month, year and DST boundaries', () => {
    expect(prevDay('2026-12-01')).toBe('2026-11-30');
    expect(prevDay('2027-01-01')).toBe('2026-12-31');
    expect(prevDay('2026-03-01')).toBe('2026-02-28');
    expect(prevDay('2026-03-28')).toBe('2026-03-27'); // Israel DST starts late March
    expect(prevDay('2026-10-26')).toBe('2026-10-25'); // and ends late October
  });
});

describe('streak', () => {
  it('counts consecutive days and pays 2/4/6/8/10 once each', () => {
    let s = null;
    const got = [];
    for (let d = 1; d <= 12; d++) {
      const r = applyStreak(s, `2026-11-${String(d).padStart(2, '0')}`);
      s = r.streak;
      got.push(r.milestone);
    }
    expect(s.days).toBe(12);
    expect(got).toEqual([null, 2, null, 4, null, 6, null, 8, null, 10, null, null]);
  });
  it('a second activity on the same day changes nothing', () => {
    const a = applyStreak(null, '2026-11-14').streak;
    const b = applyStreak(a, '2026-11-15');
    expect(b.milestone).toBe(2);
    const c = applyStreak(b.streak, '2026-11-15');
    expect(c.milestone).toBe(null);
    expect(c.streak.days).toBe(2);
  });
  it('a missed day restarts the run, and milestones can be earned again', () => {
    let s = applyStreak(null, '2026-11-10').streak;
    s = applyStreak(s, '2026-11-11').streak; // 2 → paid
    const r = applyStreak(s, '2026-11-13'); // skipped the 12th
    expect(r.streak.days).toBe(1);
    expect(r.streak.hit).toEqual([]);
    expect(applyStreak(r.streak, '2026-11-14').milestone).toBe(2);
  });
  it('shows yesterday’s run until today ends, then 0', () => {
    const s = { last: '2026-11-14', days: 3, hit: [2] };
    expect(currentStreak(s, '2026-11-14')).toBe(3);
    expect(currentStreak(s, '2026-11-15')).toBe(3);
    expect(currentStreak(s, '2026-11-16')).toBe(0);
    expect(currentStreak(null, '2026-11-16')).toBe(0);
  });
});

describe('sticker rules', () => {
  it('stickers come in album order and stop when the album is full', () => {
    expect(nextSticker({})).toBe(1);
    expect(nextSticker({ 1: {}, 2: {}, 4: {} })).toBe(3);
    const full = Object.fromEntries(Array.from({ length: STICKER_COUNT }, (_, i) => [i + 1, {}]));
    expect(nextSticker(full)).toBe(null);
  });
  it('3 stars earns a sticker; 1–2 stars does not', () => {
    const r = emptyRewards();
    r.streak = { last: '2026-11-14', days: 1, hit: [] };
    const now = at(2026, 11, 14);
    expect(practiceRewards(r, { rating: 2 }, now)).toEqual([]);
    expect(practiceRewards(r, { rating: 3 }, now).map((s) => s.reason)).toEqual(['three-stars']);
  });
  it('only the first 3-star session of a calendar day earns a sticker', () => {
    const r = emptyRewards();
    expect(practiceRewards(r, { rating: 3 }, at(2026, 11, 14, 9)).map((s) => s.reason)).toEqual(['three-stars']);
    expect(practiceRewards(r, { rating: 3 }, at(2026, 11, 14, 17))).toEqual([]);
    // next day: the 3-star sticker is back (plus the 2-day streak sticker)
    expect(practiceRewards(r, { rating: 3 }, at(2026, 11, 15, 8)).map((s) => s.reason)).toEqual(['three-stars', 'streak']);
    expect(practiceRewards(r, { rating: 3 }, at(2026, 11, 15, 19))).toEqual([]);
    expect(Object.keys(r.stickers)).toEqual(['1', '2', '3']);
  });
  it('a full album turns every reward into a gold star', () => {
    const r = emptyRewards();
    r.stickers = Object.fromEntries(Array.from({ length: STICKER_COUNT }, (_, i) => [i + 1, { reason: 'mock', t: 0 }]));
    r.sessions = 4;
    r.streak = { last: '2026-11-13', days: 1, hit: [] };
    const got = practiceRewards(r, { rating: 3 }, at(2026, 11, 14));
    expect(got.map((s) => s.reason)).toEqual(['three-stars', 'five-sessions', 'streak']);
    expect(got.every((s) => s.n === null)).toBe(true);
    expect(got.map((s) => s.gold)).toEqual([1, 2, 3]);
    expect(got[2].days).toBe(2);
    expect(r.gold).toBe(3);
    expect(r.unseen).toEqual([]);
    expect(Object.keys(r.stickers)).toHaveLength(STICKER_COUNT);
  });
  it('every 5th session earns a sticker, whatever the stars', () => {
    const r = emptyRewards();
    r.streak = { last: '2026-11-14', days: 1, hit: [] };
    const now = at(2026, 11, 14);
    const reasons = [];
    for (let i = 0; i < 10; i++) reasons.push(practiceRewards(r, { rating: 1 }, now).map((s) => s.reason));
    expect(reasons.map((x) => x.join())).toEqual(['', '', '', '', 'five-sessions', '', '', '', '', 'five-sessions']);
  });
  it('a 3-star 5th session on a streak day earns three stickers', () => {
    const r = emptyRewards();
    r.sessions = 4;
    r.streak = { last: '2026-11-13', days: 1, hit: [] };
    const got = practiceRewards(r, { rating: 3 }, at(2026, 11, 14));
    expect(got.map((s) => s.reason)).toEqual(['three-stars', 'five-sessions', 'streak']);
    expect(got.map((s) => s.n)).toEqual([1, 2, 3]);
    expect(got[2].days).toBe(2);
    expect(r.unseen).toEqual([1, 2, 3]);
  });
});

describe('an album filled when it had 24 places', () => {
  const T = at(2026, 11, 29).getTime();
  const old = () => ({
    ...emptyRewards(),
    stickers: Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i + 1, { reason: i % 2 ? 'mock' : 'three-stars', t: T + i }])),
    unseen: [24], gold: 3, lastThreeStarDay: '2026-11-29', sessions: 41, streak: { last: '2026-11-29', days: 10, hit: [2, 4, 6, 8, 10] }, starsSeen: 300,
  });
  it('keeps every sticker and gold star, gets nothing by itself, and has empty places again', () => {
    const p = freshProfile();
    saveRewardsRaw(p.id, old());
    expect(getRewards(p)).toEqual(old());
    expect(earnedCount(p)).toBe(24);
    expect(STICKER_COUNT).toBeGreaterThan(24);
  });
  it('the next rewards are the stickers from 25 on, then gold stars continue from 3', () => {
    const rest = Array.from({ length: STICKER_COUNT - 24 }, (_, i) => 25 + i);
    const p = freshProfile();
    saveRewardsRaw(p.id, old());
    const got = Array.from({ length: rest.length + 1 }, () => awardSticker(p, 'mock', at(2026, 12, 25)));
    expect(got.slice(0, -1).map((s) => s.n)).toEqual(rest);
    expect(got.at(-1)).toEqual({ n: null, gold: 4, reason: 'mock' });
    const r = getRewards(p);
    for (let n = 1; n <= 24; n++) expect(r.stickers[n]).toEqual(old().stickers[n]);
    expect(r.unseen).toEqual([24, ...rest]);
  });
});

it('every sticker of the album has its picture', () => {
  for (let n = 1; n <= STICKER_COUNT; n++) expect(fs.existsSync(path.resolve(__dirname, `../../public/art/stickers/sticker-${String(n).padStart(2, '0')}.webp`)), `sticker ${n}`).toBe(true);
});

describe('storage-backed API', () => {
  let p;
  beforeEach(() => (p = freshProfile()));
  it('awardSticker accepts a profile object or an id', () => {
    expect(awardSticker(p, 'mock')).toMatchObject({ n: 1, reason: 'mock' });
    expect(awardSticker(p.id, 'mock')).toMatchObject({ n: 2, reason: 'mock' });
    expect(Object.keys(getRewards(p).stickers)).toEqual(['1', '2']);
  });
  it('onMockComplete gives the mock sticker and counts the day', () => {
    onPracticeComplete(p, { rating: 1 }, at(2026, 11, 13));
    const got = onMockComplete(p, at(2026, 11, 14));
    expect(got.map((s) => s.reason)).toEqual(['mock', 'streak']);
    expect(streakDays(p, at(2026, 11, 14))).toBe(2);
    // every finished mock pays, even twice on the same day
    expect(onMockComplete(p, at(2026, 11, 14, 18)).map((s) => s.reason)).toEqual(['mock']);
  });
  it('a full album keeps paying gold stars and stores the count', () => {
    for (let i = 0; i < STICKER_COUNT; i++) awardSticker(p, 'mock', at(2026, 11, 14));
    expect(awardSticker(p, 'mock', at(2026, 11, 14))).toEqual({ n: null, gold: 1, reason: 'mock' });
    expect(onMockComplete(p, at(2026, 11, 14))).toEqual([{ n: null, gold: 2, reason: 'mock' }]);
    expect(onMockComplete(p, at(2026, 11, 15))).toEqual([
      { n: null, gold: 3, reason: 'mock' },
      { n: null, gold: 4, reason: 'streak', days: 2 },
    ]);
    expect(goldCount(p)).toBe(4);
    expect(earnedCount(p)).toBe(STICKER_COUNT);
  });
  it('games keep a personal best and count toward the streak', () => {
    const a = onGameComplete(p, 'race', 7, at(2026, 11, 14));
    expect(a).toMatchObject({ best: 7, prevBest: 0, record: true, stickers: [] });
    const b = onGameComplete(p, 'race', 5, at(2026, 11, 15));
    expect(b.record).toBe(false);
    expect(b.best).toBe(7);
    expect(b.stickers.map((s) => s.reason)).toEqual(['streak']);
    expect(getRewards(p).games.race).toEqual({ best: 7, plays: 2 });
  });
});
