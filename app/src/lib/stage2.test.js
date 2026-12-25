// Stage B (space world): sessions, chapters, review queue, bookkeeping, and profiles saved before the world existed.
import { describe, it, expect, vi, beforeEach } from 'vitest';

// gen/index.js gets its STAGE2_MAKERS when the generators land. `h.makers` stands in for it: undefined = not there yet.
const h = vi.hoisted(() => ({ makers: undefined, known: true }));
vi.mock('../gen/index.js', async (original) => {
  const real = await original();
  return {
    ...real,
    get STAGE2_MAKERS() { return h.makers; },
    itemFromId: (id) => {
      const m = /^g:(nfc|nft|fr|s2d):(\d):(\d+)$/.exec(id);
      return m ? (h.makers && h.known ? fake(m[1], m[1] === 'fr' ? 's2-shapes' : m[1] === 's2d' ? 's2-problems' : 's2-numbers')(Number(m[2]), Number(m[3])) : null) : real.itemFromId(id);
    },
  };
});
const fake = (code, skill) => (level, seed) => ({ id: `g:${code}:${level}:${seed}`, sig: `${code}:${level}:${seed}`, skill, kind: 'mc', level, type: code, figure: {}, options: [1, 2, 3, 4], answer: 0, mistakes: [null, 'near', 'near', 'near'], hints: [], rule: { key: 'x' }, explain: { key: 'x' } });
const MAKERS = { 's2-numbers': [fake('nfc', 's2-numbers'), fake('nft', 's2-numbers')], 's2-shapes': [fake('fr', 's2-shapes')], 's2-problems': [fake('s2d', 's2-problems')] };

import { buildSession, buildChapter, chapterLevels, planetAvailable, reviewCount, recordForReview, pairItem, sentenceItem, s2ProblemItem } from './session.js';
import { itemFromId } from '../gen/index.js';
import { save, load, getProfiles, getProgress, getReview, getLog, getSettings, getWorld, saveSettings, skillState, saveReview } from './storage.js';
import { getRewards, finishPlanetSession, streakDays } from './rewards.js';
import { accuracy, bucketOf, describeItem } from './stats.js';
import { planets } from '../config.js';

const SKILLS = planets.map((p) => p.id);
const levelOf = (i) => (i <= 15 ? 1 : i <= 40 ? 2 : 3);
const num = (i) => String(i).padStart(3, '0');
const list = (n, make) => Array.from({ length: n }, (_, i) => make(i + 1));
const MIS = [null, 'reversed', 'topic', 'weak'];
const pair = (i) => ({ id: 's2p-' + num(i), level: levelOf(i), relation: 'sound', stem: ['א', 'ב'], options: [['א', 'ב'], ['ג', 'ד'], ['ה', 'ו'], ['ז', 'ח']], answer: 0, relationOptions: ['sound', 'part', 'home'], mistakes: MIS, explain: 'e' });
const sentence = (i) => ({ id: 's2s-' + num(i), level: levelOf(i), type: 'concession', stem: 'x {1} y {2}', options: [['א', 'ב'], ['ג', 'ד'], ['ה', 'ו'], ['ז', 'ח']], answer: 0, mistakes: MIS, hint: 'h', explain: 'e' });
const problem = (i) => ({ id: 's2w-' + num(i), level: levelOf(i), topic: 'rate', stem: 'p', steps: ['q'], stepValues: [6], options: ['6', '7', '8', '9'], answer: 0, check: '6', checkValue: 6, mistakes: MIS, hint: 'h', explain: 'e' });
const wp = (id) => ({ id, level: 1, stem: 'q', options: ['1', '2'], answer: 0 });
const base = { wordProblems: ['wp-a', 'wp-b', 'wp-c', 'wp-d', 'wp-e', 'wp-f', 'wp-g', 'wp-h'].map(wp), pictureRiddles: [], bonus: [], passages: [] };
const full = { ...base, stage2: { pairs: list(60, pair), sentences: list(50, sentence), problems: list(60, problem) } };
const empty = { ...base, stage2: { pairs: [], sentences: [], problems: [] } };
const session = (pid, skill, content, sessions = 0) => buildSession({ pid, skill, level: 1, sessions, content });
const ids = (s) => s.items.map((x) => x.id);

let n = 0;
let pid;
beforeEach(() => {
  h.makers = MAKERS;
  h.known = true;
  pid = 's2-' + ++n;
});

describe('a profile saved by the live version (before the space world)', () => {
  const T = new Date(2026, 11, 24, 17).getTime();
  const blob = () => ({
    progress: { stars: 143, skills: { exercises: { level: 3, best: 3, sessions: 9 }, reading: { level: 2, best: 2, sessions: 4, readingDone: ['inf-01'] }, wordProblems: { level: 1, best: 2, sessions: 2 } }, days: { '2026-12-24': 2 } },
    settings: { sound: false, timeMode: 'free', dailyGoal: 4 },
    rewards: { stickers: { 1: { reason: 'three-stars', t: T }, 2: { reason: 'streak', t: T, days: 2 } }, unseen: [2], gold: 0, lastThreeStarDay: '2026-12-24', sessions: 15, streak: { last: '2026-12-24', days: 3, hit: [2] }, games: { race: { best: 12, plays: 3 } }, starsSeen: 140 },
    review: [{ id: 'wp-b', skill: 'wordProblems', ref: null, due: 2, box: 0 }, { id: 'g:ex:2:5', skill: 'exercises', ref: null, due: 9, box: 1 }, { id: 'inf-01-q2', skill: 'reading', ref: 'inf-01', due: 5, box: 0 }],
    log: [{ t: T, skill: 'exercises', id: 'g:ex:2:5', correct: false, solved: true, tries: 2, ms: 9000, review: false }],
  });
  beforeEach(() => {
    save('profiles', [{ id: pid, name: 'דנה', companion: 'fox', created: T }]);
    for (const [k, v] of Object.entries(blob())) save(`p:${pid}:${k}`, v);
  });

  it('loads with nothing changed and opens on the sea map', () => {
    const b = blob();
    expect(getProfiles()).toEqual([{ id: pid, name: 'דנה', companion: 'fox', created: T }]);
    expect(getProgress(pid)).toEqual(b.progress);
    expect(getRewards(pid)).toEqual(b.rewards);
    expect(getReview(pid)).toEqual(b.review);
    expect(getLog(pid)).toEqual(b.log);
    expect(getSettings(pid)).toEqual({ ...b.settings, world: 'sea', testDate2: null });
    expect(getWorld(pid)).toBe('sea');
    for (const s of SKILLS) expect(skillState(getProgress(pid), s)).toEqual({ level: 1, best: 0, sessions: 0 });
    for (const [k, v] of Object.entries(b)) expect(load(`p:${pid}:${k}`)).toEqual(v); // reading wrote nothing back
  });

  it('travelling to space keeps every other setting, and only for this girl', () => {
    saveSettings(pid, { world: 'space' });
    expect(getSettings(pid)).toEqual({ sound: false, timeMode: 'free', dailyGoal: 4, world: 'space', testDate2: null });
    expect(getWorld('another')).toBe('sea');
    save(`p:${pid}:settings`, { world: 'mars' });
    expect(getWorld(pid)).toBe('sea');
  });

  it('its review queue works next to Stage B entries', async () => {
    recordForReview(pid, pairItem(pair(20)), false, 0);
    recordForReview(pid, MAKERS['s2-numbers'][0](2, 77), false, 0);
    expect(getReview(pid)).toHaveLength(5);
    const sea = await session(pid, 'wordProblems', full, 2);
    expect(sea.items.filter((x) => x.review).map((x) => x.id)).toEqual(['wp-b']);
    expect((await session(pid, 'exercises', full, 9)).items.filter((x) => x.review).map((x) => x.id)).toEqual(['g:ex:2:5']);
    expect((await session(pid, 's2-words', full, 1)).items.filter((x) => x.review).map((x) => x.id)).toEqual(['s2p-020']);
    expect((await session(pid, 's2-numbers', full, 1)).items.filter((x) => x.review).map((x) => x.id)).toEqual(['g:nfc:2:77']);
    expect(getReview(pid)).toHaveLength(5);
  });

  it('a planet session counts like any session: level, stars rating, rounds of the day, stickers, streak', () => {
    const now = new Date(2026, 11, 25, 16);
    const s = finishPlanetSession({ id: pid }, { skill: 's2-shapes', results: list(8, () => ({ firstTry: true, solved: true })) }, now);
    expect(s).toMatchObject({ skill: 's2-shapes', rating: 3, total: 8, firstTry: 8, starsEarned: 8, levelUp: true, level: 2, reviewAdded: 0 });
    expect(s.stickers.map((x) => x.reason)).toEqual(['three-stars', 'streak']);
    const p = getProgress(pid);
    expect(p.skills['s2-shapes']).toEqual({ level: 2, best: 3, sessions: 1 });
    expect(p.days).toEqual({ '2026-12-24': 2, '2026-12-25': 1 });
    expect(p.skills.exercises).toEqual(blob().progress.skills.exercises);
    expect(getRewards(pid).sessions).toBe(16);
    expect(streakDays(pid, now)).toBe(4);
    const again = finishPlanetSession({ id: pid }, { skill: 's2-shapes', results: [{ firstTry: false, solved: false }, { firstTry: true, solved: true }] }, now);
    expect(again).toMatchObject({ rating: 2, starsEarned: 1, levelUp: false, level: 2, reviewAdded: 1, stickers: [] });
  });
});

describe('buildSession for the five skills', () => {
  it('gives 8 different items of the right skill', async () => {
    for (const skill of SKILLS) {
      const s = await session(pid, skill, full);
      expect(s.items).toHaveLength(8);
      expect(new Set(ids(s)).size).toBe(8);
      expect(s.items.every((x) => x.skill === skill && x.kind === 'mc' && x.options.length === 4)).toBe(true);
    }
  });
  it('problems: about 75% written, 25% digit puzzles; numbers use every layout', async () => {
    const s = await session(pid, 's2-problems', full);
    expect(ids(s).filter((x) => x.startsWith('g:s2d:'))).toHaveLength(2);
    expect(new Set((await session(pid, 's2-numbers', full)).items.map((x) => x.type))).toEqual(new Set(['nfc', 'nft']));
  });
  it('problems: one source alone fills the session', async () => {
    expect(ids(await session(pid, 's2-problems', empty)).every((x) => x.startsWith('g:s2d:'))).toBe(true);
    h.makers = undefined;
    const s = await session(pid, 's2-problems', full);
    expect(s.items).toHaveLength(8);
    expect(ids(s).every((x) => x.startsWith('s2w-'))).toBe(true);
  });
  it('without content: an empty session and an unavailable planet, never a crash', async () => {
    h.makers = undefined;
    for (const content of [empty, base]) {
      for (const skill of SKILLS) {
        expect(await session(pid, skill, content)).toEqual({ items: [] });
        expect(buildChapter({ skill, content })).toEqual({ items: [] });
        expect(planetAvailable(skill, content)).toBe(false);
        expect(reviewCount(pid, skill, content)).toBe(0);
      }
    }
    h.makers = MAKERS;
    expect(SKILLS.map((s) => planetAvailable(s, empty))).toEqual([false, false, true, true, true]);
  });
  it('converts the written banks to the item shape', () => {
    expect(pairItem(pair(1))).toMatchObject({ id: 's2p-001', sig: 's2p-001', skill: 's2-words', kind: 'mc', level: 1, type: 'sound', stem: ['א', 'ב'], relationOptions: ['sound', 'part', 'home'], mistakes: MIS, explain: 'e' });
    expect(sentenceItem(sentence(16))).toMatchObject({ id: 's2s-016', skill: 's2-sentences', level: 2, type: 'concession', hintText: 'h' });
    expect(s2ProblemItem(problem(41))).toMatchObject({ id: 's2w-041', skill: 's2-problems', level: 3, type: 'rate', hintText: 'h', steps: ['q'], stepValues: [6] });
  });
});

describe('review queue: Stage B entries that cannot be shown now', () => {
  const due = (id, skill) => ({ id, skill, ref: null, due: 0, box: 0 });
  it('an entry whose generator is not in this build waits; it takes no slot and is not on the badge', async () => {
    h.known = false;
    saveReview(pid, [due('g:nfc:1:1', 's2-numbers'), due('g:nfc:1:2', 's2-numbers'), due('g:s2d:1:3', 's2-problems'), due('s2w-003', 's2-problems')]);
    expect((await session(pid, 's2-numbers', full)).items.some((x) => x.review)).toBe(false);
    expect((await session(pid, 's2-problems', full)).items.filter((x) => x.review).map((x) => x.id)).toEqual(['s2w-003']);
    expect(getReview(pid)).toHaveLength(4);
    expect(reviewCount(pid, 's2-numbers', full)).toBe(0);
    h.known = true; // the generator arrives with a later build
    expect(reviewCount(pid, 's2-numbers', full)).toBe(2);
    expect((await session(pid, 's2-numbers', full)).items.filter((x) => x.review)).toHaveLength(2);
  });
  it('a bank that did not load keeps its entries; a question removed from a loaded bank leaves the queue', async () => {
    saveReview(pid, [due('s2p-900', 's2-words'), due('s2p-001', 's2-words')]);
    expect(await session(pid, 's2-words', empty)).toEqual({ items: [] });
    expect(getReview(pid)).toHaveLength(2);
    await session(pid, 's2-words', full);
    expect(getReview(pid).map((e) => e.id)).toEqual(['s2p-001']);
  });
});

describe('buildChapter', () => {
  it('levels climb from easy to hard, with an easy one in the middle and at the end', () => {
    expect(chapterLevels(10)).toEqual([1, 1, 2, 2, 2, 1, 2, 3, 3, 1]);
  });
  it('gives 10 different items of the skill at those levels', () => {
    for (const skill of SKILLS) {
      for (let k = 0; k < 40; k++) {
        const { items } = buildChapter({ skill, content: full });
        expect(items.map((x) => x.level)).toEqual(chapterLevels(10));
        expect(new Set(items.map((x) => x.sig)).size).toBe(10);
        expect(items.every((x) => x.skill === skill)).toBe(true);
      }
    }
  });
  it('problems: 2 or 3 digit puzzles; numbers alternate the layouts', () => {
    const gen = buildChapter({ skill: 's2-problems', content: full }).items.filter((x) => x.id.startsWith('g:')).length;
    expect(gen).toBe(3);
    const types = buildChapter({ skill: 's2-numbers', content: full }).items.map((x) => x.type);
    expect(types.filter((x) => x === 'nfc')).toHaveLength(5);
  });
  it('a small bank gives a shorter chapter, a level that ran out is filled from the nearest one', () => {
    const small = { ...base, stage2: { pairs: list(6, pair), sentences: [], problems: [] } };
    expect(new Set(buildChapter({ skill: 's2-words', content: small }).items.map((x) => x.id)).size).toBe(6);
    const easyOnly = { ...base, stage2: { pairs: list(15, pair), sentences: [], problems: [] } };
    expect(buildChapter({ skill: 's2-words', content: easyOnly }).items).toHaveLength(10);
  });
});

describe('Stage A ids and the parent screen', () => {
  it('itemFromId still resolves every Stage A generator', () => {
    for (const code of ['ex', 'mn', 'iq', 'pr', 'dr']) for (const level of [1, 2, 3]) expect(itemFromId(`g:${code}:${level}:4711`)).toMatchObject({ id: `g:${code}:${level}:4711`, level });
    expect(itemFromId('wp-01')).toBe(null);
  });
  it('one accuracy row per Stage B skill, after the Stage A rows', () => {
    const e = (skill, id, correct) => ({ skill, id, correct });
    const rows = accuracy([e('s2-shapes', 'g:fr:1:1', true), e('s2-words', 's2p-001', false), e('reading', 'inf-01-q1', true), e('exercises', 'g:ex:1:1', true), e('s2-shapes', 'g:fr:1:2', false)], {});
    expect(rows.map((r) => [r.key, r.pct])).toEqual([['exercises', 100], ['reading:other', 100], ['s2-words', 0], ['s2-shapes', 50]]);
    expect(bucketOf(e('s2-problems', 's2w-001', true))).toBe('s2-problems');
  });
  it('describes Stage B mistakes', () => {
    const ctx = { ...base, questions: {}, stage2: full.stage2 };
    expect(describeItem('s2p-001', ctx)).toEqual({ text: 'א : ב' });
    expect(describeItem('s2s-001', ctx)).toEqual({ text: 'x ___ y ___' });
    expect(describeItem('s2w-001', ctx)).toEqual({ text: 'p' });
    expect(describeItem('g:nfc:1:5', ctx)).toEqual({ key: 'parent.mistakes.figure' });
    h.known = false;
    expect(describeItem('g:nfc:1:5', ctx)).toEqual({ key: 'parent.mistakes.figure' });
    expect(describeItem('g:s2d:1:5', ctx)).toEqual({ key: 'parent.mistakes.digits' });
    expect(describeItem('g:ex:1:5', ctx).math).toBe(true);
    expect(describeItem('s2p-900', { ...base, questions: {} }).text).toBe('s2p-900');
  });
});
