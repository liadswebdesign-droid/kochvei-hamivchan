import { beforeEach, describe, expect, it, vi } from 'vitest';
import { h, render } from 'preact';
import fs from 'node:fs';
import path from 'node:path';
import { createProfile, getLog, getProgress, getReview, logAttempt } from '../lib/storage.js';
import { getRewards, payPastChapters } from '../lib/rewards.js';
import { loadCore } from '../lib/content.js';
import { buildChapter, pairItem, reviewCount, s2ProblemItem, sentenceItem } from '../lib/session.js';
import { GENERATORS, itemFromId, STAGE2_MAKERS } from '../gen/index.js';
import { CHAPTER_MINUTES, chapterResults, chapterStep, finishChapter, hasDiscovered, markDiscovered, newChapter, newRun, recordAnswer, runStep, unanswered } from './engine.js';
import { failedGap, parseStem } from './sentences.jsx';
import { useTapGuard } from './parts.jsx';
import { MODULES } from './index.js';
import { Run, hintsOf } from './Run.jsx';
import { Chapter } from './Chapter.jsx';
import { find, installDom, tap, text } from './fake-dom.js';

const json = (f) => JSON.parse(fs.readFileSync(path.resolve(__dirname, f), 'utf8'));
const list = (j) => (Array.isArray(j) ? j : j.items || Object.values(j).find(Array.isArray));
const bank = (name) => list(json(`../../../content/src/stage2/${name}.json`));
const UI = json('../../../content/src/ui.json');
const content = { stage2: { pairs: bank('pairs'), sentences: bank('sentences'), problems: bank('problems') } };
const sentences = content.stage2.sentences.map(sentenceItem);
const wrong = (item, k = 1) => (item.answer + k) % 4;
const play = (s, ...actions) => actions.reduce(runStep, s);
const pick = (i) => [{ type: 'select', i }, { type: 'check' }];

let profile;
let n = 0;
beforeEach(() => {
  profile = { id: createProfile('בודקת ' + ++n, 'fox'), companion: 'fox' };
});

describe('practice: tries, hints and scoring', () => {
  const items = sentences.slice(0, 2);
  const [a] = items;
  it('right on the first try', () => {
    const s = play(newRun(items), ...pick(a.answer));
    expect(s).toMatchObject({ phase: 'correct', attempt: 1, results: [{ id: a.id, firstTry: true, solved: true }] });
  });
  it('one miss: hint 1, then hint 2 on request, then a right second try', () => {
    let s = play(newRun(items), ...pick(wrong(a)));
    expect(s).toMatchObject({ phase: 'hint', attempt: 2, hint: 1, choice: null, picked: wrong(a), marks: { [wrong(a)]: 'wrong' }, results: [] });
    expect(runStep(s, { type: 'select', i: wrong(a) })).toBe(s); // crossed out
    s = runStep(s, { type: 'moreHint' });
    expect(s.hint).toBe(2);
    expect(runStep(s, { type: 'moreHint' })).toBe(s);
    expect(play(s, ...pick(a.answer))).toMatchObject({ phase: 'correct', results: [{ firstTry: false, solved: true }] });
  });
  it('two misses: the solution, then on', () => {
    const s = play(newRun(items), ...pick(wrong(a)), ...pick(wrong(a, 2)));
    expect(s).toMatchObject({ phase: 'explain', marks: { [a.answer]: 'correct' }, results: [{ firstTry: false, solved: false }] });
    expect(runStep(s, { type: 'next' })).toMatchObject({ idx: 1, phase: 'answer', attempt: 1, hint: 0, marks: {}, done: false });
  });
  it('taps out of turn change nothing', () => {
    const s = newRun(items);
    expect(runStep(s, { type: 'check' })).toBe(s); // nothing chosen
    expect(runStep(s, { type: 'next' })).toBe(s);
    const right = play(s, ...pick(a.answer));
    expect(runStep(right, { type: 'check' })).toBe(right); // the second tap of a double tap
    const over = play(right, { type: 'next' }, ...pick(items[1].answer), { type: 'next' });
    expect(over.done).toBe(true);
    expect(runStep(over, { type: 'next' })).toBe(over);
  });
  it('stores log, review and star as the first world does', () => {
    recordAnswer(profile.id, a, { firstTry: true, solved: true }, 0, 1200);
    expect(getProgress(profile.id).stars).toBe(1);
    expect(getReview(profile.id)).toEqual([]);
    recordAnswer(profile.id, items[1], { firstTry: false, solved: true }, 0, 900);
    expect(getProgress(profile.id).stars).toBe(2);
    recordAnswer(profile.id, sentences[2], { firstTry: false, solved: false }, 0, 700);
    expect(getProgress(profile.id).stars).toBe(2);
    expect(getReview(profile.id).map((r) => r.id)).toEqual([items[1].id, sentences[2].id]);
    expect(getLog(profile.id)).toMatchObject([
      { skill: 's2-sentences', id: a.id, correct: true, solved: true, tries: 1, ms: 1200, review: false },
      { id: items[1].id, correct: false, solved: true, tries: 2 },
      { correct: false, solved: false, tries: 2 },
    ]);
  });
});

describe('the practice screen', () => {
  const pairs = content.stage2.pairs.filter((p) => p.level === 1).slice(0, 8);
  const byId = new Map(pairs.map((p) => [p.id, pairItem(p)]));
  const tick = () => new Promise((r) => setTimeout(r, 5));
  async function open(skill, only) {
    vi.stubGlobal('fetch', async (url) => ({ ok: true, json: async () => (/ui\.json$/.test(url) ? UI : /manifest/.test(url) ? { optional: [] } : []) }));
    await loadCore();
    const root = installDom();
    const onFinish = vi.fn();
    render(h(Run, { profile, skill, content: { stage2: only }, module: MODULES[skill], onQuit() {}, onFinish }), root);
    await vi.waitFor(() => expect(find(root, 'choice').length).toBeGreaterThan(0));
    return { root, onFinish };
  }
  const check = async (root, i) => {
    tap(find(root, 'choice')[i]);
    await tick();
    tap(find(root, 'btn-check')[0]);
    tap(find(root, 'btn-check')[0]);
    await tick();
  };

  it('a wrong relation in the naming step costs nothing: first try, star, one log line', async () => {
    const { root } = await open('s2-words', { pairs });
    const item = byId.get(globalThis.__khItem.id);
    expect(find(root, 'choices')).toEqual([]); // the naming step comes first
    const right = item.relationOptions.indexOf(item.relation);
    tap(find(root, 'prep-choice')[(right + 1) % 3]);
    await tick();
    expect(find(root, 'prep-choice')[(right + 1) % 3].attrs.class ?? find(root, 'prep-choice')[(right + 1) % 3].className).toContain('wrong');
    expect(getLog(profile.id)).toEqual([]);
    tap(find(root, 'prep-choice')[right]);
    await tick();
    expect(text(root)).toContain(UI['s2.rel.' + item.relation]);
    await check(root, item.answer);
    expect(getLog(profile.id)).toMatchObject([{ id: item.id, correct: true, solved: true, tries: 1 }]);
    expect(getProgress(profile.id).stars).toBe(1);
    expect(getReview(profile.id)).toEqual([]);
    render(null, root);
  });
  it('a miss names the mistake and shows hint 1; "another hint" adds hint 2', async () => {
    const { root } = await open('s2-sentences', { sentences: content.stage2.sentences.filter((s) => !/\{\{/.test(s.hint)).slice(0, 8) });
    const item = globalThis.__khItem;
    await check(root, wrong(item));
    expect(text(find(root, 'mistake')[0])).toBe(UI['s2.mistake.' + item.mistakes[wrong(item)]]);
    expect(find(root, 'hint-text').length).toBe(1);
    tap(find(root, 'btn-ghost')[0]);
    await tick();
    expect(find(root, 'hint-text').map(text).map((x) => x.trim())).toEqual([UI['s2.hint.sentences'], item.hintText]);
    expect(getLog(profile.id)).toEqual([]); // still open
    render(null, root);
  });
});

describe('double taps', () => {
  it('a tap right after something new opened is stopped; later taps, and the first screen, are not', () => {
    const root = installDom();
    const clock = vi.spyOn(performance, 'now');
    let guard;
    const App = ({ screen }) => {
      const g = useTapGuard(screen);
      guard ||= g; // one listener for the life of the app, like in App.jsx
      return null;
    };
    const stopped = (at) => {
      let hit = false;
      clock.mockReturnValue(at);
      guard({ stopPropagation: () => (hit = true) });
      return hit;
    };
    clock.mockReturnValue(1000);
    render(h(App, { screen: 'map' }), root);
    expect(stopped(1010)).toBe(false);
    clock.mockReturnValue(5000);
    render(h(App, { screen: 'planet' }), root);
    expect(stopped(5250)).toBe(true);
    expect(stopped(5400)).toBe(false);
    clock.mockRestore();
  });
});

describe('chapter', () => {
  const start = (clock = false) => chapterStep(newChapter(buildChapter({ skill: 's2-sentences', content }).items), { type: 'start', clock, now: 1000 });
  const go = (s, ...actions) => actions.reduce(chapterStep, s);
  const answerAll = (s, skip = []) => s.items.reduce((x, it, i) => (skip.includes(i) ? x : go(x, { type: 'go', i }, { type: 'answer', i: it.answer })), s);

  it('moves freely, keeps answers, marks questions to come back to', () => {
    let s = go(start(), { type: 'answer', i: 2 }, { type: 'go', i: 7 }, { type: 'mark' }, { type: 'go', i: 0 });
    expect(s).toMatchObject({ idx: 0, answers: { 0: 2 }, marked: { 7: true }, deadline: null });
    expect(unanswered(s)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(go(s, { type: 'go', i: -1 })).toBe(s);
    expect(go(s, { type: 'go', i: 10 })).toBe(s);
    s = go(s, { type: 'answer', i: 3 }, { type: 'go', i: 7 }, { type: 'mark' });
    expect(s).toMatchObject({ answers: { 0: 3 }, marked: { 7: false } });
  });
  it('reminds once about open questions, and opens the first of them', () => {
    let s = go(answerAll(start(), [3, 6]), { type: 'finish' });
    expect(s.stage).toBe('remind');
    s = go(s, { type: 'backToQuestions' });
    expect(s).toMatchObject({ stage: 'run', idx: 3 });
    expect(go(s, { type: 'finish' }).stage).toBe('results');
    expect(go(answerAll(start()), { type: 'finish' }).stage).toBe('results'); // nothing open: no reminder
  });
  it('the clock ends the chapter, also behind the reminder; without a clock time never ends it', () => {
    const end = 1000 + CHAPTER_MINUTES * 60000;
    const s = start(true);
    expect(go(s, { type: 'tick', now: end - 1 })).toBe(s);
    const stop = go(s, { type: 'tick', now: end });
    expect(stop.stage).toBe('stop');
    expect(go(stop, { type: 'answer', i: 1 })).toBe(stop);
    expect(go(stop, { type: 'toResults' }).stage).toBe('results');
    expect(go(s, { type: 'finish' }, { type: 'tick', now: end }).stage).toBe('stop');
    const free = start();
    expect(go(free, { type: 'tick', now: end * 9 })).toBe(free);
  });
  it('leaving never drops answers silently: it asks first, also over the reminder, and after the clock it opens the results', async () => {
    vi.stubGlobal('fetch', async (url) => ({ ok: true, json: async () => (/ui\.json$/.test(url) ? UI : /manifest/.test(url) ? { optional: [] } : []) }));
    await loadCore();
    const tick = () => new Promise((r) => setTimeout(r, 5));
    const root = installDom();
    const askQuit = {};
    const onHome = vi.fn();
    render(h(Chapter, { profile, skill: 's2-sentences', content, module: MODULES['s2-sentences'], askQuit, onHome, onAgain() {}, onAlbum() {} }), root);
    const act = async (a) => { globalThis.__khChapter.act(a); await tick(); };
    await act({ type: 'start', clock: true, now: Date.now() });
    await act({ type: 'answer', i: 0 });
    await act({ type: 'finish' }); // nine questions are open
    expect(globalThis.__khChapter.stage).toBe('remind');
    askQuit.current();
    await tick();
    expect(onHome).not.toHaveBeenCalled();
    expect(text(root)).toContain(UI['s2.chapter.quitText']);
    await act({ type: 'tick', now: Date.now() + CHAPTER_MINUTES * 60000 });
    expect(globalThis.__khChapter.stage).toBe('stop');
    askQuit.current();
    await tick();
    expect(onHome).not.toHaveBeenCalled();
    expect(globalThis.__khChapter.stage).toBe('results');
    expect(getLog(profile.id).length).toBe(10);
    render(null, root);
  });
  it('results: stars, misses and blanks to review, own best, one finished session', () => {
    let s = answerAll(start(), [4]);
    s = go(s, { type: 'go', i: 1 }, { type: 'answer', i: wrong(s.items[1]) }, { type: 'finish' }, { type: 'toResults' });
    expect(chapterResults(s).filter((r) => r.solved).length).toBe(8);
    const sum = finishChapter(profile, 's2-sentences', s, { 0: 5000 });
    expect(sum).toMatchObject({ right: 8, best: 8, record: false, reviewAdded: 2, starsEarned: 8 });
    const p = getProgress(profile.id);
    expect(p.stars).toBe(8);
    expect(p.skills['s2-sentences']).toMatchObject({ sessions: 1, chapterBest: 8 });
    expect(getReview(profile.id).map((r) => r.id).sort()).toEqual([s.items[1].id, s.items[4].id].sort());
    expect(reviewCount(profile.id, 's2-sentences', content)).toBe(2);
    const log = getLog(profile.id);
    expect(log.length).toBe(10);
    expect(log.every((e) => e.chapter && e.skill === 's2-sentences')).toBe(true);
    expect(log.filter((e) => e.blank).map((e) => e.id)).toEqual([s.items[4].id]);
    // a lower score later does not lower her best; a higher one is a record
    const low = finishChapter(profile, 's2-sentences', go(start(), { type: 'finish' }, { type: 'toResults' }));
    expect(low).toMatchObject({ right: 0, best: 8, record: false });
    expect(finishChapter(profile, 's2-sentences', go(answerAll(start()), { type: 'finish' }))).toMatchObject({ right: 10, best: 10, record: true });
  });
  describe('stickers', () => {
    const at = (h) => new Date(2026, 11, 30, h);
    const finish = (misses, when) => finishChapter(profile, 's2-sentences', go(answerAll(start(), misses), { type: 'finish' }, { type: 'toResults' }), {}, when);
    const reasons = (sum) => sum.stickers.map((x) => x.reason);
    it('two passed chapters on one day give two stickers, also without 10 of 10', () => {
      expect(reasons(finish([4], at(17)))).toEqual(['mock']);
      expect(reasons(finish([4, 5], at(18)))).toEqual(['mock']);
      expect(Object.keys(getRewards(profile).stickers)).toEqual(['1', '2']);
    });
    it('6 of 10 passes, 5 of 10 does not; 10 of 10 also earns the sticker of the day', () => {
      expect(reasons(finish([0, 1, 2, 3, 4], at(9)))).toEqual([]);
      expect(reasons(finish([0, 1, 2, 3], at(10)))).toEqual(['mock']);
      expect(reasons(finish([], at(11)))).toEqual(['mock', 'three-stars']);
    });
    it('chapters passed before this rule are paid once, each girl her own', () => {
      const other = { id: profile.id + '-sister' };
      const old = (pid, t, right) => { for (let i = 0; i < 10; i++) logAttempt(pid, { t: t + i, skill: 's2-words', id: 'q' + i, correct: i < right, chapter: true }); };
      old(profile.id, 1e12, 9);
      old(profile.id, 1e12 + 9e5, 8); // the same planet again, later
      old(profile.id, 2e12, 3); // not passed
      old(other.id, 1e12, 10);
      expect(payPastChapters(profile).map((x) => x.n)).toEqual([1, 2]);
      expect(payPastChapters(profile)).toEqual([]);
      expect(getRewards(profile).unseen).toEqual([1, 2]);
      expect(payPastChapters(other).length).toBe(1);
      expect(reasons(finish([4], at(12)))).toEqual(['mock']); // and a new one is not paid twice
      expect(payPastChapters(profile)).toEqual([]);
      expect(Object.keys(getRewards(profile).stickers)).toEqual(['1', '2', '3']);
    });
  });
  it('remembers the first visit without touching the rest', () => {
    expect(hasDiscovered(profile.id, 's2-words')).toBe(false);
    markDiscovered(profile.id, 's2-words');
    expect(hasDiscovered(profile.id, 's2-words')).toBe(true);
    expect(getProgress(profile.id).skills['s2-words']).toMatchObject({ level: 1, sessions: 0 });
  });
});

describe('wiring', () => {
  it('every generator of the space world can rebuild its item from the id', () => {
    const codes = ['nfc', 'nft', 'nfp', 'nfm', 'nff', 'nfa', 'nfr', 'nfb', 'nfh', 's2d', 'fr', 'fm', 'cp'];
    for (const code of codes) for (const level of [1, 2, 3]) {
      const item = GENERATORS[code](level, 77);
      expect(item.id, code).toBe(`g:${code}:${level}:77`);
      expect(itemFromId(item.id)).toEqual(item);
    }
    const made = Object.entries(STAGE2_MAKERS).flatMap(([skill, makers]) => makers.map((make) => {
      const item = make(2, 5);
      expect(item.skill).toBe(skill);
      return item.id.split(':')[1];
    }));
    expect(made.sort()).toEqual(codes.sort());
  });
  it('every written item has two hints; digit puzzles bring their own', () => {
    const items = [...content.stage2.pairs.map(pairItem), ...sentences, ...content.stage2.problems.map(s2ProblemItem), ...[1, 2, 3].map((l) => STAGE2_MAKERS['s2-problems'][0](l, 9))];
    for (const item of items) expect(hintsOf(MODULES[item.skill], item).filter(Boolean).length, item.id).toBe(2);
  });
  it('sentence units keep a gap and its comma together; a gap-tag points at a gap that really differs', () => {
    expect(parseStem('לקחנו {1}, {2} ירד גשם.')).toEqual([['לקחנו'], [1, ','], [2], ['ירד'], ['גשם.']]);
    for (const s of sentences) {
      expect(parseStem(s.stem).flat().filter((x) => typeof x === 'number').length, s.id).toBe(s.options[0].length);
      expect(failedGap(s, s.answer)).toBe(-1);
    }
  });
});
