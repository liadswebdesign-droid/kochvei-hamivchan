// Builds practice sessions per island and applies the light spaced-repetition rules.
import { SESSION_SIZE, MAX_REVIEW_PER_SESSION } from '../config.js';
import * as gen from '../gen/index.js';
import { newSeed } from '../gen/rng.js';
import { loadPassage } from './content.js';
import { getReview, saveReview, getLog } from './storage.js';

const { exercise, missing, inequality, pictureRiddle, digitRiddle, itemFromId, solveRiddle } = gen;

const shuffle = (a) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

// ---- content → internal item shapes --------------------------------------------
export const wpItem = (w) => ({ id: w.id, skill: 'wordProblems', kind: 'mc', level: w.level, stem: w.stem, options: w.options, answer: w.answer, explain: w.explain, hintText: w.hint });
export const passageQ = (p, q) => ({ id: q.id, skill: 'reading', kind: 'mc', type: q.type, passageId: p.id, passage: p, stem: q.stem, options: q.options, answer: q.answer, explain: q.explain, lineRef: q.lineRef || [] });
export const prItem = (r) => ({ id: r.id, skill: 'riddles', kind: 'mc', level: r.level, riddle: { rows: r.rows, ask: r.ask }, solution: solveRiddle(r.rows)[0] || null, options: r.options, answer: r.answer, hint: { key: 'hint.riddle' } });
// `seq` = the tiles of a shape-pattern item (bonus/shape-series.json); absent for the word/number bonus banks.
const bonusItem = (b) => ({ id: b.id, skill: 'bonus', kind: 'mc', type: b.type, level: b.level, stem: b.stem, options: b.options, answer: b.answer, explain: b.explain, ...(b.seq ? { seq: b.seq } : {}) });


// ---- Stage B (space world) ---------------------------------------------------------
// Written banks (content/src/stage2/*.json) → item shape. `hintText` / `explain` are plain strings; `mistakes[i]` is the
// mistake tag of wrong option i (ui key s2.mistake.<tag>), null at the answer.
const s2Item = (skill, b, type, extra) => ({ id: b.id, sig: b.id, skill, kind: 'mc', level: b.level, type, stem: b.stem, options: b.options, answer: b.answer, mistakes: b.mistakes, explain: b.explain, ...extra });
// stem [first, second], options 4 × [first, second], relationOptions = the 3 relation ids of the naming step.
export const pairItem = (p) => s2Item('s2-words', p, p.relation, { relation: p.relation, relationOptions: p.relationOptions });
// stem with {1} {2} {3} blanks, options 4 × [one word per blank].
export const sentenceItem = (s) => s2Item('s2-sentences', s, s.type, { hintText: s.hint });
// steps = short questions that lead to the solution, stepValues = the number each one gives.
export const s2ProblemItem = (w) => s2Item('s2-problems', w, w.topic, { hintText: w.hint, steps: w.steps, stepValues: w.stepValues });

const S2_BANK = { 's2-words': ['pairs', pairItem], 's2-sentences': ['sentences', sentenceItem], 's2-problems': ['problems', s2ProblemItem] };
const isS2 = (skill) => /^s2-/.test(skill);
const DIGIT_SHARE = 0.25; // of a problems session: generated digit puzzles; the rest is written problems

function s2Written(skill, content) {
  if (!S2_BANK[skill]) return [];
  const [key, convert] = S2_BANK[skill];
  return ((content.stage2 && content.stage2[key]) || []).map(convert);
}
// gen/index.js may not export STAGE2_MAKERS yet: a skill without makers has no generated items.
const s2Makers = (skill) => (gen.STAGE2_MAKERS && gen.STAGE2_MAKERS[skill]) || [];
export const planetAvailable = (skill, content) => s2Written(skill, content).length > 0 || s2Makers(skill).length > 0;

// How many of `n` questions are generated: all or none when only one source exists.
function s2GeneratedCount(n, written, makers) {
  if (!makers.length) return 0;
  return written.length ? Math.round(n * DIGIT_SHARE) : n;
}

// The levels of a chapter, in order: a climb from 1 to 3, with an easy question in the middle and at the end.
export function chapterLevels(n) {
  const easy = new Set([Math.floor(n / 2), n - 1]);
  const climb = n - easy.size;
  let r = 0;
  return Array.from({ length: n }, (_, i) => (easy.has(i) ? 1 : 1 + Math.round((2 * r++) / Math.max(climb - 1, 1))));
}

// A chapter run (test look): n different questions of one planet. When a level has run out, the nearest level fills in
// (the easier one first); when everything has run out the chapter is shorter. Returns { items }, [] = planet not ready.
export function buildChapter({ skill, content, n = 10 }) {
  const written = shuffle(s2Written(skill, content));
  const makers = shuffle(s2Makers(skill));
  const slots = shuffle(Array.from({ length: n }, (_, i) => i));
  const generated = new Set(slots.slice(0, s2GeneratedCount(n, written, makers)));
  const taken = new Set();
  let turn = 0;
  const make = (level) => {
    const it = generate(1, [...makers.slice(turn % makers.length), ...makers.slice(0, turn % makers.length)], level, taken)[0];
    turn += 1;
    return it;
  };
  const pick = (level) => {
    let best = -1;
    written.forEach((w, i) => {
      const d = (x) => Math.abs(x.level - level) + (x.level > level ? 0.5 : 0);
      if (best < 0 || d(w) < d(written[best])) best = i;
    });
    return best < 0 ? undefined : written.splice(best, 1)[0];
  };
  const items = chapterLevels(n).map((level, i) => (generated.has(i) ? make(level) || pick(level) : pick(level) || make(level)));
  return { items: items.filter(Boolean) };
}

// Fill `n` generated items with distinct signatures.
function generate(n, makers, level, taken) {
  const out = [];
  let guard = 0;
  while (makers.length && out.length < n && guard < 500) {
    const make = makers[guard++ % makers.length]; // by turn, so a maker that ran out of new items cannot block the rest
    const it = make(level, newSeed());
    if (taken.has(it.sig)) continue;
    taken.add(it.sig);
    out.push(it);
  }
  return out;
}

// Items answered correctly on the first try, from the attempt log (used to prefer fresh hand-written items).
function mastered(pid) {
  const s = new Set();
  for (const e of getLog(pid)) if (e.correct && e.tries === 1) s.add(e.id);
  return s;
}

function pickContent(pool, n, level, pid) {
  const done = mastered(pid);
  const score = (x) => (done.has(x.id) ? 2 : 0) + Math.abs((x.level || level) - level) * 0.6 + Math.random() * 0.5;
  return pool.slice().sort((a, b) => score(a) - score(b)).slice(0, n);
}

// One review entry → its full item. Returns null when the item no longer exists (a question removed from the content,
// an id no generator knows): the entry is stale and leaves the queue. Returns undefined when it exists but cannot be
// loaded right now (its passage failed to fetch, e.g. offline): the entry stays for a later session.
async function resolveReview(e, content) {
  const it = itemFromId(e.id);
  if (it) return it;
  if (e.skill === 'wordProblems') {
    const w = content.wordProblems.find((x) => x.id === e.id);
    return w ? wpItem(w) : null;
  }
  if (e.skill === 'riddles') {
    const r = content.pictureRiddles.find((x) => x.id === e.id);
    return r ? prItem(r) : null;
  }
  if (e.skill === 'bonus') {
    const b = content.bonus.find((x) => x.id === e.id);
    return b ? bonusItem(b) : null;
  }
  if (isS2(e.skill)) {
    const bank = s2Written(e.skill, content);
    const b = bank.find((x) => x.id === e.id);
    if (b) return b;
    // Not proof that the question is gone: its generator is not in this build, or its bank did not load. Keep the entry.
    return /^g:/.test(e.id) || !bank.length ? undefined : null;
  }
  if (e.skill === 'reading') {
    if (!e.ref || !content.passages.some((p) => p.id === e.ref)) return null;
    let p;
    try {
      p = await loadPassage(e.ref);
    } catch {
      return undefined;
    }
    const qq = p.questions.find((x) => x.id === e.id);
    return qq ? passageQ(p, qq) : null;
  }
  return null;
}

// Review items due for this skill, resolved to full items: up to MAX_REVIEW_PER_SESSION of the ones that still exist.
// Stale entries met on the way are removed from the stored queue, so they can neither fill the review slots ahead of
// valid items nor keep the map's review count up.
async function dueReview(pid, skill, sessions, content) {
  const due = getReview(pid).filter((e) => e.skill === skill && e.due <= sessions);
  const out = [];
  const stale = new Set();
  for (const e of due) {
    if (out.length >= MAX_REVIEW_PER_SESSION) break;
    const it = await resolveReview(e, content);
    if (it === null) stale.add(e.id);
    else if (it) out.push({ ...it, review: true });
  }
  if (stale.size) saveReview(pid, getReview(pid).filter((e) => !(e.skill === skill && stale.has(e.id))));
  return out;
}

// Without loading anything: could this entry still resolve? (A reading entry counts while its passage is in the index.)
function mayResolve(e, content) {
  if (itemFromId(e.id)) return true;
  const has = (list) => list.some((x) => x.id === e.id);
  if (e.skill === 'wordProblems') return has(content.wordProblems);
  if (e.skill === 'riddles') return has(content.pictureRiddles);
  if (e.skill === 'bonus') return has(content.bonus);
  if (isS2(e.skill)) return has(s2Written(e.skill, content));
  if (e.skill === 'reading') return !!e.ref && content.passages.some((p) => p.id === e.ref);
  return false;
}

export function islandAvailable(skill, content) {
  if (skill === 'mock') return ((content.examPassages && content.examPassages.length) || content.passages.length) > 0 && content.wordProblems.length > 0;
  if (skill === 'bonus') return content.bonus.length > 0;
  if (skill === 'reading') return content.passages.length > 0;
  if (skill === 'wordProblems') return content.wordProblems.length > 0;
  return true;
}

export async function buildSession({ pid, skill, level, sessions, content, readingDone = [] }) {
  if (skill === 'reading') return buildReading({ pid, level, sessions, content, readingDone });
  const review = await dueReview(pid, skill, sessions, content);
  const taken = new Set(review.map((r) => r.sig || r.id));
  const room = Math.max(SESSION_SIZE - review.length, 4);
  let fresh = [];

  if (skill === 'exercises') fresh = generate(room, [exercise], level, taken);
  else if (skill === 'missing') {
    const nIneq = Math.round(room * 0.375); // ~3 of 8, like the official task B mix
    fresh = shuffle([...generate(room - nIneq, [missing], level, taken), ...generate(nIneq, [inequality], level, taken)]);
  } else if (skill === 'riddles') {
    const hand = pickContent(content.pictureRiddles.filter((r) => !taken.has(r.id)), Math.floor(room / 4), level, pid).map(prItem);
    const nDigit = Math.round((room - hand.length) * 0.35);
    fresh = shuffle([...hand, ...generate(room - hand.length - nDigit, [pictureRiddle], level, taken), ...generate(nDigit, [digitRiddle], level, taken)]);
  } else if (skill === 'wordProblems') {
    fresh = pickContent(content.wordProblems.filter((w) => !taken.has(w.id)), room, level, pid).map(wpItem);
  } else if (skill === 'bonus') {
    fresh = pickContent(content.bonus.filter((b) => !taken.has(b.id)), room, level, pid).map(bonusItem);
  } else if (isS2(skill)) {
    const written = s2Written(skill, content).filter((w) => !taken.has(w.id));
    const makers = shuffle(s2Makers(skill));
    const hand = pickContent(written, room - s2GeneratedCount(room, written, makers), level, pid);
    fresh = shuffle([...hand, ...generate(room - hand.length, makers, level, taken)]);
  }
  // Review items are spread through the session rather than bunched at the start.
  const items = fresh.slice();
  review.forEach((r, i) => items.splice(Math.min(items.length, 1 + i * 3), 0, r));
  return { items };
}

// Reading: every session shows ONE story, never a question from another story in the middle of it.
// - A review session: the missed questions of one story read before (all of that story's due entries), with that
//   story on screen. `reviewOnly` tells Practice not to count it toward a level-up.
// - Otherwise a new story with all its questions.
// Review and new stories alternate: right after a review session the next one is always a new story, so a girl who
// keeps missing the same question still gets new stories. Due entries of other stories simply wait in the queue.
async function buildReading({ pid, level, sessions, content, readingDone }) {
  const lastReading = getLog(pid).filter((e) => e.skill === 'reading').pop();
  if (!(lastReading && lastReading.review)) {
    const due = getReview(pid).filter((e) => e.skill === 'reading' && e.due <= sessions);
    const stale = new Set();
    const tried = new Set();
    let pick = null;
    for (const e of due) {
      if (tried.has(e.ref)) continue;
      tried.add(e.ref);
      const items = [];
      for (const x of due.filter((y) => y.ref === e.ref)) {
        const it = await resolveReview(x, content);
        if (it === null) stale.add(x.id);
        else if (it) items.push({ ...it, review: true });
      }
      if (items.length) {
        pick = { items, passageId: e.ref, reviewOnly: true };
        break;
      }
    }
    if (stale.size) saveReview(pid, getReview(pid).filter((e) => !(e.skill === 'reading' && stale.has(e.id))));
    if (pick) return pick;
  }
  // A new story: prefer stories not read yet, near the current level.
  const list = content.passages.slice().sort((a, b) => {
    const ra = readingDone.includes(a.id) ? 1 : 0;
    const rb = readingDone.includes(b.id) ? 1 : 0;
    return ra - rb || Math.abs(a.level - level) - Math.abs(b.level - level) || Math.random() - 0.5;
  });
  // A passage that fails to load (a missing file, or offline before it was cached) is skipped for the next one; when
  // none loads, the session rejects and Practice shows its load error.
  let lastError = null;
  for (const cand of list) {
    try {
      const p = await loadPassage(cand.id);
      return { items: p.questions.map((q) => passageQ(p, q)), passageId: p.id };
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error('no passage');
}

// ---- spaced repetition --------------------------------------------------------------
// A miss queues the item for the NEXT session of that skill (box 0). A first-try success on a review item moves it
// up a box; after two such successes it leaves the queue. Due = the skill's session counter value.
export function recordForReview(pid, item, firstTry, sessions) {
  const q = getReview(pid);
  const i = q.findIndex((e) => e.id === item.id);
  if (!firstTry) {
    const e = { id: item.id, skill: item.skill, ref: item.passageId || null, due: sessions + 1, box: 0 };
    if (i >= 0) q[i] = e;
    else q.push(e);
  } else if (i >= 0) {
    const box = q[i].box + 1;
    if (box >= 2) q.splice(i, 1);
    else q[i] = { ...q[i], box, due: sessions + 3 };
  }
  saveReview(pid, q.slice(-200));
}

// Queued review items of a skill (the map's badge). With `content`, entries whose question is gone are not counted.
export const reviewCount = (pid, skill, content) => getReview(pid).filter((e) => e.skill === skill && (!content || mayResolve(e, content))).length;

export function sessionStars(mistakes) {
  return mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
}
