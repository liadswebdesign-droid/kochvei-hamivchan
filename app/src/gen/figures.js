// Stage B "missing number in a figure" (nine layouts, skill s2-numbers) and two-digit puzzles (s2d, skill s2-problems).
// Pure, reproducible from (level, seed). The order of rng calls is part of the saved ids: never reorder after release.
//
// figure = { layout, variant?, instances: [{ cells }], gap: { instance, cell }, arrows?, dirs? }; the gap cell is null.
// Cells by layout:
//   nfc [topLeft, topRight, bottom]            nft [topLeft, topRight, bottom]
//   nfp [top, midL, midR, botL, botM, botR]    nfm [in, box, out] (variant 'box') | [in, middle, out] (variant 'steps')
//   nff [source, upper, lower]                 nfa the boxes in order; arrows[i] = arrow count between box i and i+1,
//                                                  dirs[i] = 1 up / -1 down (only when the chain climbs and drops)
//   nfr [centre, inner1, outer1, … inner4, outer4], clockwise from the top
//   nfb [leftTop, leftBottom, rightTop, rightBottom, body]
//   nfh [windowL, windowR, door, roof]
import { rng } from './rng.js';

// ==== the solver: which numbers fit the gap? ==================================================================
// It sees only item.figure. Every rule is tried on every row of cells a child could compare; a rule counts when it
// holds in at least two complete rows. Complexity: 1 = one operation, 2 = one more small step or a second operation,
// 3 = far-fetched, or resting on too little evidence (two terms of a sequence).
const MAX = 300;

// Every way to choose k of the columns 0..n-1.
function subsets(n, k, from = 0) {
  if (k === 0) return [[]];
  const out = [];
  for (let i = from; i <= n - k; i++) for (const rest of subsets(n, k - 1, i + 1)) out.push([i, ...rest]);
  return out;
}
const small = (c, exact, near, far) => (c === 0 ? exact : Math.abs(c) <= 2 ? near : far);

// All values for the null cells that keep some rule true. `min` = complete rows needed. → [{ value, complexity }]
function fitRows(rows, min = 2) {
  const found = [];
  const n = rows[0].length;
  const scratch = new Array(n);
  const each = (size, visit) => {
    for (const cols of subsets(n, size)) {
      const whole = rows.filter((row) => cols.every((c) => row[c] !== null));
      const open = rows.filter((row) => cols.some((c) => row[c] === null));
      if (whole.length < min || !open.length) continue;
      const first = whole[0];
      // rule: row[target] = base(row) + c, with c taken from the first complete row
      const rule = (target, base, cost) => {
        const c = first[target] - base(first);
        const complexity = cost(c);
        if (!complexity || !whole.every((row) => row[target] === base(row) + c)) return;
        // when the gap is the target itself there is one candidate; otherwise try them all
        const direct = open[0][target] === null ? base(open[0]) + c : null;
        if (direct !== null && !(direct >= 0 && direct <= MAX)) return;
        for (let x = direct ?? 0; x <= (direct ?? MAX); x++) {
          const ok = open.every((row) => {
            row.forEach((v, i) => (scratch[i] = v === null ? x : v));
            return scratch[target] === base(scratch) + c;
          });
          if (ok) found.push({ value: x, complexity });
        }
      };
      visit(cols, rule, whole);
    }
  };

  each(2, ([i, k], rule, whole) => {
    rule(k, (v) => v[i], () => 1); // always the same amount added or taken
    rule(k, (v) => -v[i], () => 2); // constant sum
    for (const [from, to] of [[i, k], [k, i]]) for (let m = 2; m <= 10; m++) {
      rule(to, (v) => m * v[from], (c) => (c === 0 ? 1 : m > 5 ? 0 : whole.length >= 3 ? 2 : 3));
    }
  });
  // "The difference of the two, whichever is larger" needs examples of both orders. When the larger number always
  // stands on the same side, only the ordered difference counts: the examples show a direction.
  each(3, (cols, rule, whole) => {
    for (const k of cols) {
      const [i, j] = cols.filter((c) => c !== k);
      const bothOrders = whole.some((v) => v[i] > v[j]) && whole.some((v) => v[i] < v[j]);
      const near = (c) => small(c, 1, 2, 3);
      rule(k, (v) => v[i] + v[j], near);
      rule(k, (v) => v[i] - v[j], near);
      rule(k, (v) => v[j] - v[i], near);
      if (bothOrders) rule(k, (v) => Math.abs(v[i] - v[j]), near);
      rule(k, (v) => -v[i] - v[j], () => 2);
      rule(k, (v) => v[i] * v[j], (c) => (Math.abs(c) > 10 ? 0 : near(c)));
      const step = (c) => small(c, 2, 3, 0);
      for (const m of [2, 3]) {
        rule(k, (v) => m * (v[i] + v[j]), step);
        rule(k, (v) => m * (v[i] - v[j]), step);
        rule(k, (v) => m * (v[j] - v[i]), step);
        if (bothOrders) rule(k, (v) => m * Math.abs(v[i] - v[j]), step);
      }
      for (const p of [-3, -2, -1, 1, 2, 3]) for (const q of [-3, -2, -1, 1, 2, 3]) {
        if (Math.abs(p) !== 1 || Math.abs(q) !== 1) rule(k, (v) => p * v[i] + q * v[j], step);
      }
    }
  });
  each(4, (cols, rule) => {
    for (const k of cols) {
      const rest = cols.filter((c) => c !== k);
      const sum = (c) => small(c, 2, 3, 0);
      const exact = (c) => (c === 0 ? 3 : 0);
      for (const p of [-1, 1]) for (const q of [-1, 1]) for (const s of [-1, 1]) {
        rule(k, (v) => p * v[rest[0]] + q * v[rest[1]] + s * v[rest[2]], sum);
      }
      for (const l of rest) {
        const [i, j] = rest.filter((c) => c !== l);
        rule(k, (v) => v[i] * v[j] + v[l], exact);
        rule(k, (v) => v[i] * v[j] - v[l], exact);
        rule(k, (v) => v[l] - v[i] * v[j], exact);
        rule(k, (v) => (v[i] + v[j]) * v[l], exact);
        rule(k, (v) => (v[i] - v[j]) * v[l], exact);
        rule(k, (v) => (v[j] - v[i]) * v[l], exact);
      }
    }
  });
  return found;
}

// The gap as a term of a plain sequence: constant step, constant multiplier, steps that grow evenly.
function fitSequence(seq) {
  const found = [];
  if (seq.filter((v) => v === null).length !== 1 || seq.length < 3) return found;
  const known = seq.length - 1;
  const s = seq.slice();
  for (let x = 0; x <= MAX; x++) {
    s[seq.indexOf(null)] = x;
    const d = s.slice(1).map((v, i) => v - s[i]);
    if (d.every((v) => v === d[0])) found.push({ value: x, complexity: known >= 3 ? 1 : 3 });
    if (s[0] > 0 && [2, 3].some((m) => s.slice(1).every((v, i) => v === s[i] * m))) found.push({ value: x, complexity: known >= 3 ? 1 : 3 });
    if (known >= 3 && d.slice(1).every((v, i) => v - d[i] === d[1] - d[0])) found.push({ value: x, complexity: known >= 4 ? 2 : 3 });
  }
  return found;
}

// The rows of cells a child would compare. The first view is the main one (used for the "first example only" mistake).
function rowViews(f) {
  const cells = f.instances.map((x) => x.cells);
  if (f.layout === 'nfp') return [cells.flatMap((c) => [[c[3], c[4], c[1]], [c[4], c[5], c[2]], [c[1], c[2], c[0]]])];
  if (f.layout === 'nfr') return [[1, 3, 5, 7].map((i) => [cells[0][i], cells[0][0], cells[0][i + 1]])];
  if (f.layout === 'nfb') {
    const sides = cells.flatMap((c) => [[c[0], c[1], c[4]], [c[2], c[3], c[4]]]);
    return cells.length > 2 ? [cells, sides] : [sides, cells];
  }
  if (f.layout === 'nfa') return [f.arrows.map((k, i) => [cells[0][i], k, cells[0][i + 1]])];
  return [cells];
}
function sequences(f) {
  const cells = f.instances.map((x) => x.cells);
  if (f.layout === 'nfa') return [cells[0]];
  if (f.layout === 'nfp') return cells.flatMap((c) => [[c[3], c[4], c[5]], [c[3], c[1], c[0]], [c[5], c[2], c[0]]]);
  if (f.layout === 'nfr') {
    return [1, 2].flatMap((ring) => [0, 1, 2, 3].map((turn) => [0, 1, 2, 3].map((i) => cells[0][ring + 2 * ((i + turn) % 4)])));
  }
  return cells[0].map((_, c) => cells.map((row) => row[c]));
}
// Chains only: the arrow count multiplied by a hidden number, up and down arrows apart, every second box.
function fitChain(f) {
  const v = f.instances[0].cells;
  const links = f.arrows.map((k, i) => ({ k, dir: f.dirs ? f.dirs[i] : 1, a: v[i], b: v[i + 1] }));
  const found = [];
  const check = (complexity, holds) => {
    for (let x = 0; x <= MAX; x++) {
      if (links.every((l) => holds(l, l.a === null ? x : l.a, l.b === null ? x : l.b))) found.push({ value: x, complexity });
    }
  };
  const whole = links.filter((l) => l.a !== null && l.b !== null);
  for (let m = 1; m <= 12; m++) for (const sign of [1, -1]) {
    if (whole.every((l) => l.b === l.a + sign * m * l.k)) check(m === 1 ? 1 : 2, (l, a, b) => b === a + sign * m * l.k);
  }
  if (f.dirs) {
    const step = {};
    const enough = [1, -1].every((dir) => {
      const g = whole.filter((l) => l.dir === dir);
      step[dir] = g.length ? g[0].b - g[0].a : null;
      return g.length >= 1 && g.every((l) => l.b - l.a === step[dir]);
    });
    if (enough) check(2, (l, a, b) => b === a + step[l.dir]);
  }
  const skip = v.slice(2).map((b, i) => [v[i], b]);
  return found.concat(fitRows(skip).map((s) => ({ ...s, complexity: Math.max(2, s.complexity) })));
}

const merge = (list) => {
  const best = new Map();
  for (const { value, complexity } of list) if (!best.has(value) || best.get(value) > complexity) best.set(value, complexity);
  return [...best].map(([value, complexity]) => ({ value, complexity })).sort((a, b) => a.complexity - b.complexity || a.value - b.value);
};

// Every number some simple rule puts in the gap, with the complexity of the simplest such rule. Never reads item.rule.
export function solveFigure(item) {
  const f = item.figure;
  return merge([
    ...rowViews(f).flatMap((rows) => fitRows(rows)),
    ...sequences(f).flatMap(fitSequence),
    ...(f.layout === 'nfa' ? fitChain(f) : []),
  ]);
}

// ==== operations ==============================================================================================
// One line of a rule is (a, b, n) → c. `slips` are the "right numbers, wrong operation / a step forgotten" answers;
// they get the full line and which part is missing.
const OPS = {
  add: { calc: (a, b) => a + b, slips: ({ a, b, c }, miss) => (miss === 'c' ? [Math.abs(a - b), a * b] : [c + (miss === 'a' ? b : a)]) },
  sub: { calc: (a, b) => a - b, slips: ({ a, b, c }, miss) => (miss === 'c' ? [a + b] : miss === 'a' ? [Math.abs(c - b)] : [a + c]) },
  mul: { calc: (a, b) => a * b, slips: ({ a, b, c }, miss) => (miss === 'c' ? [a + b, Math.abs(a - b)] : [c - (miss === 'a' ? b : a)]) },
  div: { calc: (a, b) => a / b, slips: ({ a, b }) => [a - b, a + b] },
  plus: { calc: (a, b, n) => a + b + n, slips: ({ a, b, c, n }, miss) => (miss === 'c' ? [a + b, a + b - n] : [(miss === 'a' ? a : b) + n, c + (miss === 'a' ? b : a)]) },
  minus: { calc: (a, b, n) => a + b - n, slips: ({ a, b, c, n }, miss) => (miss === 'c' ? [a + b, a + b + n] : [(miss === 'a' ? a : b) - n, c + (miss === 'a' ? b : a)]) },
  subplus: { calc: (a, b, n) => a - b + n, slips: ({ a, b, n }) => [a - b, a - b - n, a + b + n] },
  subminus: { calc: (a, b, n) => a - b - n, slips: ({ a, b, n }) => [a - b, a - b + n, a + b - n] },
  addtimes: { calc: (a, b, n) => (a + b) * n, slips: ({ a, b, n }) => [a + b, a + b * n, a + b + n] },
  subtimes: { calc: (a, b, n) => (a - b) * n, slips: ({ a, b, n }) => [a - b, (a + b) * n, a - b + n] },
  // three numbers in the house, computed where the house is drawn: here n is the door and may be the missing one
  add3: { slips: ({ a, b, n }) => [a + b, a + b - n] },
  addsub: { slips: ({ a, b, c, n }, miss) => (miss === 'c' ? [a + b, a + b + n] : [Math.abs(c - a), a + b + c]) },
  // arrow chains: b = number of arrows, n = the size of one arrow
  count: { calc: (a, b, n) => a + b * n, slips: ({ a, b, c, n }, miss) => (miss === 'c' ? [a - b * n, a + n] : [c + b * n, c - n]) },
  countminus: { calc: (a, b, n) => a - b * n, slips: ({ a, b, c, n }, miss) => (miss === 'c' ? [a + b * n, a - n] : [c - b * n, c + n]) },
};
const line = (op, a, b, n) => ({ a, b, c: OPS[op].calc(a, b, n), ...(n === undefined ? {} : { n }) });

// The rule shown twice with its numbers: a, b, c on a complete line, d, e, f on the line of the gap.
// s / t = the result before the last step, k = the known one of two inputs, g / h = arrows × size.
function explain({ op, shown, here, miss }) {
  const v = { a: shown.a, b: shown.b, c: shown.c, d: here.a, e: here.b, f: here.c, ans: here[miss] };
  if (here.n !== undefined) v.n = here.n;
  if (op === 'plus' || op === 'minus' || op === 'addtimes' || op === 'add3' || op === 'addsub') { v.s = shown.a + shown.b; v.t = here.a + here.b; }
  if (op === 'subplus' || op === 'subminus' || op === 'subtimes') { v.s = shown.a - shown.b; v.t = here.a - here.b; }
  if (op === 'add3' || op === 'addsub') { v.m = shown.n; }
  if (op === 'count' || op === 'countminus') { v.g = shown.b * shown.n; v.h = here.b * here.n; }
  if (op === 'plus' || op === 'minus') v.r = here.c - (op === 'plus' ? here.n : -here.n); // the sum before the last step
  let part = '';
  if (miss !== 'c') {
    part = op === 'sub' || op.startsWith('count') ? (miss === 'a' ? '-first' : '-second') : '-in';
    v.k = miss === 'a' ? here.b : here.a;
  }
  return { key: `s2.nf.explain.${op}${part}`, vars: v };
}

// ==== drawing the numbers =====================================================================================
// Each draw returns { figure pieces with full cells, gap, rule, work: { op, shown, here, miss }, hidden } or null
// (numbers did not work out: draw again). `hidden` = the rule uses a number that is not written in the figure.
const missing = (r, share) => (r.chance(share) ? 'c' : r.pick(['a', 'b']));
const COL = { a: 0, b: 1, c: 2 };

// n lines with no value repeated in a column, so a "same amount every time" shortcut never fits by accident.
function lines(r, n, draw, ok) {
  const out = [];
  for (let tries = 0; out.length < n && tries < 60; tries++) {
    const x = draw();
    if (!ok(x) || x.a === x.b) continue;
    if (out.some((y) => y.a === x.a || y.b === x.b || y.c === x.c)) continue;
    out.push(x);
  }
  return out.length === n ? out : null;
}
const within = (lo, hi) => (x) => x.a >= 1 && x.b >= 1 && Number.isInteger(x.c) && x.c >= lo && x.c <= hi;

// Three figures of three cells, one operation on each (nfc, nft, nfm with a number on the machine).
function trio(r, { op, n, draw, ok, miss, rule, variant }) {
  const rows = lines(r, 3, draw, ok);
  if (!rows) return null;
  return {
    variant,
    instances: rows.map((x) => [x.a, x.b, x.c]),
    gap: { instance: 2, cell: COL[miss] },
    rule: { key: rule, vars: n === undefined ? {} : { n } },
    work: { op, shown: rows[0], here: rows[2], miss },
  };
}
const productLimit = (r) => (r.chance(0.08) ? 150 : 100);
const product = (r, limit) => () => line('mul', r.int(2, limit > 100 ? 15 : 12), r.int(2, 10));

function circle(r, level) {
  if (level === 1) return trio(r, { op: 'add', draw: () => line('add', r.int(2, 12), r.int(2, 12)), ok: within(5, 20), miss: 'c', rule: 'nfc.add' });
  if (level === 2) {
    const op = r.pick(['plus', 'minus']);
    const n = r.int(1, 2);
    return trio(r, { op, n, draw: () => line(op, r.int(4, 34), r.int(3, 30), n), ok: within(8, 65), miss: missing(r, 0.6), rule: 'nfc.' + op });
  }
  const limit = productLimit(r);
  return trio(r, { op: 'mul', draw: product(r, limit), ok: within(6, limit), miss: missing(r, 0.4), rule: 'nfc.mul' });
}

function triangle(r, level) {
  if (level === 1) return trio(r, { op: 'sub', draw: () => line('sub', r.int(6, 20), r.int(2, 14)), ok: within(2, 18), miss: 'c', rule: 'nft.sub' });
  if (level === 2) {
    if (r.chance(0.5)) return trio(r, { op: 'sub', draw: () => line('sub', r.int(14, 65), r.int(4, 40)), ok: within(4, 50), miss: missing(r, 0.2), rule: 'nft.sub' });
    const op = r.pick(['subplus', 'subminus']);
    const n = r.int(1, 2);
    return trio(r, { op, n, draw: () => line(op, r.int(10, 50), r.int(3, 30), n), ok: within(3, 45), miss: 'c', rule: 'nft.' + op });
  }
  const op = r.pick(['addtimes', 'subtimes']);
  const n = r.chance(0.75) ? 2 : 3;
  const draw = () => (op === 'addtimes' ? line(op, r.int(2, 24), r.int(2, 20), n) : line(op, r.int(6, 45), r.int(2, 30), n));
  return trio(r, { op, n, draw, ok: within(4, n === 2 ? 90 : 75), miss: 'c', rule: 'nft.' + op });
}

// The three "two below, one above" places of a pyramid, as [left, right, above] cell indexes.
const NODES = [[3, 4, 1], [4, 5, 2], [1, 2, 0]];
function pyramid(r, level) {
  let op = 'add', n, two = false, bottom, max, gaps;
  if (level === 1) {
    two = true;
    bottom = () => r.int(1, 7);
    max = 24;
    gaps = [0, 1, 2];
  } else if (level === 2) {
    op = r.pick(['add', 'diff']);
    bottom = op === 'add' ? () => r.int(2, 20) : () => r.int(3, 60);
    max = 65;
    gaps = op === 'add' ? [0, 3, 5] : [0];
  } else {
    op = r.pick(['plus', 'minus', 'mul']);
    if (op === 'mul') {
      bottom = () => r.int(1, 6);
      max = productLimit(r);
    } else {
      n = r.int(1, 2);
      bottom = () => r.int(4, 28);
      max = 100;
    }
    gaps = [0, 3, 5];
  }
  // a difference is always "larger minus smaller", so the line is written larger number first
  const node = (x, y) => (op === 'diff' ? line('sub', Math.max(x, y), Math.min(x, y)) : line(op, x, y, n));
  const build = () => {
    const [x, y, z] = [bottom(), bottom(), bottom()];
    const [ml, mr] = [node(x, y).c, node(y, z).c];
    return [node(ml, mr).c, ml, mr, x, y, z];
  };
  const good = (c) => new Set(c).size >= (level === 2 ? 6 : 5) && c[1] !== c[2] && c[3] !== c[5] && c.every((v) => v >= 1 && v <= max) && (op !== 'mul' || c.slice(3).filter((v) => v === 1).length <= 1);
  const instances = [];
  for (let tries = 0; instances.length < (two ? 2 : 1); tries++) {
    if (tries > 80) return null;
    const c = build();
    if (good(c) && (!instances.length || c.every((v, i) => v !== instances[0][i]))) instances.push(c);
  }
  const cell = r.pick(gaps);
  const last = instances.length - 1;
  const at = NODES.find((q) => q[2] === cell) || NODES.find((q) => q.includes(cell));
  const side = at.indexOf(cell);
  const free = two ? NODES[0] : NODES.find((q) => !q.includes(cell));
  const read = (c, q) => node(c[q[0]], c[q[1]]);
  return {
    instances,
    gap: { instance: last, cell },
    rule: { key: 'nfp.' + op, vars: n === undefined ? {} : { n } },
    work: { op: op === 'diff' ? 'sub' : op, shown: read(instances[0], free), here: read(instances[last], at), miss: ['a', 'b', 'c'][side] },
  };
}

// A step with a hidden, fixed number: name for the ui key, operation, amount.
const NAME = { add: 'plus', sub: 'minus', mul: 'times' };
function machine(r, level) {
  if (level === 1) {
    if (r.chance(0.5)) return trio(r, { variant: 'box', op: 'add', draw: () => line('add', r.int(2, 14), r.int(2, 9)), ok: within(5, 20), miss: 'c', rule: 'nfm.add' });
    return trio(r, { variant: 'box', op: 'sub', draw: () => line('sub', r.int(6, 20), r.int(2, 9)), ok: within(2, 18), miss: 'c', rule: 'nfm.sub' });
  }
  if (level === 3 && r.chance(0.7)) {
    const limit = productLimit(r);
    if (r.chance(0.7)) return trio(r, { variant: 'box', op: 'mul', draw: product(r, limit), ok: within(6, limit), miss: missing(r, 0.3), rule: 'nfm.mul' });
    const draw = () => { const b = r.int(2, 10); return line('div', b * r.int(2, 10), b); };
    return trio(r, { variant: 'box', op: 'div', draw, ok: within(2, 10), miss: 'c', rule: 'nfm.div' });
  }
  const times = ['mul', level === 2 ? 2 : r.int(3, 4)];
  const other = [r.pick(['add', 'sub']), r.int(1, level === 2 ? 9 : 6)];
  const steps = r.chance(0.5) ? [times, other] : [other, times];
  const rows = lines(r, 3, () => {
    const a = r.int(level === 2 ? 2 : 3, level === 2 ? 24 : 14);
    const b = OPS[steps[0][0]].calc(a, steps[0][1]);
    return { a, b, c: OPS[steps[1][0]].calc(b, steps[1][1]) };
  }, within(2, 65));
  if (!rows) return null;
  const cell = r.pick([0, 1, 2, 2]);
  const s = cell === 2 ? 1 : 0;
  const read = (x) => (s ? { a: x.b, b: steps[1][1], c: x.c } : { a: x.a, b: steps[0][1], c: x.b });
  return {
    variant: 'steps',
    instances: rows.map((x) => [x.a, x.b, x.c]),
    gap: { instance: 2, cell },
    rule: { key: `nfm.${NAME[steps[0][0]]}-${NAME[steps[1][0]]}`, vars: { m: steps[0][1], n: steps[1][1] } },
    work: { op: steps[s][0], shown: read(rows[0]), here: read(rows[2]), miss: cell === 0 ? 'a' : 'c' },
    hidden: true,
  };
}

function fork(r, level) {
  let up, down, lo, hi, max;
  if (level === 1) {
    up = ['add', r.int(2, 9)];
    down = [r.pick(['add', 'sub']), r.int(1, 8)];
    [lo, hi, max] = [2, 15, 20];
  } else if (level === 2) {
    up = ['mul', 2];
    down = [r.pick(['add', 'sub']), r.int(3, 15)];
    [lo, hi, max] = [3, 30, 65];
  } else {
    up = ['mul', r.int(2, 6)];
    down = ['mul', r.int(2, 10)];
    [lo, hi, max] = [2, 12, productLimit(r)];
  }
  if (up[0] === down[0] && up[1] === down[1]) return null;
  const rows = lines(r, 3, () => {
    const a = r.int(lo, hi);
    return { a, b: OPS[up[0]].calc(a, up[1]), c: OPS[down[0]].calc(a, down[1]) };
  }, (x) => within(1, max)(x) && x.b <= max && x.b !== x.c && x.a !== x.c);
  if (!rows) return null;
  const cell = level === 1 ? r.int(1, 2) : r.int(0, 2);
  const s = cell === 2 ? down : up;
  const read = (x) => ({ a: x.a, b: s[1], c: cell === 2 ? x.c : x.b });
  return {
    instances: rows.map((x) => [x.a, x.b, x.c]),
    gap: { instance: 2, cell },
    rule: { key: `nff.${NAME[up[0]]}-${NAME[down[0]]}`, vars: { m: up[1], n: down[1] } },
    work: { op: s[0], shown: read(rows[0]), here: read(rows[2]), miss: cell === 0 ? 'a' : 'c' },
    hidden: true,
  };
}

function arrows(r, level) {
  let len, count, dirs, step, rule, start, max;
  const ones = (k) => Array.from({ length: k }, () => 1);
  if (level === 1) {
    len = r.int(5, 6);
    count = ones(len - 1);
    const k = r.int(2, 5);
    const op = r.pick(['add', 'sub']);
    step = () => [op, k];
    rule = { key: 'nfa.step-' + NAME[op], vars: { n: k } };
    start = op === 'add' ? r.int(1, 14) : r.int(10, 24);
    max = 24;
  } else if (level === 2 && r.chance(0.04)) {
    len = 5;
    count = ones(4);
    step = () => ['mul', 2];
    rule = { key: 'nfa.double', vars: { n: 2 } };
    start = r.int(2, 5);
    max = 80;
  } else if (level === 2) {
    len = 6;
    count = ones(5);
    dirs = count.map(() => r.pick([1, -1]));
    const [m, n] = [r.int(3, 12), r.int(2, 9)];
    if (m === n) return null;
    step = (i) => (dirs[i] === 1 ? ['add', m] : ['sub', n]);
    rule = { key: 'nfa.up-down', vars: { m, n } };
    start = r.int(3, 40);
    max = 65;
  } else {
    len = 5;
    count = Array.from({ length: 4 }, () => r.int(1, 3));
    const k = r.chance(0.5) ? 1 : r.pick([2, 3, 4, 5, 10]);
    const op = r.chance(0.7) ? 'count' : 'countminus';
    step = (i) => [op, count[i], k];
    rule = { key: 'nfa.' + op, vars: { n: k } };
    start = op === 'count' ? r.int(2, 40) : r.int(20, 95);
    max = 100;
  }
  const cells = [start];
  const links = count.map((_, i) => {
    const x = line(step(i)[0], cells[i], step(i)[1], step(i)[2]);
    cells.push(x.c);
    return x;
  });
  if (cells.some((v) => v < 1 || v > max) || new Set(cells).size < len) return null;
  const cell = r.int(level === 1 ? 1 : 0, len - 1);
  const at = cell === 0 ? 0 : cell - 1;
  const whole = links.map((_, i) => i).filter((i) => i !== cell && i !== cell - 1);
  if (dirs && whole.filter((i) => dirs[i] === dirs[at]).length < 2) return null; // the needed arrow is seen twice
  if (dirs && !whole.some((i) => dirs[i] !== dirs[at])) return null;
  if (level === 3 && new Set(whole.map((i) => count[i])).size < 2) return null; // the arrow count must be seen to matter
  return {
    instances: [cells],
    arrows: count,
    dirs,
    gap: { instance: 0, cell },
    rule,
    work: { op: step(at)[0], shown: links[whole.find((i) => !dirs || dirs[i] === dirs[at])], here: links[at], miss: cell === 0 ? 'a' : 'c' },
    hidden: true,
  };
}

const ROUND = [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 72, 80, 90]; // body / centre with several factor pairs
const factorPairs = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((a) => a > 1 && a < n && n % a === 0 && a <= 20 && n / a <= 20).map((a) => [a, n / a]);

function rings(r, level) {
  let op, centre, pairs, rule, miss; // each sector: inner a, outer b
  const byCentre = level === 1 || r.chance(level === 2 ? 0.3 : 0.5); // outer = inner (+ or ×) centre
  if (byCentre) {
    op = level === 3 ? 'mul' : 'add';
    centre = level === 1 ? r.int(2, 9) : level === 2 ? r.int(11, 30) : r.int(3, 9);
    const hi = level === 1 ? 20 - centre : level === 2 ? 34 : 11;
    const inner = r.shuffle(Array.from({ length: hi - 1 }, (_, i) => i + 2)).slice(0, 4);
    pairs = inner.map((a) => [a, OPS[op].calc(a, centre)]);
    rule = `nfr.centre-${op}`;
    miss = level === 1 || r.chance(0.4) ? 'outer' : 'inner';
  } else {
    op = level === 3 ? 'mul' : 'add';
    centre = level === 3 ? r.pick(ROUND) : r.int(16, 65);
    pairs = level === 3 ? factorPairs(centre) : Array.from({ length: centre - 3 }, (_, i) => [i + 2, centre - i - 2]);
    pairs = r.shuffle(pairs.filter(([a, b]) => a !== b)).slice(0, 4);
    if (pairs.length < 4) return null;
    rule = `nfr.${op}`;
    miss = r.pick(['inner', 'outer']);
  }
  const at = r.int(0, 3);
  const read = ([a, b]) => (byCentre ? { a, b: centre, c: b } : { a, b, c: centre });
  return {
    instances: [[centre, ...pairs.flat()]],
    gap: { instance: 0, cell: 1 + 2 * at + (miss === 'outer' ? 1 : 0) },
    rule: { key: rule, vars: {} },
    work: { op, shown: read(pairs[(at + 1) % 4]), here: read(pairs[at]), miss: miss === 'inner' ? 'a' : byCentre ? 'c' : 'b' },
  };
}

function butterfly(r, level) {
  const kind = level === 1 ? 'add' : level === 2 ? r.pick(['add', 'sub']) : (r.chance(0.12) ? 'add-sub' : 'mul');
  const ops = kind === 'add-sub' ? ['add', 'sub'] : [kind, kind];
  const count = kind === 'add-sub' ? 3 : 2;
  const side = (op, body) => {
    if (op === 'mul') { const [a, b] = r.pick(factorPairs(body)); return line('mul', a, b); }
    if (op === 'add') { const a = r.int(level === 1 ? 1 : 2, body - (level === 1 ? 1 : 2)); return line('add', a, body - a); }
    const b = r.int(2, 65 - body);
    return line('sub', body + b, b);
  };
  const wings = [];
  for (let tries = 0; wings.length < count; tries++) {
    if (tries > 60) return null;
    const body = kind === 'mul' ? r.pick(ROUND) : level === 1 ? r.int(6, 20) : r.int(9, kind === 'add' ? 65 : 40);
    const [left, right] = ops.map((op) => side(op, body));
    const all = [left.a, left.b, right.a, right.b, body];
    if (new Set(all).size < 5) continue;
    if (kind !== 'mul' && wings.some((w) => w.all.some((v, i) => v === all[i]))) continue;
    if (kind === 'mul' && wings.some((w) => w.all[4] === body)) continue;
    wings.push({ left, right, all });
  }
  const cell = level === 1 || r.chance(0.25) ? 4 : r.int(0, 3);
  const pick = cell === 4 ? r.pick(['left', 'right']) : cell < 2 ? 'left' : 'right';
  return {
    instances: wings.map((w) => w.all),
    gap: { instance: count - 1, cell },
    rule: { key: 'nfb.' + kind, vars: {} },
    work: { op: ops[pick === 'left' ? 0 : 1], shown: wings[0][pick], here: wings[count - 1][pick], miss: cell === 4 ? 'c' : cell % 2 ? 'b' : 'a' },
  };
}

function house(r, level) {
  const kind = level === 1 ? 'add3' : level === 2 ? 'addsub' : r.pick(['sum-diff', 'product-sum']);
  const homes = [];
  for (let tries = 0; homes.length < 3; tries++) {
    if (tries > 80) return null;
    let a, b, door, roof;
    if (kind === 'add3') {
      [a, b, door] = [r.int(1, 9), r.int(1, 9), r.int(1, 9)];
      roof = a + b + door;
      if (roof > 20) continue;
    } else if (kind === 'addsub') {
      [a, b, door] = [r.int(4, 35), r.int(4, 30), r.int(2, 20)];
      roof = a + b - door;
      if (roof < 4 || a + b > 65) continue;
    } else if (kind === 'sum-diff') {
      [a, b] = [r.int(6, 45), r.int(2, 30)];
      [door, roof] = [a - b, a + b];
      if (door < 2 || roof > 65) continue;
    } else {
      [a, b] = [r.int(2, 12), r.int(2, 10)];
      [door, roof] = [a + b, a * b];
      if (roof > 100) continue;
    }
    const all = [a, b, door, roof];
    if (new Set(all).size < 4 || homes.some((h) => h.some((v, i) => v === all[i]))) continue;
    homes.push(all);
  }
  const cell = level === 1 ? 3 : r.chance(level === 2 ? 0.65 : 0.5) ? 3 : 2;
  let op = kind, read = (h) => ({ a: h[0], b: h[1], n: h[2], c: h[3] }), miss = cell === 3 ? 'c' : 'n';
  if (level === 3) {
    op = kind === 'sum-diff' ? (cell === 3 ? 'add' : 'sub') : cell === 3 ? 'mul' : 'add';
    read = (h) => ({ a: h[0], b: h[1], c: h[cell] });
    miss = 'c';
  }
  return {
    instances: homes,
    gap: { instance: 2, cell },
    rule: { key: 'nfh.' + kind, vars: {} },
    work: { op, shown: read(homes[0]), here: read(homes[2]), miss },
  };
}

// ==== options =================================================================================================
// Draws how many wrong options should be smaller than the answer, so that "the third largest" is no way to guess.
function sideKeeper(r, answer) {
  let below = r.int(0, 3);
  let above = 3 - below;
  return {
    fits: (v) => (v < answer ? below : above) > 0,
    use: (v) => (v < answer ? below-- : above--),
  };
}

// Three wrong numbers, each a named mistake, none of them defensible by any rule the solver knows.
function wrongNumbers(r, figure, work, answer, fits) {
  const taken = new Set([answer, ...fits.map((s) => s.value)]);
  const limit = Math.max(12, answer * 2 + 12);
  const usable = (v) => Number.isInteger(v) && v >= 1 && v <= limit && !taken.has(v);
  const out = [];
  const wanted = sideKeeper(r, answer);
  const take = (tag, values) => {
    const list = values.filter(usable);
    if (!list.length) return false;
    const value = list.find(wanted.fits) ?? list[0];
    wanted.use(value);
    taken.add(value);
    out.push({ tag, value });
    return true;
  };
  // rules that explain the first complete example alone
  const rows = rowViews(figure)[0];
  const first = rows.find((row) => !row.includes(null));
  const open = rows.find((row) => row.includes(null));
  const partial = merge(fitRows([first, open], 1)).filter((s) => usable(s.value) && s.complexity <= 2);
  const tempting = partial.filter((s) => s.complexity === partial[0].complexity).map((s) => s.value);
  const oneExample = r.shuffle(tempting).concat(partial.map((s) => s.value));
  const slips = OPS[work.op].slips(work.here, work.miss);
  const inst = figure.instances[figure.gap.instance].cells;
  const written = r.shuffle(inst.filter((v) => v !== null)).concat(r.shuffle(figure.instances.flatMap((x) => x.cells).filter((v) => v !== null)));
  const near = r.shuffle([answer - 1, answer + 1]).concat(r.shuffle([answer - 2, answer + 2, answer + 10, answer - 10]), [answer + 3, answer + 4, answer + 5]);
  take('one-example', oneExample);
  take('operation', slips);
  if (r.chance(0.5)) take('neighbour', written);
  while (out.length < 3 && take('near', near));
  while (out.length < 3 && take('neighbour', written));
  return out.length === 3 ? out : null;
}

// Puts the answer in an evenly drawn place among the shuffled wrong options.
function arrange(r, answer, wrong) {
  const at = r.int(0, 3);
  const rest = r.shuffle(wrong);
  const slots = [0, 1, 2, 3].map((i) => (i === at ? { tag: null, value: answer } : rest[i < at ? i : i - 1]));
  return { options: slots.map((s) => s.value), answer: at, mistakes: slots.map((s) => s.tag) };
}

// ==== items ===================================================================================================
const DRAW = { nfc: circle, nft: triangle, nfp: pyramid, nfm: machine, nff: fork, nfa: arrows, nfr: rings, nfb: butterfly, nfh: house };

function numberFigure(layout, level, seed) {
  const r = rng(seed);
  for (let attempt = 0; attempt < 2000; attempt++) {
    const d = DRAW[layout](r, level);
    if (!d) continue;
    const answer = d.instances[d.gap.instance][d.gap.cell];
    const figure = {
      layout,
      ...(d.variant ? { variant: d.variant } : {}),
      instances: d.instances.map((cells, i) => ({ cells: cells.map((v, c) => (i === d.gap.instance && c === d.gap.cell ? null : v)) })),
      gap: d.gap,
      ...(d.arrows ? { arrows: d.arrows } : {}),
      ...(d.dirs ? { dirs: d.dirs } : {}),
    };
    const fits = solveFigure({ figure });
    const own = fits.find((s) => s.value === answer);
    if (!own || fits.some((s) => s.value !== answer && s.complexity <= own.complexity)) continue; // a rival rule: draw again
    const wrong = wrongNumbers(r, figure, d.work, answer, fits);
    if (!wrong) continue;
    const { shown, op } = d.work;
    return {
      id: `g:${layout}:${level}:${seed}`,
      sig: `${layout}|${figure.instances.map((x) => x.cells.map((v) => v ?? '_').join(',')).join('|')}${d.arrows ? '|' + d.arrows.join('') : ''}${d.dirs ? '|' + d.dirs.map((x) => (x > 0 ? 'u' : 'd')).join('') : ''}`,
      skill: 's2-numbers',
      kind: 'mc',
      level,
      type: layout,
      figure,
      ...arrange(r, answer, wrong),
      hints: [
        { key: `s2.nf.hint.${layout}`, vars: {} },
        { key: `s2.nf.try.${op.startsWith('count') ? 'count' : d.hidden ? 'step' : op}`, vars: { a: shown.a, b: shown.b, c: shown.c, ...(shown.n === undefined ? {} : { n: shown.n }) } },
      ],
      rule: { key: `s2.nf.rule.${d.rule.key}`, vars: d.rule.vars },
      explain: explain(d.work),
    };
  }
  throw new Error(`${layout}: no figure found for level ${level}, seed ${seed}`);
}

export const FIGURE_GENERATORS = Object.fromEntries(Object.keys(DRAW).map((layout) => [layout, (level, seed) => numberFigure(layout, level, seed)]));

// ==== digit puzzles: "a two-digit number whose …" =============================================================
const CONDITIONS = {
  sum: (t, u, x, n) => t + u === n,
  diff: (t, u, x, n) => Math.abs(t - u) === n,
  tensBigger: (t, u) => t > u,
  unitsBigger: (t, u) => u > t,
  odd: (t, u, x) => x % 2 === 1,
  even: (t, u, x) => x % 2 === 0,
  gt: (t, u, x, n) => x > n,
  lt: (t, u, x, n) => x < n,
};
const TWO_DIGIT = Array.from({ length: 90 }, (_, i) => i + 10);
const holds = (cond, x) => CONDITIONS[cond.key.replace('s2.dp.', '')](Math.floor(x / 10), x % 10, x, cond.vars.n);

// Every two-digit number that satisfies all the conditions.
export const solveDigitPuzzle = (conditions) => TWO_DIGIT.filter((x) => conditions.every((c) => holds(c, x)));

export function digitPuzzle(level, seed) {
  const r = rng(seed);
  for (let attempt = 0; attempt < 2000; attempt++) {
    const x = r.int(12, 98);
    const [t, u] = [Math.floor(x / 10), x % 10];
    if (t === u) continue;
    const cond = (name, n) => ({ key: 's2.dp.' + name, vars: n === undefined ? {} : { n } });
    const make = {
      sum: () => cond('sum', t + u),
      diff: () => cond('diff', Math.abs(t - u)),
      side: () => cond(t > u ? 'tensBigger' : 'unitsBigger'),
      parity: () => cond(x % 2 ? 'odd' : 'even'),
      gt: () => cond('gt', r.chance(0.6) ? Math.floor((x - 1) / 10) * 10 : x - r.int(1, 9)),
      lt: () => cond('lt', r.chance(0.6) ? Math.ceil((x + 1) / 10) * 10 : x + r.int(1, 9)),
    };
    const plan = r.pick(level === 1 ? [['sum', 'gt', 'lt'], ['gt', 'lt', 'sum'], ['sum', 'lt'], ['sum', 'gt']]
      : level === 2 ? [['sum', 'diff', 'side'], ['sum', 'diff', 'side'], ['sum', 'diff', 'parity'], ['sum', 'side', 'gt'], ['sum', 'side', 'lt']]
        : [['sum', 'parity', 'gt'], ['sum', 'parity', 'lt'], ['diff', 'parity', 'gt'], ['diff', 'parity', 'lt'], ['diff', 'side', 'gt'], ['diff', 'side', 'lt']]);
    const conditions = plan.map((name) => make[name]());
    if (conditions.some((c) => (c.key === 's2.dp.gt' && c.vars.n < 10) || (c.key === 's2.dp.lt' && c.vars.n > 99))) continue;
    if (solveDigitPuzzle(conditions).length !== 1) continue;
    if (conditions.some((_, i) => solveDigitPuzzle(conditions.filter((c, k) => k !== i)).length === 1)) continue; // no idle clue
    // wrong options: a number for each clue that breaks only that clue, then more of the same kind
    const breaks = (y) => conditions.filter((c) => !holds(c, y)).length;
    const one = conditions.map((c) => r.shuffle(TWO_DIGIT.filter((y) => breaks(y) === 1 && !holds(c, y))));
    const wanted = sideKeeper(r, x);
    const wrong = [];
    const add = (list, strict) => {
      const free = list.filter((y) => !wrong.includes(y));
      const y = free.find(wanted.fits) ?? (strict ? undefined : free[0]);
      if (y === undefined || wrong.length === 3) return;
      wanted.use(y);
      wrong.push(y);
    };
    one.forEach((list) => add(list, true));
    while (wrong.length < 3 && one.flat().some((y) => !wrong.includes(y))) add(r.shuffle(one.flat()), false);
    if (wrong.length < 3) continue;
    const lead = conditions.find((c) => /sum|diff/.test(c.key));
    return {
      id: `g:s2d:${level}:${seed}`,
      sig: 's2d|' + conditions.map((c) => c.key.slice(6) + (c.vars.n ?? '')).join('|'),
      skill: 's2-problems',
      kind: 'mc',
      level,
      type: 'digits',
      conditions,
      ...arrange(r, x, wrong.map((value) => ({ tag: 'constraint', value }))),
      hints: [{ key: 's2.dp.hint', vars: {} }, { key: lead.key.replace('s2.dp.', 's2.dp.try.'), vars: lead.vars }],
      rule: { key: 's2.dp.rule', vars: {} },
      explain: { key: 's2.dp.explain', vars: { x, t, u, s: t + u, d: Math.abs(t - u) } },
    };
  }
  throw new Error(`digitPuzzle: no puzzle found for level ${level}, seed ${seed}`);
}
