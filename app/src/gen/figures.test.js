import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { FIGURE_GENERATORS, digitPuzzle, solveFigure } from './figures.js';

const N = 2000;
const SEEDS = Array.from({ length: N }, (_, i) => i * 7919 + 13);
const LEVELS = [1, 2, 3];
const CELLS = { nfc: 3, nft: 3, nfp: 6, nfm: 3, nff: 3, nfa: null, nfr: 9, nfb: 5, nfh: 4 };
const TAGS = ['neighbour', 'one-example', 'operation', 'near'];

// ---- the answer worked out again, from the rule key and the drawing only (no code shared with the generator) --------
const STEP = { plus: (x, n) => x + n, minus: (x, n) => x - n, times: (x, n) => x * n };
const TRIO = {
  add: ([a, b, c]) => a + b === c, sub: ([a, b, c]) => a - b === c, mul: ([a, b, c]) => a * b === c, div: ([a, b, c]) => a === b * c,
  plus: ([a, b, c], n) => a + b + n === c, minus: ([a, b, c], n) => a + b - n === c,
  subplus: ([a, b, c], n) => a - b + n === c, subminus: ([a, b, c], n) => a - b - n === c,
  addtimes: ([a, b, c], n) => (a + b) * n === c, subtimes: ([a, b, c], n) => (a - b) * n === c,
  diff: ([a, b, c]) => Math.max(a, b) - Math.min(a, b) === c,
};
// true / false for every single statement the rule makes about the figure
function statements(figure, rule) {
  const [layout, name] = rule.key.replace('s2.nf.rule.', '').split('.');
  const { m, n } = rule.vars;
  const all = figure.instances.map((x) => x.cells);
  const two = name.split('-');
  if (layout === 'nfc' || layout === 'nft' || (layout === 'nfm' && figure.variant === 'box')) return all.map((c) => TRIO[name](c, n));
  if (layout === 'nfm') return all.flatMap((c) => [STEP[two[0]](c[0], m) === c[1], STEP[two[1]](c[1], n) === c[2]]);
  if (layout === 'nff') return all.flatMap((c) => [STEP[two[0]](c[0], m) === c[1], STEP[two[1]](c[0], n) === c[2]]);
  if (layout === 'nfp') return all.flatMap((c) => [[c[3], c[4], c[1]], [c[4], c[5], c[2]], [c[1], c[2], c[0]]].map((x) => TRIO[name](x, n)));
  if (layout === 'nfr') {
    const [mid, ...ring] = all[0];
    return [0, 2, 4, 6].map((i) => {
      const [inner, outer] = [ring[i], ring[i + 1]];
      return { 'centre-add': inner + mid === outer, 'centre-mul': inner * mid === outer, add: inner + outer === mid, mul: inner * outer === mid }[name];
    });
  }
  if (layout === 'nfb') return all.flatMap(([a, b, c, d, body]) => [TRIO[name === 'add-sub' ? 'add' : name]([a, b, body]), TRIO[name === 'add-sub' ? 'sub' : name]([c, d, body])]);
  if (layout === 'nfh') {
    return all.flatMap(([a, b, door, roof]) => ({
      add3: [a + b + door === roof], addsub: [a + b - door === roof], 'sum-diff': [a + b === roof, a - b === door], 'product-sum': [a * b === roof, a + b === door],
    })[name]);
  }
  return figure.arrows.map((k, i) => {
    const [x, y] = [all[0][i], all[0][i + 1]];
    return {
      'step-plus': x + n === y, 'step-minus': x - n === y, double: 2 * x === y, 'up-down': figure.dirs?.[i] === 1 ? x + m === y : x - n === y,
      count: x + k * n === y, countminus: x - k * n === y,
    }[name];
  });
}
const filled = (figure, x) => ({ ...figure, instances: figure.instances.map((inst) => ({ cells: inst.cells.map((v) => (v === null ? x : v)) })) });

// One expect() per item and condition is slow over 60,000 items: collect what is wrong, expect the list to be empty.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function optionFaults(item, tags) {
  const { options, answer, mistakes } = item;
  return [
    [options.length === 4 && new Set(options).size === 4, '4 distinct options'],
    [options.every((v) => Number.isInteger(v) && v >= 0), 'whole, non-negative options'],
    [mistakes.length === 4 && mistakes.every((tag, i) => (i === answer ? tag === null : tags.includes(tag))), 'a named mistake for each wrong option'],
  ];
}
const faults = (item, checks) => checks.filter(([ok]) => !ok).map(([, what]) => `${item.id}: ${what}`);
const vars = (entry) => Object.values(entry.vars).every((v) => Number.isInteger(v) && v >= 0);

function checkSpread(items, wantSigs) {
  const share = [0, 1, 2, 3].map((p) => items.filter((x) => x.answer === p).length / items.length);
  for (const s of share) { expect(s).toBeGreaterThanOrEqual(0.2); expect(s).toBeLessThanOrEqual(0.3); }
  expect(new Set(items.map((x) => x.sig)).size).toBeGreaterThanOrEqual(wantSigs);
}

const usedKeys = new Set();
const note = (item) => [item.rule, item.explain, ...item.hints, ...(item.conditions || [])].forEach((e) => usedKeys.add(e.key));

describe.each(Object.keys(CELLS))('number figure %s', (layout) => {
  it.each(LEVELS)(`level %i: ${N} seeds`, (level) => {
    const make = FIGURE_GENERATORS[layout];
    const items = SEEDS.map((s) => make(level, s));
    const bad = [];
    for (const [i, item] of items.entries()) {
      const { figure } = item;
      const { gap } = figure;
      const cells = figure.instances.flatMap((x) => x.cells);
      const known = cells.filter((v) => v !== null);
      const right = item.options[item.answer];
      const wrong = item.options.filter((v) => v !== right);
      const fits = solveFigure({ figure });
      const own = fits.find((s) => s.value === right);
      const texts = [item.rule, item.explain, ...item.hints];
      bad.push(...faults(item, [
        [item.id === `g:${layout}:${level}:${SEEDS[i]}` && item.skill === 's2-numbers' && item.kind === 'mc' && item.level === level && item.type === layout && figure.layout === layout, 'item fields'],
        [same(JSON.parse(JSON.stringify(item)), item) && !Object.values(figure).includes(undefined), 'plain JSON'],
        [figure.instances.every((x) => x.cells.length === (CELLS[layout] ?? figure.arrows.length + 1)), 'cell count'],
        [known.length === cells.length - 1 && figure.instances[gap.instance].cells[gap.cell] === null, 'exactly one gap'],
        [known.every((v) => Number.isInteger(v) && v >= 1) && Math.max(...known, right) <= [0, 24, 80, 150][level], 'number range'],
        ...optionFaults(item, TAGS),
        [item.hints.length === 2 && texts.every(vars) && item.explain.vars.ans === right, 'hints and explanation'],
        // the rule holds everywhere with the answer, with no other option, and is seen working twice without the gap
        [!statements(filled(figure, right), item.rule).includes(false), 'answer'],
        [wrong.every((v) => statements(filled(figure, v), item.rule).includes(false)), 'wrong options are wrong'],
        [statements(filled(figure, NaN), item.rule).filter(Boolean).length >= 2, 'two complete examples of the rule'],
        // no rival: nothing as simple as the intended rule gives another number, and no rule at all gives another option
        [own && !fits.some((s) => s.value !== right && s.complexity <= own.complexity), 'no equally simple rival rule'],
        [!fits.some((s) => wrong.includes(s.value)), 'no rule leads to a wrong option'],
        [level > 1 || layout === 'nfa' || !/-in|-first|-second/.test(item.explain.key), 'level 1 asks for the result'],
      ]));
      note(item);
    }
    expect(bad.slice(0, 5)).toEqual([]);
    SEEDS.slice(0, 200).forEach((s, i) => expect(make(level, s)).toEqual(items[i]));
    checkSpread(items, 300);
  }, 60000);
});

describe('figure solver', () => {
  const trio = (...rows) => solveFigure({ figure: { layout: 'nfc', instances: rows.map((cells) => ({ cells })), gap: { instance: rows.length - 1, cell: rows.at(-1).indexOf(null) } } });
  it('finds the plain sum, and a missing factor', () => {
    expect(trio([3, 5, 8], [7, 2, 9], [4, 9, null])[0]).toEqual({ value: 13, complexity: 1 });
    expect(trio([3, 5, 15], [7, 2, 14], [4, null, 36])[0]).toEqual({ value: 9, complexity: 1 });
  });
  it('sees a second reading: 2, 2, 4 and 0, 0, 0 fit both + and ×', () => {
    const values = trio([2, 2, 4], [0, 0, 0], [3, 5, null]).filter((s) => s.complexity === 1).map((s) => s.value);
    expect(values).toEqual(expect.arrayContaining([8, 15]));
  });
  it('needs two complete examples, and does not read the stored rule', () => {
    expect(trio([3, 5, 8], [4, 9, null]).filter((s) => s.complexity < 3)).toEqual([]);
    const item = FIGURE_GENERATORS.nfh(3, 5);
    expect(solveFigure({ figure: item.figure })).toEqual(solveFigure(item));
  });
  it('one-example mistakes are common: at least 85% of the items in every layout and level offer one', () => {
    for (const make of Object.values(FIGURE_GENERATORS)) for (const L of LEVELS) {
      const n = SEEDS.slice(0, 400).filter((s) => make(L, s).mistakes.includes('one-example')).length;
      expect(n / 400).toBeGreaterThanOrEqual(0.85);
    }
  }, 60000);
});

describe('digit puzzle s2d', () => {
  const TEST = {
    sum: (d, n) => d[0] + d[1] === n, diff: (d, n) => Math.max(...d) - Math.min(...d) === n, tensBigger: (d) => d[0] > d[1], unitsBigger: (d) => d[0] < d[1],
    odd: (d) => '13579'.includes(d[1]), even: (d) => '02468'.includes(d[1]), gt: (d, n) => 10 * d[0] + d[1] > n, lt: (d, n) => 10 * d[0] + d[1] < n,
  };
  const failed = (conditions, x) => conditions.filter((c) => !TEST[c.key.replace('s2.dp.', '')]([...String(x)].map(Number), c.vars.n)).length;
  it.each(LEVELS)(`level %i: ${N} seeds`, (level) => {
    const items = SEEDS.map((s) => digitPuzzle(level, s));
    const bad = [];
    for (const [i, item] of items.entries()) {
      const { conditions, options, answer } = item;
      const fit = Array.from({ length: 90 }, (_, k) => k + 10).filter((x) => failed(conditions, x) === 0);
      bad.push(...faults(item, [
        [item.id === `g:s2d:${level}:${SEEDS[i]}` && item.skill === 's2-problems' && item.kind === 'mc' && item.level === level && item.type === 'digits', 'item fields'],
        ...optionFaults(item, ['constraint']),
        [conditions.length === 2 || conditions.length === 3, '2 or 3 conditions'],
        [same(fit, [options[answer]]), 'one solution among 10..99'],
        [options.every((x, k) => failed(conditions, x) === (k === answer ? 0 : 1)), 'each wrong option breaks exactly one condition'],
        [conditions.every((_, k) => Array.from({ length: 90 }, (_, j) => j + 10).filter((x) => failed(conditions.filter((_, q) => q !== k), x) === 0).length > 1), 'no idle condition'],
        [[item.rule, item.explain, ...item.hints, ...conditions].every(vars), 'number vars'],
      ]));
      note(item);
    }
    expect(bad.slice(0, 5)).toEqual([]);
    SEEDS.slice(0, 200).forEach((s, i) => expect(digitPuzzle(level, s)).toEqual(items[i]));
    checkSpread(items, 150);
  }, 60000);
});

describe('ui texts for stage B numbers', () => {
  // The app's master list once these keys are merged into it; before that, the fragment in docs-local (not in the repo).
  const ui = ['../../dev-fixtures/ui.json', '../../../docs-local/stage-b/ui-b2.json']
    .map((f) => path.resolve(__dirname, f)).filter((f) => fs.existsSync(f)).map((f) => JSON.parse(fs.readFileSync(f, 'utf8'))).find((x) => x['s2.nf.ask']);
  // every "7 ועוד 5 הם 12" of a sentence, also when it goes on from the last result ("…, פחות 2 הם 10")
  function wrongSums(text) {
    const bad = [];
    let last;
    for (const m of text.matchAll(/(?:(\d+)|,) (ועוד|פחות|כפול|לחלק ל־) ?(\d+)(?: ועוד (\d+))? הם (\d+)/g)) {
      const [x, y, z, r] = [m[1] ?? last, m[3], m[4] ?? 0, m[5]].map(Number);
      const v = { ועוד: x + y + z, פחות: x - y, כפול: x * y, 'לחלק ל־': x / y }[m[2]];
      if (v !== r) bad.push(m[0]);
      last = r;
    }
    return bad;
  }
  it.skipIf(!ui)('every key an item can name has a text, its variables are there and its sums are right', () => {
    const fixed = ['s2.nf.ask', 's2.dp.ask', ...Object.keys(CELLS).map((l) => 's2.nf.label.' + l), ...[...TAGS, 'constraint'].map((m) => 's2.mistake.' + m)];
    expect([...usedKeys, ...fixed].filter((k) => !ui[k])).toEqual([]);
    expect(Object.keys(ui).filter((k) => /^s2\.(nf|dp)\./.test(k) && !usedKeys.has(k) && !fixed.includes(k))).toEqual([]);
    for (const L of LEVELS) for (const make of [...Object.values(FIGURE_GENERATORS), digitPuzzle]) for (const s of SEEDS.slice(0, 300)) {
      const item = make(L, s);
      for (const e of [item.rule, item.explain, ...item.hints, ...(item.conditions || [])]) {
        const need = [...ui[e.key].matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
        expect(need.filter((v) => e.vars[v] === undefined)).toEqual([]);
      }
      const text = ui[item.explain.key].replace(/\{(\w+)\}/g, (_, v) => item.explain.vars[v]);
      expect(wrongSums(text)).toEqual([]);
      if (item.figure) expect(text.match(/ הם /g).length).toBeGreaterThanOrEqual(2);
    }
  }, 60000);
});
