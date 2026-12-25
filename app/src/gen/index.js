import { exercise, missing, inequality } from './arithmetic.js';
import { pictureRiddle, digitRiddle } from './riddles.js';
import { FIGURE_GENERATORS, digitPuzzle } from './figures.js';
import { SHAPE_GENERATORS } from './shapes2.js';

// Code → generator. The code is part of every stored item id (review queue, attempt log): never rename or reuse one.
export const GENERATORS = { ex: exercise, mn: missing, iq: inequality, pr: pictureRiddle, dr: digitRiddle, ...FIGURE_GENERATORS, s2d: digitPuzzle, ...SHAPE_GENERATORS };

// The generators each planet of the space world draws from (lib/session.js).
export const STAGE2_MAKERS = { 's2-numbers': Object.values(FIGURE_GENERATORS), 's2-shapes': Object.values(SHAPE_GENERATORS), 's2-problems': [digitPuzzle] };

// Regenerate an item from its id (used by the review queue). Returns null for non-generated ids.
export function itemFromId(id) {
  const m = /^g:(\w+):(\d):(\d+)$/.exec(id);
  if (!m || !GENERATORS[m[1]]) return null;
  return GENERATORS[m[1]](Number(m[2]), Number(m[3]));
}

export { exercise, missing, inequality, pictureRiddle, digitRiddle };
export { checkInequality } from './arithmetic.js';
export { solveRiddle, solveDigit, ICONS, SHAPES } from './riddles.js';
