// node --test tools/check-content/test/
// Runs the validator on small throwaway trees (--src=DIR) and reads its report.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const VALIDATE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../validate.mjs');

function run(files, { quiet = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-validate-'));
  for (const [rel, data] of Object.entries(files)) {
    const p = path.join(dir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(data, null, 1));
  }
  const r = spawnSync(process.execPath, [VALIDATE, ...(quiet ? ['--quiet'] : []), `--src=${dir}`], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  const errors = r.stdout.split('\n').filter((l) => l.trim().startsWith('ERROR')).map((l) => l.trim());
  return { code: r.status, errors, out: r.stdout };
}

const bonus = (stem, options = ['קן', 'כוורת', 'מערה', 'מאורה']) => ({
  'bonus/analogies.json': [{ id: 'an-1', type: 'analogy', level: 1, stem, options, answer: 1, explain: 'דבורה גרה **בכוורת**' }],
});

test('balanced **bold** is accepted in stems, options, explanations and ui strings', () => {
  const r = run({
    ...bonus('איזו מילה **אינה** מתאימה?', ['קן', '**כוורת**', 'מערה', 'מאורה']),
    'ui.json': { 'instr.x': 'כתבו מספר **בלי מקום בתבנית**', 'instr.y': 'גם **גם** וגם **אין**' },
  });
  assert.deepEqual(r.errors, []);
  assert.equal(r.code, 0);
});

test('unbalanced, empty, padded or single * markers are errors', () => {
  const cases = {
    'unbalanced ** bold markers': 'מה **אין בסיפור?',
    'empty **bold** span': 'מה **** בסיפור?',
    'space just inside **': 'מה ** אין ** בסיפור?',
    'stray "*"': 'מה *אין* בסיפור?',
  };
  for (const [msg, stem] of Object.entries(cases)) {
    const r = run(bonus(stem));
    assert.equal(r.code, 1, stem);
    assert.ok(r.errors.some((e) => e.includes(msg)), `${stem}: expected "${msg}" in ${JSON.stringify(r.errors)}`);
  }
});

test('options compare without the markers (bold does not make a duplicate distinct)', () => {
  const r = run(bonus('איזו מילה מתאימה?', ['קן', '**קן**', 'מערה', 'מאורה']));
  assert.ok(r.errors.some((e) => e.includes('options are not distinct')), JSON.stringify(r.errors));
});

test('a quote in a stem matches a passage line that bolds the same words', () => {
  const lines = ['היום **אין** גשם בחוץ ולכן יצאנו כולנו לשחק', 'בחצר הגדולה שיחקנו כדור עם כל החברים'];
  const passage = {
    id: 'inf-01', kind: 'informational', title: 'יום **בלי** גשם', level: 1, paragraphs: [lines],
    questions: [{
      id: 'inf-01-q1', type: 'detail', stem: 'בשורה 1 כתוב "אין גשם". מה עשו הילדים?', lineRef: 1,
      options: ['שיחקו בחוץ', 'ישבו בבית', 'קראו ספר', 'הלכו לישון'], answer: 0, explain: 'בשורה 1 כתוב **שיצאו לשחק**',
    }],
  };
  const r = run({ 'passages/inf-01.json': passage });
  assert.deepEqual(r.errors, []);
});

test('exam passages: exam-inf-NN with pool "exam" passes; pool and id prefix must agree; other pool values fail', () => {
  const mk = (id, over = {}) => ({
    id, kind: id.includes('story') ? 'story' : 'informational', title: 'כותרת', level: 2,
    paragraphs: [['היום אין גשם בחוץ ולכן יצאנו כולנו לשחק']],
    questions: [{ id: `${id}-q1`, type: 'detail', stem: 'מה עשו הילדים?', lineRef: 1, options: ['שיחקו בחוץ', 'ישבו בבית', 'קראו ספר', 'הלכו לישון'], answer: 0, explain: 'בשורה 1 כתוב **שיצאו לשחק**' }],
    ...over,
  });
  const ok = run({ 'passages/exam-inf-01.json': mk('exam-inf-01', { pool: 'exam' }), 'passages/exam-story-01.json': mk('exam-story-01', { pool: 'exam' }) });
  assert.deepEqual(ok.errors.filter((e) => e.includes('pool')), []);
  assert.ok(!ok.out.includes('should be inf-NN'), ok.out);
  assert.ok(run({ 'passages/exam-inf-01.json': mk('exam-inf-01') }).errors.some((e) => e.includes('exam-')));
  assert.ok(run({ 'passages/inf-01.json': mk('inf-01', { pool: 'exam' }) }).errors.some((e) => e.includes('exam-')));
  assert.ok(run({ 'passages/inf-01.json': mk('inf-01', { pool: 'other' }) }).errors.some((e) => e.includes('pool')));
});

// ---- bonus/shape-series.json ------------------------------------------------------------------------------------------
const T = (s, c = 'blue', o = {}) => ({ s, c, r: 0, n: 1, f: 'full', ...o });
const arrow = (r, o = {}) => T('arrow', 'red', { r, ...o });
const shapeItem = (over = {}) => ({
  id: 'sh-1', type: 'shape-series', level: 2, stem: 'איזו צורה ממשיכה את הסדרה?',
  seq: [arrow(0), arrow(90), arrow(180), arrow(270), arrow(0), '?'],
  options: [arrow(270), arrow(90), arrow(0), arrow(90, { f: 'empty' })], answer: 1,
  rule: { r: { step: 90 } }, explain: 'החץ מסתובב בכל פעם רבע סיבוב.', ...over,
});
const shapes = (...items) => ({ 'bonus/shape-series.json': items });

test('a well-formed shape pattern passes', () => {
  const r = run(shapes(shapeItem()));
  assert.deepEqual(r.errors, []);
  assert.equal(r.code, 0);
});

test('shape patterns: the rule recomputes the answer', () => {
  const r = run(shapes(shapeItem({ answer: 0 })));
  assert.ok(r.errors.some((e) => e.includes('the rule gives')), JSON.stringify(r.errors));
  const r2 = run(shapes(shapeItem({ rule: { r: { step: 45 } } })));
  assert.ok(r2.errors.some((e) => e.includes('rule: r: tile')), JSON.stringify(r2.errors));
});

test('shape patterns: tokens use only the known vocabulary', () => {
  const r = run(shapes(shapeItem({ options: [arrow(270), arrow(90), T('pentagon'), arrow(90, { f: 'empty' })] })));
  assert.ok(r.errors.some((e) => e.includes('unknown shape')), JSON.stringify(r.errors));
  const r2 = run(shapes(shapeItem({ seq: [arrow(0), arrow(90), { s: 'arrow', c: 'red', r: 180 }, arrow(270), arrow(0), '?'] })));
  assert.ok(r2.errors.some((e) => e.includes('keys must be exactly')), JSON.stringify(r2.errors));
});

test('shape patterns: 4 options that look different, each changing exactly one thing', () => {
  const same = run(shapes(shapeItem({ options: [arrow(270), arrow(90), arrow(450 - 360), arrow(90, { f: 'empty' })] })));
  assert.ok(same.errors.some((e) => e.includes('look the same')), JSON.stringify(same.errors));
  const two = run(shapes(shapeItem({ options: [arrow(270), arrow(90), arrow(0, { n: 2 }), arrow(90, { f: 'empty' })] })));
  assert.ok(two.errors.some((e) => e.includes('exactly one thing') && e.includes('r, n')), JSON.stringify(two.errors));
  const three = run(shapes(shapeItem({ options: [arrow(270), arrow(90), arrow(0)] })));
  assert.ok(three.errors.some((e) => e.includes('exactly 4 tiles')), JSON.stringify(three.errors));
});

test('shape patterns: colour is never the only difference unless the item is about colour', () => {
  const r = run(shapes(shapeItem({ options: [arrow(270), arrow(90), T('arrow', 'blue', { r: 90 }), arrow(90, { f: 'empty' })] })));
  assert.ok(r.errors.some((e) => e.includes('differ only in colour, and this item is not about colour')), JSON.stringify(r.errors));
  const stars = ['red', 'yellow', 'red', 'yellow'].map((c) => T('star', c));
  const ok = run(shapes(shapeItem({ seq: [...stars, '?'], rule: { c: { cycle: 2 } }, options: [T('star', 'red'), T('star', 'yellow'), T('heart', 'red'), T('star', 'red', { f: 'empty' })], answer: 0 })));
  assert.deepEqual(ok.errors, []);
  const twice = run(shapes(shapeItem({ seq: [...stars, '?'], rule: { c: { cycle: 2 } }, options: [T('star', 'red'), T('star', 'yellow'), T('star', 'blue'), T('star', 'red', { f: 'empty' })], answer: 0 })));
  assert.ok(twice.errors.some((e) => e.includes('pairs of options differ only in colour')), JSON.stringify(twice.errors));
});

test('shape patterns: an option that completes the sequence by another rule is an error', () => {
  // ↑ → ? ← ↑ → : "↑" also works as two series (↑ ↑ ↑ and → ← →)
  const seq = [arrow(0), arrow(90), '?', arrow(270), arrow(0), arrow(90)];
  const base = { stem: 'מה חסר בסדרה?', seq, options: [arrow(180), arrow(0), arrow(270), arrow(180, { f: 'empty' })], answer: 0 };
  const r = run(shapes(shapeItem(base)));
  assert.ok(r.errors.some((e) => e.includes('options[1] also completes the sequence')), JSON.stringify(r.errors));
  const fixed = run(shapes(shapeItem({ ...base, options: [arrow(180), arrow(90), arrow(270), arrow(180, { f: 'empty' })] })));
  assert.deepEqual(fixed.errors, []);
});

test('shape patterns: the stem matches where the gap is', () => {
  const r = run(shapes(shapeItem({ stem: 'מה חסר בסדרה?' })));
  assert.ok(r.errors.some((e) => e.includes('the stem should be')), JSON.stringify(r.errors));
});

// ---- bonus/series.json: answers are recomputed ------------------------------------------------------------------------
const series = (stem, options, answer) => ({ 'bonus/series.json': [{ id: 'sr-1', type: 'series', level: 2, stem, options, answer, explain: 'מוסיפים בכל פעם יותר.' }] });

test('number series: the answer is recomputed and must be the only option that fits', () => {
  assert.deepEqual(run(series('איזה מספר ממשיך את הסדרה? 5, 9, 14, 20, ?', ['26', '24', '27', '28'], 2)).errors, []);
  assert.deepEqual(run(series('איזה מספר חסר בסדרה? 10, 15, 13, 18, ?, 21', ['16', '20', '23', '14'], 0)).errors, []);
  const wrong = run(series('איזה מספר ממשיך את הסדרה? 5, 9, 14, 20, ?', ['26', '24', '27', '28'], 0));
  assert.ok(wrong.errors.some((e) => e.includes('answer 26 does not fit; the rule gives 27')), JSON.stringify(wrong.errors));
  const two = run(series('איזה מספר ממשיך את הסדרה? 1, 2, 4, 8, ?', ['16', '12', '10', '14'], 0));
  assert.deepEqual(two.errors, []);
  const amb = run(series('איזה מספר ממשיך את הסדרה? 2, 4, 6, 8, ?', ['10', '12', '9', '10'], 0));
  assert.ok(amb.errors.some((e) => e.includes('options are not distinct')), JSON.stringify(amb.errors));
});

test('number series: the stem must end in the numbers, with one "?"', () => {
  const r = run(series('איזה מספר ממשיך את הסדרה?', ['1', '2', '3', '4'], 0));
  assert.ok(r.errors.some((e) => e.includes('series stem must be')), JSON.stringify(r.errors));
  const r2 = run(series('איזה מספר ממשיך את הסדרה? 2, ?, 6, ?', ['1', '2', '3', '4'], 0));
  assert.ok(r2.errors.some((e) => e.includes('exactly one "?"')), JSON.stringify(r2.errors));
});

// ---- stage2/*.json (Stage B banks) --------------------------------------------------------------------------------------
// A complete, valid bank is generated; each failing fixture then changes one item.
const LET = 'אבגדהוזחטיכלמנסעפצקרשת';
const W = (n) => `${LET[Math.floor(n / 484) % 22]}${LET[Math.floor(n / 22) % 22]}${LET[n % 22]}`; // a different "word" per n
const mk = (counts, make) => counts.flatMap((c, l) => Array(c).fill(l + 1)).map((level, i) => make(level, String(i + 1).padStart(3, '0'), i));
const tagsFor = (answer, tag) => [0, 1, 2, 3].map((k) => (k === answer ? null : tag));
const BANKS = {
  'pairs.json': () => mk([15, 25, 20], (level, n, i) => ({
    id: `s2p-${n}`, level, relation: 'sound', stem: [W(i * 10), W(i * 10 + 1)],
    options: [0, 1, 2, 3].map((k) => [W(i * 10 + 2 + 2 * k), W(i * 10 + 3 + 2 * k)]), answer: i % 4,
    relationOptions: ['sound', 'home', 'part'], mistakes: tagsFor(i % 4, 'topic'), explain: 'הסבר קצר.',
  })),
  'sentences.json': () => mk([12, 20, 18], (level, n, i) => ({
    id: `s2s-${n}`, level, type: 'cause', stem: 'זה היה {1} כי ירד {2}.', options: [0, 1, 2, 3].map((k) => [W(i * 8 + 2 * k), W(i * 8 + 1 + 2 * k)]),
    answer: i % 4, mistakes: tagsFor(i % 4, 'first'), hint: 'רמז קצר.', explain: 'הסבר קצר.',
  })),
  'problems.json': () => mk([15, 25, 20], (level, n, i) => ({
    id: `s2w-${n}`, level, topic: 'share-then-take', stem: 'שאלה עם 24 כדורים.', steps: ['כמה בקבוצה?', 'כמה ביחד?'], stepValues: [6, 18],
    options: [0, 1, 2, 3].map((k) => String(18 + 3 * ((k - (i % 4) + 4) % 4))), answer: i % 4, check: '24/4*3', checkValue: 18,
    mistakes: tagsFor(i % 4, 'early'), hint: 'רמז קצר.', explain: 'הסבר קצר.',
  })),
};
const stage2 = (name, change = () => {}) => { const b = BANKS[name](); change(b[0], b); return { [`stage2/${name}`]: b }; };

for (const name of Object.keys(BANKS)) {
  test(`stage2/${name}: a complete bank passes; a missing file is only a warning`, () => {
    const r = run(stage2(name));
    assert.deepEqual(r.errors, []);
    assert.equal(r.code, 0);
  });
}

const PAIR_FAILS = {
  'must match ^s2p-': (p) => { p.id = 'pair-1'; },
  'duplicate id': (p, b) => { p.id = b[1].id; },
  'level must be 1, 2 or 3': (p) => { p.level = 4; },
  'level 1 has 14 item(s), the contract says 15': (p, b) => { b.shift(); },
  'unknown field(s) rel': (p) => { p.rel = 'sound'; },
  'options must be an array of exactly 4': (p) => { p.options.pop(); },
  'must be an array of exactly 2 word(s)': (p) => { p.options[1] = ['אחת']; },
  'options are not distinct': (p) => { p.options[1] = p.options[2]; },
  'is the stem pair itself': (p) => { p.options[1] = p.stem; },
  'answer must be an integer 0–3': (p) => { p.answer = 4; },
  'null exactly at the answer': (p) => { p.mistakes = ['topic', null, 'topic', 'topic']; },
  'mistakes must be an array of exactly 4': (p) => { p.mistakes = [null, 'topic']; },
  'unknown tag "typo"': (p) => { p.mistakes[1] = 'typo'; },
  'unknown relation "friend"': (p) => { p.relation = 'friend'; },
  'relationOptions must be 3 distinct': (p) => { p.relationOptions = ['sound', 'sound', 'part']; },
  'relationOptions: unknown relation "place"': (p) => { p.relationOptions = ['sound', 'place', 'part']; },
  'relationOptions must contain the relation "sound"': (p) => { p.relationOptions = ['home', 'part', 'unit']; },
  'stem must be a pair': (p) => { p.stem = 'כלב ונביחה'; },
  'nikud mark': (p) => { p.options[1][0] = 'כֶּלֶב'; },
  'prefix before a digit must use the maqaf': (p) => { p.explain = 'יש כאן יותר מ5 מילים.'; },
};
const SENTENCE_FAILS = {
  'must match ^s2s-': (p) => { p.id = 's2p-001'; },
  'unknown type "other"': (p) => { p.type = 'other'; },
  'in reading order (got ["2","1"])': (p) => { p.stem = 'זה היה {2} כי ירד {1}.'; },
  'in reading order (got [])': (p) => { p.stem = 'אין כאן מקום ריק.'; },
  'in reading order (got ["1","1"])': (p) => { p.stem = 'זה היה {1} כי ירד {1}.'; },
  'a blank must be a whole word': (p) => { p.stem = 'זה היה {1} כי ירד ה{2}.'; },
  'must be an array of exactly 2 word(s)': (p) => { p.options[3] = ['אחת', 'שתיים', 'שלוש']; },
  '.hint: must be a string': (p) => { delete p.hint; },
};
const PROBLEM_FAILS = {
  'must match ^s2w-': (p) => { p.id = 'wp-001'; },
  'eval(check) = 24 but checkValue = 18': (p) => { p.check = '24/4*4'; },
  'failed: check may only contain': (p) => { p.check = 'process.exit()'; },
  'the last stepValues entry is 6 but checkValue = 18': (p) => { p.stepValues = [18, 6]; },
  'one whole number per step': (p) => { p.stepValues = [18]; },
  'steps must be an array of 1–3': (p) => { p.steps = []; p.stepValues = []; },
  'is the answer but checkValue = 18': (p) => { p.options[0] = '20'; },
  'also carries the right answer': (p) => { p.options[1] = '18 כדורים'; },
  'must hold exactly one number': (p) => { p.options[1] = 'הרבה'; },
  'missing topic': (p) => { p.topic = ''; },
};
for (const [name, cases] of Object.entries({ 'pairs.json': PAIR_FAILS, 'sentences.json': SENTENCE_FAILS, 'problems.json': PROBLEM_FAILS })) {
  for (const [msg, change] of Object.entries(cases)) {
    test(`stage2/${name} fails: ${msg}`, () => {
      const r = run(stage2(name, change));
      assert.equal(r.code, 1);
      assert.ok(r.errors.some((e) => e.includes(msg)), `expected "${msg}" in ${JSON.stringify(r.errors)}`);
    });
  }
}

test('stage2: a new mistake tag is accepted once ui.json names it', () => {
  const files = stage2('pairs.json', (p) => { p.mistakes[1] = 'newtag'; });
  assert.ok(run(files).errors.some((e) => e.includes('unknown tag "newtag"')));
  assert.deepEqual(run({ ...files, 'ui.json': { 's2.mistake.newtag': 'טעות חדשה' } }).errors, []);
});

test('stage2 warnings: missing files, uneven positions, telling repeats, the longest option', () => {
  const missing = run(stage2('pairs.json'), { quiet: false });
  assert.ok(missing.out.includes('stage2/sentences.json : file is missing') && missing.code === 0, missing.out);
  const w = run(stage2('pairs.json', (p, b) => {
    b.forEach((x) => { const right = x.options[x.answer]; x.options.splice(x.answer, 1); x.options.unshift([`${right[0]} ארוכה`, right[1]]); x.answer = 0; x.mistakes = tagsFor(0, 'topic'); });
    p.options[0] = [p.stem[0], 'אחרת'];
  }), { quiet: false });
  assert.deepEqual(w.errors, []);
  for (const msg of ['uneven answer positions [60, 0, 0, 0]', 'from the stem appears only in options[0] (the answer)', 'the right option is the longest in']) assert.ok(w.out.includes(msg), `${msg}\n${w.out}`);
  const clean = run(stage2('pairs.json'), { quiet: false });
  assert.ok(!clean.out.includes('uneven') && !clean.out.includes('is the longest'), clean.out);
});
