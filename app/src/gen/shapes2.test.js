// Stage B shapes: a row (fr), a 3x3 table (fm) and a carpet (cp). The solvers below know nothing about the generator's
// families: they read only the visible cells (or the visible carpet picture), try every simple rule on every feature
// and must end up with the generator's answer and nothing else.
import { describe, it, expect } from 'vitest';
import { FILLS2, MISTAKES2, SHAPE_GENERATORS, SHAPE2_UI_KEYS, U, carpetPrims, inkOf, pictureDiff, pieceInk, raster } from './shapes2.js';

const N = 2000;
const LEVELS = [1, 2, 3];
const CASES = Object.keys(SHAPE_GENERATORS).flatMap((code) => LEVELS.map((level) => [code, level]));
const TYPE = { fr: 'row', fm: 'matrix', cp: 'carpet' };
const cache = new Map();
const itemsOf = (code, level) => {
  const key = code + level;
  if (!cache.has(key)) cache.set(key, Array.from({ length: N }, (_, i) => SHAPE_GENERATORS[code](level, i * 7919 + 13)));
  return cache.get(key);
};
const mod = (a, n) => ((a % n) + n) % n;
const S = JSON.stringify;

// ---- one feature at a time ----------------------------------------------------------------------------------------------
const CIRCULAR = { r: 360, or: 360, ir: 360, cr: 360, p: 8 };
// b − a for numbers and turns, undefined for everything else
function step(key, a, b) {
  if (CIRCULAR[key]) return mod(b - a, CIRCULAR[key]);
  return key === 'n' ? b - a : undefined;
}
const plus = (key, a, d) => (CIRCULAR[key] ? mod(a + d, CIRCULAR[key]) : a + d);
// Growing sets of places: each next set has one more place, always the next one round (d = +1 or −1).
function growth(a, b) {
  const added = b.filter((q) => !a.includes(q));
  if (b.length !== a.length + 1 || added.length !== 1) return undefined;
  for (const d of [1, -1]) if (a.includes(mod(added[0] - d, 8)) && !a.includes(mod(added[0] + d, 8))) return d;
  return undefined;
}
const grown = (a, d) => {
  const end = a.find((q) => !a.includes(mod(q + d, 8)));
  return end === undefined ? undefined : [...a, mod(end + d, 8)].sort((x, y) => x - y);
};

// Every value some simple rule puts after `v` (the visible values of one feature along a row).
function nextInRow(key, v) {
  const out = new Map();
  const L = v.length;
  const same = (a, b) => S(a) === S(b);
  for (const P of [1, 2, 3, 4]) if (L > P && v.every((x, i) => i < P || same(x, v[i - P]))) out.set(S(v[L - P]), v[L - P]);
  const d = step(key, v[0], v[1]);
  if (d !== undefined && v.every((x, i) => i === 0 || step(key, v[i - 1], x) === d)) out.set(S(plus(key, v[L - 1], d)), plus(key, v[L - 1], d));
  if (key === 'on') {
    const g = growth(v[1], v[2]);
    if (g && v.every((x, i) => i === 0 || (i === 1 ? growth(v[0], v[1]) !== undefined || v[0].length === 1 : growth(v[i - 1], x) === g))) out.set(S(grown(v[L - 1], g)), grown(v[L - 1], g));
  }
  return [...out.keys()];
}
// The same for the gap of a table. `v[i][j]`, undefined at the gap.
function inTable(key, v, gi, gj) {
  const out = new Set();
  const flip = v[0].map((_, j) => v.map((row) => row[j]));
  for (const [m, i, j] of [[v, gi, gj], [flip, gj, gi]]) { // along the rows, then down the columns
    const full = m.filter((_, k) => k !== i);
    const line = m[i];
    const known = [0, 1, 2].filter((k) => k !== j);
    if (full.every((row) => row.every((x) => S(x) === S(row[0]))) && S(line[known[0]]) === S(line[known[1]])) out.add(S(line[known[0]]));
    const d = step(key, full[0][0], full[0][1]);
    if (d !== undefined && full.every((row) => step(key, row[0], row[1]) === d && step(key, row[1], row[2]) === d)) {
      const at = known.map((k) => plus(key, line[k], CIRCULAR[key] ? d * (j - k) : d * (j - k)));
      if (at[0] === at[1]) out.add(S(at[0]));
    }
    if (key === 'on') {
      const union = (a, b) => [...new Set([...a, ...b])].sort((x, y) => x - y);
      if (j === 2 && full.every((row) => S(union(row[0], row[1])) === S(row[2]))) out.add(S(union(line[0], line[1])));
      const g = growth(full[0][1], full[0][2]);
      const grows = (row) => S(grown(row[0], g)) === S(row[1]) && S(grown(row[1], g)) === S(row[2]);
      if (g && full.every(grows)) {
        for (let n = 1; n <= 7; n++) for (let q = 0; q < 8; q++) {
          const guess = Array.from({ length: n }, (_, k) => mod(q + g * k, 8)).sort((x, y) => x - y);
          if (grows(line.map((x, k) => (k === j ? guess : x)))) out.add(S(guess));
        }
      }
    }
  }
  // every value once in each row and column
  const values = [...new Set(v.flat().filter((x) => x !== undefined).map(S))];
  if (values.length === 3) {
    const left = values.filter((x) => !v[gi].some((y) => S(y) === x) && !v.some((row) => S(row[gj]) === x));
    const once = [...v, ...flip].every((line) => { const seen = line.filter((x) => x !== undefined).map(S); return new Set(seen).size === seen.length; });
    if (once && left.length === 1) out.add(left[0]);
  }
  return [...out];
}
// Indexes of the options that some mix of simple rules supports.
function solveTiles(item) {
  const { cells, gap, k } = item.figure;
  const seen = cells.filter(Boolean);
  const keys = [...new Set(seen.flatMap(Object.keys))];
  const predicted = Object.fromEntries(keys.map((key) => {
    if (k === 'row') return [key, nextInRow(key, seen.map((c) => c[key]))];
    const v = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (3 * i + j === gap ? undefined : cells[3 * i + j][key])));
    return [key, inTable(key, v, Math.floor(gap / 3), gap % 3)];
  }));
  return [0, 1, 2, 3].filter((i) => keys.every((key) => predicted[key].includes(S(item.options[i][key]))));
}

// The carpet as a picture: find every shift that maps the visible part onto itself, and carry the pattern into the hole.
const Q = 0.25;
function solveCarpet(item) {
  const { pat, w, h, hole } = item.figure;
  const ink = inkOf(carpetPrims(pat, 0, 0, w, h));
  const [W, H] = [w / Q, h / Q];
  const [a, b, c, d] = [hole.x / Q, hole.y / Q, (hole.x + hole.w) / Q, (hole.y + hole.h) / Q];
  const px = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px.push(x >= a && x < c && y >= b && y < d ? -1 : ink((x + 0.37) * Q * U, (y + 0.37) * Q * U));
  const guess = Array.from({ length: (c - a) * (d - b) }, () => new Set());
  for (let dy = 0; dy < H - 4; dy++) for (let dx = dy ? 4 - W : 1; dx < W - 4; dx++) {
    let n = 0;
    let ok = true;
    for (let y = 0; ok && y + dy < H; y++) for (let x = Math.max(0, -dx); x < Math.min(W, W - dx); x++) {
      const p = px[y * W + x];
      const q = px[(y + dy) * W + x + dx];
      if (p < 0 || q < 0) continue;
      if (p !== q) { ok = false; break; }
      n++;
    }
    if (!ok || n < 200) continue;
    for (let y = b; y < d; y++) for (let x = a; x < c; x++) for (const s of [1, -1]) {
      const [u, v] = [x + s * dx, y + s * dy];
      if (u >= 0 && u < W && v >= 0 && v < H && px[v * W + u] >= 0) guess[(y - b) * (c - a) + x - a].add(px[v * W + u]);
    }
  }
  const known = guess.every((g) => g.size === 1);
  const fits = [0, 1, 2, 3].filter((i) => {
    const at = pieceInk(item.options[i]);
    return guess.every((g, n) => g.has(at(((n % (c - a)) + 0.37) * Q, (Math.floor(n / (c - a)) + 0.37) * Q)));
  });
  return { known, fits };
}

// ---- tests ------------------------------------------------------------------------------------------------------------------------
describe.each(CASES)('%s level %i', (code, level) => {
  it('builds valid items', () => {
    const keys = new Set(SHAPE2_UI_KEYS);
    for (const item of itemsOf(code, level)) {
      expect(item.id).toMatch(new RegExp(`^g:${code}:${level}:\\d+$`));
      expect([item.skill, item.kind, item.level, item.type, item.figure.k]).toEqual(['s2-shapes', 'mc', level, TYPE[code], TYPE[code]]);
      expect(item.options).toHaveLength(4);
      expect(item.mistakes).toHaveLength(4);
      item.mistakes.forEach((m, i) => (i === item.answer ? expect(m).toBeNull() : expect(MISTAKES2).toContain(m)));
      expect(item.hints).toHaveLength(2);
      for (const { key, vars } of [item.rule, item.explain, ...item.hints]) {
        expect(keys.has(key), key).toBe(true);
        expect(Object.values(vars).every(Number.isInteger)).toBe(true);
      }
      expect(JSON.parse(S(item))).toEqual(item); // plain JSON
    }
  }, 60000);
  it('rebuilds the same item from the same seed', () => {
    for (const item of itemsOf(code, level).slice(0, 300)) expect(SHAPE_GENERATORS[code](level, Number(item.id.split(':')[3]))).toEqual(item);
  });
  it('never offers two options that draw the same picture', () => {
    let least = 1;
    for (const item of itemsOf(code, level)) {
      const px = item.options.map(raster);
      for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) least = Math.min(least, px[i].filter((v, n) => v !== px[j][n]).length / px[i].length);
    }
    expect(least).toBeGreaterThanOrEqual(0.02);
  }, 60000);
  it('spreads the answer over the four places and has at least 300 different figures', () => {
    const at = [0, 0, 0, 0];
    for (const item of itemsOf(code, level)) at[item.answer]++;
    for (const n of at) { expect(n / N).toBeGreaterThan(0.2); expect(n / N).toBeLessThan(0.3); }
    expect(new Set(itemsOf(code, level).map((i) => i.sig)).size).toBeGreaterThanOrEqual(300);
  });
  it('has exactly one option that any simple rule supports', () => {
    for (const item of itemsOf(code, level)) {
      if (code === 'cp') expect(solveCarpet(item), item.id).toEqual({ known: true, fits: [item.answer] });
      else expect(solveTiles(item), item.id).toEqual([item.answer]);
    }
  }, 120000);
});

describe('shapes', () => {
  it('a level 1–2 table misses its last cell, a level 3 table misses another one', () => {
    for (const L of [1, 2]) expect(itemsOf('fm', L).every((i) => i.figure.gap === 8)).toBe(true);
    expect(new Set(itemsOf('fm', 3).map((i) => i.figure.gap))).toEqual(new Set([0, 1, 2, 3, 4, 5, 6, 7]));
  });
  it('a turned tile never looks like the tile before the turn', () => {
    const turned = [...itemsOf('fr', 1), ...itemsOf('fr', 3)].filter((i) => i.figure.cells[0].k === 'turn');
    expect(turned.length).toBeGreaterThan(300);
    for (const { figure } of turned) for (let i = 1; i < figure.gap; i++) expect(pictureDiff(figure.cells[i - 1], figure.cells[i])).toBeGreaterThan(0.04);
  });
  it('every fill is readable without colour: all four differ in the drawn picture', () => {
    for (const a of FILLS2) for (const b of FILLS2) if (a !== b) expect(pictureDiff({ k: 'shape', s: 'circle', f: a }, { k: 'shape', s: 'circle', f: b })).toBeGreaterThan(0.2);
  });
  it('no wrong piece is just the right piece moved a little', () => {
    const moved = { 1: [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4], 2: [0.1, 0.25], 3: [0.1, 0.25] };
    const close = [];
    for (const L of LEVELS) for (const item of itemsOf('cp', L).slice(0, 400)) {
      const right = item.options[item.answer];
      const near = moved[L].flatMap((d) => [[d, 0], [-d, 0], [0, d], [0, -d]]).map(([a, b]) => raster({ ...right, x: right.x + a, y: right.y + b }));
      item.options.forEach((o, i) => {
        if (i === item.answer) return;
        const px = raster(o);
        if (near.some((q) => q.filter((v, k) => v !== px[k]).length / q.length < 0.04)) close.push(item.id + ' option ' + (i + 1));
      });
    }
    expect(close).toEqual([]);
  }, 60000);
  it('the twin piece shown by the rule player is on the visible carpet and equals the answer', () => {
    for (const L of LEVELS) for (const item of itemsOf('cp', L).slice(0, 300)) {
      const right = item.options[item.answer];
      const { twin, hole, w, h } = item.figure;
      expect(twin.x >= 0 && twin.y >= 0 && twin.x + hole.w <= w && twin.y + hole.h <= h).toBe(true);
      expect(pictureDiff(right, { ...right, ...twin })).toBeLessThan(0.01);
    }
  }, 60000);
});
