// The rules of play of a planet, without any screen: a practice run (Run.jsx) and a chapter run (Chapter.jsx) as pure
// state changes, and what each one stores (attempt log, review queue, stars, own best).
import { getProgress, saveProgress, skillState, logAttempt } from '../lib/storage.js';
import { recordForReview } from '../lib/session.js';
import { awardSticker, chapterPassed, finishPlanetSession, payPastChapters } from '../lib/rewards.js';

// ---- practice run ---------------------------------------------------------------------------------------------------
// phase: 'answer' (first try) → 'hint' (second try) → 'correct' | 'explain' (the solution is shown). A tap that does not
// belong to the phase returns the same state object, so a double tap changes nothing and is stored once.
export const newRun = (items) => ({ items, idx: 0, attempt: 1, phase: 'answer', choice: null, picked: null, hint: 0, marks: {}, results: [], done: false });

const open = (s) => !s.done && (s.phase === 'answer' || s.phase === 'hint');

export function runStep(s, action) {
  const item = s.items[s.idx];
  switch (action.type) {
    case 'select':
      return open(s) && !s.marks[action.i] && s.choice !== action.i ? { ...s, choice: action.i } : s;
    case 'check': {
      if (!open(s) || s.choice == null) return s;
      const { choice, attempt } = s;
      const done = (firstTry, solved) => [...s.results, { id: item.id, firstTry, solved }];
      if (choice === item.answer) return { ...s, phase: 'correct', picked: choice, marks: { ...s.marks, [choice]: 'correct' }, results: done(attempt === 1, true) };
      const marks = { ...s.marks, [choice]: 'wrong' };
      if (attempt === 1) return { ...s, phase: 'hint', attempt: 2, hint: 1, choice: null, picked: choice, marks };
      return { ...s, phase: 'explain', choice: null, picked: choice, marks: { ...marks, [item.answer]: 'correct' }, results: done(false, false) };
    }
    case 'moreHint':
      return s.phase === 'hint' && s.hint === 1 ? { ...s, hint: 2 } : s;
    case 'next':
      if (s.done || open(s)) return s;
      if (s.idx + 1 >= s.items.length) return { ...s, done: true };
      return { ...newRun(s.items), idx: s.idx + 1, results: s.results };
    default:
      return s;
  }
}

function addStars(pid, n) {
  if (!n) return;
  const p = getProgress(pid);
  p.stars += n;
  saveProgress(pid, p);
}

// One answered question of a practice run: the log line, the review queue and the star, as in screens/Practice.jsx.
export function recordAnswer(pid, item, { firstTry, solved }, sessions, ms) {
  logAttempt(pid, { skill: item.skill, id: item.id, correct: firstTry, solved, tries: firstTry ? 1 : 2, ms, review: !!item.review });
  recordForReview(pid, item, firstTry, sessions);
  if (solved) addStars(pid, 1);
}

// ---- chapter run ----------------------------------------------------------------------------------------------------
export const CHAPTER_MINUTES = 12;

// stage: 'start' → 'run' ⇄ 'remind' (once) → 'results'; 'stop' = the clock ended. deadline: null without a clock.
export const newChapter = (items) => ({ items, idx: 0, answers: {}, marked: {}, reminded: false, stage: 'start', startedAt: 0, deadline: null });

export const unanswered = (s) => s.items.map((_, i) => i).filter((i) => s.answers[i] == null);

export function chapterStep(s, action) {
  switch (action.type) {
    case 'start':
      return s.stage === 'start' ? { ...s, stage: 'run', startedAt: action.now, deadline: action.clock ? action.now + CHAPTER_MINUTES * 60000 : null } : s;
    case 'go':
      return s.stage === 'run' && action.i !== s.idx && action.i >= 0 && action.i < s.items.length ? { ...s, idx: action.i } : s;
    case 'answer':
      return s.stage === 'run' && s.answers[s.idx] !== action.i ? { ...s, answers: { ...s.answers, [s.idx]: action.i } } : s;
    case 'mark':
      return s.stage === 'run' ? { ...s, marked: { ...s.marked, [s.idx]: !s.marked[s.idx] } } : s;
    case 'finish':
      if (s.stage !== 'run') return s;
      return unanswered(s).length && !s.reminded ? { ...s, stage: 'remind', reminded: true } : { ...s, stage: 'results' };
    case 'backToQuestions': // from the reminder: to the first question without an answer
      return s.stage === 'remind' ? { ...s, stage: 'run', idx: unanswered(s)[0] } : s;
    case 'tick':
      return (s.stage === 'run' || s.stage === 'remind') && s.deadline != null && action.now >= s.deadline ? { ...s, stage: 'stop' } : s;
    case 'toResults':
      return s.stage === 'stop' || s.stage === 'remind' ? { ...s, stage: 'results' } : s;
    default:
      return s;
  }
}

export const chapterResults = (s) =>
  s.items.map((item, i) => {
    const answer = s.answers[i] ?? null;
    return { id: item.id, answer, answered: answer != null, firstTry: answer === item.answer, solved: answer === item.answer };
  });

// Stores a finished chapter: a log line and the review queue per question, a star per right answer, her own best of this
// planet, the bookkeeping of a finished session, and a sticker when she passed. `ms` = time per question. Returns the numbers of the results page.
export function finishChapter(profile, skill, s, ms = {}, now = new Date()) {
  const pid = profile.id;
  const results = chapterResults(s);
  payPastChapters(profile, now);
  const p = getProgress(pid);
  const st = skillState(p, skill);
  results.forEach((r, i) => {
    logAttempt(pid, { skill, id: r.id, correct: r.solved, solved: r.solved, tries: 1, ms: Math.round(ms[i] || 0), chapter: true, ...(r.answered ? {} : { blank: true }) });
    recordForReview(pid, s.items[i], r.solved, st.sessions);
  });
  const right = results.filter((r) => r.solved).length;
  const prevBest = st.chapterBest ?? null;
  p.stars += right;
  p.skills[skill] = { ...st, chapterBest: Math.max(prevBest ?? 0, right) };
  saveProgress(pid, p);
  const passed = chapterPassed(right, results.length);
  const forPassing = passed ? [awardSticker(profile, 'mock', now)] : [];
  const session = finishPlanetSession(profile, { skill, results }, now);
  return { ...session, stickers: [...forPassing, ...session.stickers], passed, results, right, best: Math.max(prevBest ?? 0, right), record: prevBest != null && right > prevBest };
}

// ---- first visit ------------------------------------------------------------------------------------------------------
export const hasDiscovered = (pid, skill) => !!skillState(getProgress(pid), skill).discovered;
export function markDiscovered(pid, skill) {
  const p = getProgress(pid);
  p.skills[skill] = { ...skillState(p, skill), discovered: true };
  saveProgress(pid, p);
}
