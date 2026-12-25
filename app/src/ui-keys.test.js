// Every ui.json key the app uses must exist in dev-fixtures/ui.json (the master list that the strict content build
// checks content/build/ui.json against), and every master key must actually be used.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { companions, games } from './config.js';
import { SHAPES } from './gen/riddles.js';
import { REASONS } from './lib/rewards.js';
import { SHAPE_UI_KEYS } from './lib/shapes.js';
import { FIGURE_GENERATORS, digitPuzzle } from './gen/figures.js';
import { SHAPE2_UI_KEYS } from './gen/shapes2.js';

const ui = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../dev-fixtures/ui.json'), 'utf8'));
const master = Object.keys(ui).filter((k) => !k.startsWith('_'));

function sources(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return sources(p);
    return /\.(jsx?|mjs)$/.test(d.name) && !d.name.endsWith('.test.js') ? [fs.readFileSync(p, 'utf8')] : [];
  });
}
const code = sources(__dirname).join('\n');
const PREFIX = '(?:app|common|profile|companion|map|island|instr|mc|numpad|practice|feedback|hint|results|sim|parent|album|sticker|games|game|shape|s2)';
const literal = [...code.matchAll(new RegExp(`'(${PREFIX}\\.[\\w.-]+)'`, 'g'))].map((m) => m[1]).filter((k) => !k.endsWith('.'));
const dynamic = [
  ...companions.map((c) => 'companion.' + c.id),
  ...[1, 2, 3, 4].map((n) => 'mc.label.' + n),
  ...[1, 2, 3, 4].map((n) => 'feedback.correct.' + n),
  ...SHAPES.map((s) => 'instr.digit.ask.' + s),
  ...['analogy', 'sentence', 'series', 'shape-series', 'odd-one-out'].map((b) => 'instr.bonus.' + b),
  ...SHAPE_UI_KEYS,
  ...games.flatMap((g) => ['games.' + g.id + '.title', 'games.' + g.id + '.how']),
  ...REASONS.map((r) => 'sticker.reason.' + r),
];
// ---- the space world: keys put together at run time ------------------------------------------------------------------
const RELATIONS = ['sound', 'young', 'home', 'workplace', 'product', 'tool-action', 'material', 'category', 'part', 'unit', 'degree', 'opposite', 'container', 'movement', 'sequence', 'cause', 'symbol', 'covering', 'group', 'lack'];
const WRITTEN_MISTAKES = ['reversed', 'topic', 'weak', 'other-relation', 'first', 'second', 'third', 'link', 'tense', 'meaning', 'early', 'operation', 'skipped', 'near', 'constraint', 'extra'];
const EXAMPLES = {
  words: [['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], ['a', 'b', 'c', 'd'], ['a', 'b', 'c', 'd', 'e', 'f']],
  sentences: [['stem', 'a', 'b'], ['stem', 'try', 'a', 'b'], ['stem', 'a', 'b']],
  problems: [['story', 'step'], ['story'], []],
  numbers: [[], [], []],
  shapes: [[], [], []],
};
// every key the number figures and digit puzzles name, over many seeds
const generated = new Set();
for (const make of [...Object.values(FIGURE_GENERATORS), digitPuzzle]) for (const level of [1, 2, 3]) for (let seed = 1; seed <= 400; seed++) {
  const it = make(level, seed);
  for (const x of [it.rule, it.explain, ...it.hints, ...(it.conditions || [])]) generated.add(x.key);
  for (const m of it.mistakes) if (m) generated.add('s2.mistake.' + m);
}
dynamic.push(
  ...generated,
  ...Object.keys(FIGURE_GENERATORS).map((k) => 's2.nf.label.' + k),
  ...SHAPE2_UI_KEYS,
  's2.shape.sides', 's2.shape.points', // ShapeFigure.jsx
  's2.nf.ask', // for planets/numbers.jsx, the next module
  ...RELATIONS.map((r) => 's2.rel.' + r),
  ...WRITTEN_MISTAKES.map((m) => 's2.mistake.' + m),
  ...['words', 'sentences', 'problems'].map((p) => 's2.hint.' + p),
  ...Object.entries(EXAMPLES).flatMap(([p, list]) => list.flatMap((own, i) => ['say', 'check', 'ask', 'no', 'yes', ...own].map((k) => `s2.${p}.ex${i + 1}.${k}`))),
  ...['discover', 'practice', 'chapter'].map((k) => 's2.stop.' + k),
);
const used = new Set([...literal, ...dynamic]);

describe('ui keys', () => {
  it('every key used in code exists in the master ui.json', () => {
    expect([...used].filter((k) => !(k in ui))).toEqual([]);
  });
  it('every master key is used somewhere', () => {
    expect(master.filter((k) => !used.has(k))).toEqual([]);
  });
});
