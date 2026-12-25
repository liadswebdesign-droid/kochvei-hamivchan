// Stage B "next shape" generators (skill s2-shapes): `fr` a row, `fm` a 3x3 table, `cp` a carpet with a missing piece.
// Pure and DOM-free. Everything drawn is described here as plain JSON tokens and turned into a short list of drawing
// primitives (tilePrims / carpetPrims); components/ShapeFigure.jsx paints those primitives, and raster() samples the
// same primitives, so "do these two options look the same?" is answered from the picture and not from the data.
//
// RELEASED IDS MUST REBUILD THE SAME ITEM FOR EVER: never reorder rng calls or change a family list after release.
//
// Tile tokens (a tile is a 100x100 box). r = clockwise degrees from "up". Positions run clockwise.
//   { k:'turn',  s, r, m, f }          one pointing shape; m=1 is its mirror image
//   { k:'shape', s, f }                one big shape
//   { k:'poly',  v:'poly'|'star', n, f }   n sides / n points
//   { k:'count', s, n, f, r }          n small copies
//   { k:'ring',  e, on:[0..7], cs, cf, cr }  elements at eight places round a circle, optional centre shape
//   { k:'frame', p:0..7, s, f, cs, cf }      an item at one of the eight places inside a square (0 = top left)
//   { k:'nest',  v, or, s, ir, f }     an outer part (turned by `or`) round an inner pointing shape (turned by `ir`)
//   { k:'pair',  o, i, f }             a small shape inside a big one
//   { k:'segs',  v:'lines'|'dots', on:[…] }  a drawing made of separate strokes or dots (overlay items)
// Carpet piece: { k:'piece', pat, x, y, w, h, flip:''|'h'|'v'|'r'|'q', z }  a window on a pattern, in pattern cells.
// Fills: white | dark | stripes | dots. Colour is decoration only (figure.c: one tint for the whole item).
import { rng } from './rng.js';

export const FILLS2 = ['white', 'dark', 'stripes', 'dots'];
export const TINTS = ['violet', 'teal', 'rose', 'blue'];
const FILL3 = ['white', 'dark', 'stripes']; // small shapes: dots would be too fine
const TURNERS = ['arrow', 'flag', 'ell', 'half', 'tridot', 'hand', 'drop', 'moon', 'comb'];
const FILLABLE = ['arrow', 'flag', 'ell', 'drop', 'moon', 'comb'];
const CHIRAL = ['flag', 'ell'];
const SOLIDS = ['circle', 'square', 'triangle', 'diamond', 'cross', 'star', 'heart', 'drop'];
const SMALLS = ['circle', 'square', 'triangle', 'diamond', 'star', 'heart'];
const OUTERS = ['circle', 'square', 'diamond', 'hexagon'];
export const MISTAKES2 = ['one-rule', 'copy', 'direction', 'count', 'shifted', 'mirrored', 'scale'];

// ---- geometry -------------------------------------------------------------------------------------------------------
const r1 = (v) => Math.round(v * 10) / 10 || 0; // coordinates are rounded, so every engine samples the same picture
const mod = (a, n) => ((a % n) + n) % n;
const RAD = Math.PI / 180;
const arc = (cx, cy, R, from, to, n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (from + ((to - from) * i) / n) * RAD;
  return [cx + R * Math.sin(a), cy - R * Math.cos(a)];
});
const regular = (n, R = 1) => arc(0, 0, R, 0, 360 - 360 / n, n - 1);
const starPts = (n, inner) => Array.from({ length: 2 * n }, (_, i) => {
  const a = (180 / n) * i * RAD;
  const R = i % 2 ? inner : 1;
  return [R * Math.sin(a), -R * Math.cos(a)];
});

// Closed outlines in a unit box, pointing up.
const OUTLINE = {
  square: [[-0.84, -0.84], [0.84, -0.84], [0.84, 0.84], [-0.84, 0.84]],
  triangle: [[0, -0.95], [0.95, 0.78], [-0.95, 0.78]],
  diamond: [[0, -1.05], [0.8, 0], [0, 1.05], [-0.8, 0]],
  cross: [[-0.33, -0.95], [0.33, -0.95], [0.33, -0.33], [0.95, -0.33], [0.95, 0.33], [0.33, 0.33], [0.33, 0.95], [-0.33, 0.95], [-0.33, 0.33], [-0.95, 0.33], [-0.95, -0.33], [-0.33, -0.33]],
  hexagon: regular(6),
  star: starPts(5, 0.44),
  heart: Array.from({ length: 30 }, (_, i) => {
    const a = (i * 12 * Math.PI) / 180;
    return [Math.sin(a) ** 3 * 0.98, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16.5 - 0.1];
  }),
  drop: [[0, -1.05], ...arc(0, 0.33, 0.67, 62, 298, 16)],
  arrow: [[0, -1], [0.8, -0.14], [0.3, -0.14], [0.3, 1], [-0.3, 1], [-0.3, -0.14], [-0.8, -0.14]],
  ell: [[-0.6, -1], [-0.1, -1], [-0.1, 0.5], [0.66, 0.5], [0.66, 1], [-0.6, 1]],
  comb: [[-0.9, -0.75], [-0.52, -0.75], [-0.52, 0.1], [-0.19, 0.1], [-0.19, -0.75], [0.19, -0.75], [0.19, 0.1], [0.52, 0.1], [0.52, -0.75], [0.9, -0.75], [0.9, 0.75], [-0.9, 0.75]],
  // a crescent open upwards: the lower arc of a big circle, back along a smaller one
  moon: [...arc(0, -0.05, 0.98, 57, 303, 20), ...arc(0, -0.52, 0.83, 267, 93, 14)],
};

// One shape as primitives. x, y = centre, k = radius, w = line weight, p = part name (for the rule player).
//   polygon { t:'p', d:[[x,y]…], f, w } · circle { t:'c', x, y, r, f, w } · thick line { t:'l', d:[[x,y]…], w }
function shapePrims(s, { f = 'white', r = 0, m = 0, x = 50, y = 50, k = 36, w = 4, h = 8, p = 'a' }) {
  const cos = Math.cos(r * RAD);
  const sin = Math.sin(r * RAD);
  const at = ([a, b]) => {
    const u = m ? -a : a;
    return [r1(x + k * (u * cos - b * sin)), r1(y + k * (u * sin + b * cos))];
  };
  const poly = (pts, fill) => ({ t: 'p', d: pts.map(at), f: fill, w, h, p });
  const circ = (a, b, R, fill, sw = w) => { const [cx, cy] = at([a, b]); return { t: 'c', x: cx, y: cy, r: r1(R * k), f: fill, w: sw, h, p }; };
  const line = (pts, sw) => ({ t: 'l', d: pts.map(at), w: sw, p });
  switch (s) {
    case 'circle': return [circ(0, 0, 0.94, f)];
    case 'half': return [circ(0, 0, 0.96, 'white'), poly(arc(0, 0, 0.96, -90, 90, 16), 'dark')];
    case 'hand': return [circ(0, 0, 0.98, 'white'), line([[0, 0.1], [0, -0.6]], r1(k * 0.24)), circ(0, 0.1, 0.2, 'dark', 0)];
    case 'tridot': return [poly([[0, -1.05], [0.88, 0.85], [-0.88, 0.85]], 'white'), circ(0, -0.28, 0.2, 'dark', 0)];
    case 'flag': return [line([[-0.4, -1], [-0.4, 1]], r1(k * 0.17)), poly([[-0.4, -1], [0.85, -0.48], [-0.4, 0.04]], f)];
    default: return [poly(OUTLINE[s], f)];
  }
}

const COUNT_AT = {
  1: [[50, 50]],
  2: [[33, 50], [67, 50]],
  3: [[50, 31], [32, 66], [68, 66]],
  4: [[32, 32], [68, 32], [32, 68], [68, 68]],
  5: [[24, 24], [76, 24], [50, 50], [24, 76], [76, 76]],
  6: [[20, 33], [50, 33], [80, 33], [20, 67], [50, 67], [80, 67]],
  7: [[35, 20], [65, 20], [20, 50], [50, 50], [80, 50], [35, 80], [65, 80]],
};
// Eight places on the inner side of a square, clockwise from the top left corner.
export const FRAME_AT = [[21, 21], [50, 21], [79, 21], [79, 50], [79, 79], [50, 79], [21, 79], [21, 50]];
// The strokes of an overlay drawing.
const SEG = [
  [[14, 14], [86, 14]], [[86, 14], [86, 86]], [[86, 86], [14, 86]], [[14, 86], [14, 14]], // sides
  [[14, 14], [86, 86]], [[86, 14], [14, 86]], [[50, 14], [50, 86]], [[14, 50], [86, 50]], // diagonals, middle lines
]; // 8 = a circle in the middle

export function tilePrims(tok) {
  switch (tok.k) {
    case 'turn': return shapePrims(tok.s, { f: tok.f, r: tok.r, m: tok.m, k: 40 });
    case 'shape': return shapePrims(tok.s, { f: tok.f, k: 38 });
    case 'poly': {
      const pts = (tok.v === 'star' ? starPts(tok.n, 0.42) : regular(tok.n)).map(([a, b]) => [r1(50 + 41 * a), r1(50 + 41 * b)]);
      const corners = tok.v === 'star' ? [] : pts.map(([x, y]) => ({ t: 'c', x, y, r: 5, f: 'ink', w: 0, p: 'a' }));
      return [{ t: 'p', d: pts, f: tok.f, w: 4, h: 8, p: 'a' }, ...corners];
    }
    case 'count': return COUNT_AT[tok.n].flatMap(([x, y], i) => shapePrims(tok.s, { f: tok.f, r: tok.r || 0, x, y, k: tok.r === undefined ? 12.5 : 14, w: 3, h: 5.5, p: 'a' }).map((q) => ({ ...q, e: i })));
    case 'ring': {
      const out = [];
      if (tok.e === 'sector') {
        out.push({ t: 'c', x: 50, y: 50, r: 42, f: 'white', w: 3.5, p: 'z' });
        for (const q of tok.on) out.push({ t: 'p', d: [[50, 50], ...arc(50, 50, 42, q * 45, q * 45 + 45, 6)].map(([x, y]) => [r1(x), r1(y)]), f: 'dark', w: 2, p: 'a', e: q });
        for (let q = 0; q < 4; q++) out.push({ t: 'l', d: arc(50, 50, 42, q * 45, q * 45 + 180, 1).map(([x, y]) => [r1(x), r1(y)]), w: 1.6, p: 'z' });
        return out;
      }
      if (tok.e === 'dot') out.push({ t: 'c', x: 50, y: 50, r: 37, f: null, w: 2, p: 'z' });
      for (const q of tok.on) {
        const [a, b] = [Math.sin(q * 45 * RAD), -Math.cos(q * 45 * RAD)];
        const pt = (R) => [r1(50 + R * a), r1(50 + R * b)];
        if (tok.e === 'dot') out.push({ t: 'c', x: pt(37)[0], y: pt(37)[1], r: 9, f: 'dark', w: 2.5, p: 'a', e: q });
        else if (tok.e === 'spoke') out.push({ t: 'l', d: [pt(9), pt(43)], w: 7, p: 'a', e: q });
        else {
          const el = arc(0, 0, 1, 0, 345, 23).map(([u, v]) => [7.5 * u, 12 * v]);
          const c = Math.cos(q * 45 * RAD);
          const s = Math.sin(q * 45 * RAD);
          out.push({ t: 'p', d: el.map(([u, v]) => [r1(pt(32)[0] + u * c - v * s), r1(pt(32)[1] + u * s + v * c)]), f: 'dark', w: 2.5, p: 'a', e: q });
        }
      }
      if (tok.cs) out.push(...shapePrims(tok.cs, { f: tok.cf, r: tok.cr || 0, k: 16.5, w: 3.5, h: 6, p: 'b' }));
      else out.push({ t: 'c', x: 50, y: 50, r: tok.e === 'dot' ? 4 : 9, f: 'ink', w: 0, p: 'z' });
      return out;
    }
    case 'frame': {
      const [x, y] = FRAME_AT[tok.p];
      const box = { t: 'p', d: [[7, 7], [93, 7], [93, 93], [7, 93]], f: 'white', w: 3.5, p: 'z' };
      const grid = tok.cs ? [] : [35.7, 64.3].flatMap((v) => [{ t: 'l', d: [[v, 7], [v, 93]], w: 1.6, p: 'z' }, { t: 'l', d: [[7, v], [93, v]], w: 1.6, p: 'z' }]);
      const centre = tok.cs ? shapePrims(tok.cs, { f: tok.cf, k: 17, w: 3.5, h: 6, p: 'b' }) : [];
      return [box, ...grid, ...centre, ...shapePrims(tok.s, { f: tok.f, x, y, k: 12.5, w: 3, h: 5, p: 'm' })];
    }
    case 'nest': {
      const turn = ([a, b]) => {
        const c = Math.cos(tok.or * RAD);
        const s = Math.sin(tok.or * RAD);
        return [r1(50 + a * c - b * s), r1(50 + a * s + b * c)];
      };
      const inner = shapePrims(tok.s, { f: tok.f, r: tok.ir, k: 21, w: 3.5, h: 6, p: 'b' });
      if (tok.v === 'ball') {
        const [x, y] = turn([0, -36]);
        return [{ t: 'c', x: 50, y: 50, r: 45, f: 'white', w: 3.5, p: 'z' }, { t: 'c', x, y, r: 7.5, f: 'dark', w: 2, p: 'a' }, ...inner];
      }
      const c = [[-39, -39], [39, -39], [39, 39], [-39, 39]].map(turn);
      if (tok.v === 'bar') return [{ t: 'p', d: c, f: 'white', w: 3.5, p: 'a' }, { t: 'l', d: [c[0], c[1]], w: 11, p: 'a' }, ...inner];
      return [{ t: 'l', d: [c[1], c[2], c[3], c[0]], w: 7, p: 'a' }, ...inner]; // 'gate': one side is open
    }
    case 'pair': return [...shapePrims(tok.o, { k: tok.o === 'square' ? 47 : 45, p: 'a' }), ...shapePrims(tok.i, { f: tok.f, k: 19.5, w: 3.5, h: 6, p: 'b' })];
    case 'segs':
      if (tok.v === 'dots') {
        return [{ t: 'p', d: [[7, 7], [93, 7], [93, 93], [7, 93]], f: 'white', w: 2.5, p: 'z' },
          ...tok.on.map((q) => ({ t: 'c', x: 23 + 27 * (q % 3), y: 23 + 27 * Math.floor(q / 3), r: 9.5, f: 'dark', w: 2, p: 'a', e: q }))];
      }
      return tok.on.map((q) => (q === 8 ? { t: 'c', x: 50, y: 50, r: 21, f: null, w: 5.5, p: 'a', e: q } : { t: 'l', d: SEG[q], w: 5.5, p: 'a', e: q }));
    default: throw new Error('bad tile ' + tok.k);
  }
}

// ---- carpets --------------------------------------------------------------------------------------------------------
// A pattern covers the whole plane; one cell is U x U units. `[list, a, b]` = the value at column i, row j is
// list[(a*i + b*j) mod length].
//   { t:'bands', a:'h'|'v'|'u'|'d', q:[[fill, width]…] }   straight stripes ('u' rises to the right, 'd' falls)
//   { t:'zig', q }                                         zigzag stripes
//   { t:'cells', s, f, r, line }                           a grid of small shapes
//   { t:'lattice', s, f }                                  crossing lines with a shape in every diamond
//   { t:'arcs', o, w }                                     two quarter circles in every cell: winding lines
//   { t:'scales', f }                                      fish scales
export const U = 20;
export const valueAt = (spec, i, j) => spec[0][mod(spec[1] * i + spec[2] * j, spec[0].length)];

export function carpetPrims(pat, x0, y0, x1, y1) {
  const out = [];
  const [X0, Y0, X1, Y1] = [x0 * U, y0 * U, x1 * U, y1 * U];
  if (pat.t === 'bands' || pat.t === 'zig') {
    const period = pat.q.reduce((s, [, w]) => s + w, 0);
    const range = { h: [y0, y1], v: [x0, x1], u: [x0 + y0, x1 + y1], d: [x0 - y1, x1 - y0] }[pat.a] || [y0 - 1, y1];
    for (let n = Math.floor(range[0] / period); n * period < range[1]; n++) {
      let s = n * period;
      for (const [f, w] of pat.q) {
        const a = r1(s * U);
        const b = r1((s + w) * U);
        s += w;
        if (f === 'white') continue;
        let d;
        if (pat.a === 'h') d = [[X0, a], [X1, a], [X1, b], [X0, b]];
        else if (pat.a === 'v') d = [[a, Y0], [b, Y0], [b, Y1], [a, Y1]];
        else if (pat.a === 'u') d = [[a - Y0, Y0], [b - Y0, Y0], [b - Y1, Y1], [a - Y1, Y1]];
        else if (pat.a === 'd') d = [[a + Y0, Y0], [b + Y0, Y0], [b + Y1, Y1], [a + Y1, Y1]];
        else {
          const xs = Array.from({ length: Math.ceil(x1) - Math.floor(x0) + 1 }, (_, i) => Math.floor(x0) + i);
          const z = (x) => (mod(x, 2) ? 0 : U);
          d = [...xs.map((x) => [x * U, a + z(x)]), ...xs.slice().reverse().map((x) => [x * U, b + z(x)])];
        }
        out.push({ t: 'p', d: d.map(([x, y]) => [r1(x), r1(y)]), f, w: 1.4, h: 4.4, hv: pat.a === 'u' || pat.a === 'd' });
      }
    }
    return out;
  }
  const put = (s, f, r, cx, cy, k) => out.push(...shapePrims(s, { f, r, x: cx * U, y: cy * U, k, w: 1.6, h: 3.2 }));
  if (pat.t === 'cells') {
    if (pat.line) {
      for (let x = Math.ceil(x0); x <= x1; x++) out.push({ t: 'l', d: [[x * U, Y0], [x * U, Y1]], w: 0.8 });
      for (let y = Math.ceil(y0); y <= y1; y++) out.push({ t: 'l', d: [[X0, y * U], [X1, y * U]], w: 0.8 });
    }
    for (let j = Math.floor(y0); j < y1; j++) for (let i = Math.floor(x0); i < x1; i++) put(valueAt(pat.s, i, j), valueAt(pat.f, i, j), valueAt(pat.r, i, j), i + 0.5, j + 0.5, 7.4);
    return out;
  }
  if (pat.t === 'lattice') {
    for (let s = Math.floor((x0 + y0) / 2) * 2; s <= x1 + y1; s += 2) out.push({ t: 'l', d: [[s * U - Y0, Y0], [s * U - Y1, Y1]], w: 2.4 });
    for (let s = Math.floor((x0 - y1) / 2) * 2; s <= x1 - y0; s += 2) out.push({ t: 'l', d: [[s * U + Y0, Y0], [s * U + Y1, Y1]], w: 2.4 });
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      if (mod(x + y, 2)) put(valueAt(pat.s, (x + y - 1) / 2, (x - y - 1) / 2), valueAt(pat.f, (x + y - 1) / 2, (x - y - 1) / 2), 0, x, y, 7.4);
    }
    return out;
  }
  if (pat.t === 'arcs') {
    for (let j = Math.floor(y0); j < y1; j++) for (let i = Math.floor(x0); i < x1; i++) {
      const o = valueAt(pat.o, i, j);
      const ends = o ? [[i + 1, j, 180], [i, j + 1, 0]] : [[i, j, 90], [i + 1, j + 1, 270]];
      for (const [cx, cy, from] of ends) out.push({ t: 'l', d: arc(cx * U, cy * U, U / 2, from, from + 90, 7).map(([x, y]) => [r1(x), r1(y)]), w: pat.w });
    }
    return out;
  }
  // scales: every row of discs covers the upper half of the row below it
  for (let j = Math.ceil(y1 * 2) + 1; j >= Math.floor(y0 * 2) - 1; j--) for (let i = Math.floor(x0) - 1; i <= x1 + 1; i++) {
    out.push({ t: 'c', x: (i + mod(j, 2) / 2) * U, y: (j * U) / 2, r: U / 2, f: valueAt(pat.f, i, j), w: 1.6, h: 3.6 });
  }
  return out;
}

// Where a point of the finished piece (0..w, 0..h cells) lies in the pattern.
export function pieceToPattern(p, u, v) {
  let a = u;
  let b = v;
  if (p.flip === 'h' || p.flip === 'r') a = p.w - a;
  if (p.flip === 'v' || p.flip === 'r') b = p.h - b;
  if (p.flip === 'q') [a, b] = [b, p.h - a]; // a quarter turn (square pieces only)
  if (p.z !== 1) { a = p.w / 2 + (a - p.w / 2) / p.z; b = p.h / 2 + (b - p.h / 2) / p.z; }
  return [p.x + a, p.y + b];
}
// The part of the pattern the piece shows: [x0, y0, x1, y1].
export function pieceWindow(p) {
  const [a, b] = pieceToPattern(p, 0, 0);
  const [c, d] = pieceToPattern(p, p.w, p.h);
  return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)];
}

// ---- the picture as samples -------------------------------------------------------------------------------------------
// Ink classes: 0 white, 1 dark, 2 stripes, 3 dots, 4 line.
const INK = { white: 0, dark: 1, stripes: 2, dots: 3, ink: 4 };
function box(q) {
  if (q.b) return q.b;
  const g = (q.w || 0) / 2;
  if (q.t === 'c') return (q.b = [q.x - q.r - g, q.y - q.r - g, q.x + q.r + g, q.y + q.r + g]);
  const xs = q.d.map((v) => v[0]);
  const ys = q.d.map((v) => v[1]);
  return (q.b = [Math.min(...xs) - g, Math.min(...ys) - g, Math.max(...xs) + g, Math.max(...ys) + g]);
}
function nearSeg(x, y, p, q, g) {
  const ax = p[0];
  const ay = p[1];
  const dx = q[0] - ax;
  const dy = q[1] - ay;
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0;
  const ex = x - ax - t * dx;
  const ey = y - ay - t * dy;
  return ex * ex + ey * ey <= g * g;
}
function hit(q, x, y) {
  const b = box(q);
  if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return -1;
  const g = (q.w || 0) / 2;
  if (q.t === 'c') {
    const d2 = (x - q.x) ** 2 + (y - q.y) ** 2;
    if (d2 > (q.r + g) ** 2) return -1;
    if (g && d2 >= (q.r - g) ** 2) return 4;
    return q.f ? INK[q.f] : -1;
  }
  const n = q.d.length;
  const d = q.d;
  if (g) for (let i = 0; i < (q.t === 'l' ? n - 1 : n); i++) if (nearSeg(x, y, d[i], d[(i + 1) % n], g)) return 4;
  if (q.t === 'l') return -1;
  let inside = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const yi = d[i][1];
    const yj = d[j][1];
    if (yi > y !== yj > y && x < ((d[j][0] - d[i][0]) * (y - yi)) / (yj - yi) + d[i][0]) inside = !inside;
  }
  return inside && q.f ? INK[q.f] : -1;
}
// inkOf(prims) → (x, y) => ink class of the topmost primitive there. The primitives are sorted into 25x25 squares first.
export function inkOf(prims) {
  const squares = new Map();
  for (let i = prims.length - 1; i >= 0; i--) {
    const [x0, y0, x1, y1] = box(prims[i]).map((v) => Math.floor(v / 25));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const key = x * 1000 + y;
      if (squares.has(key)) squares.get(key).push(prims[i]);
      else squares.set(key, [prims[i]]);
    }
  }
  return (x, y) => {
    const near = squares.get(Math.floor(x / 25) * 1000 + Math.floor(y / 25));
    if (near) for (let i = 0; i < near.length; i++) {
      const h = hit(near[i], x, y);
      if (h >= 0) return h;
    }
    return 0;
  };
}
// (u, v) in cells from the top left corner of a finished piece → ink class.
export function pieceInk(p) {
  const ink = inkOf(carpetPrims(p.pat, ...pieceWindow(p)));
  return (u, v) => {
    const [x, y] = pieceToPattern(p, u, v);
    return ink(x * U, y * U);
  };
}
// A tile or a piece as a small picture of ink classes (tile 25x25, piece 9 samples per cell).
export function raster(tok) {
  const out = [];
  if (tok.k === 'piece') {
    const ink = pieceInk(tok);
    for (let v = 0.05; v < tok.h; v += 0.11) for (let u = 0.05; u < tok.w; u += 0.11) out.push(ink(u, v));
  } else {
    const ink = inkOf(tilePrims(tok));
    for (let y = 2.05; y < 100; y += 4) for (let x = 2.05; x < 100; x += 4) out.push(ink(x, y));
  }
  return out;
}
const diffOf = (a, b) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0) / a.length;
// The share of the picture in which two options differ (0 = they draw the same picture).
export const pictureDiff = (a, b) => diffOf(raster(a), raster(b));
const MIN_TILE = 0.02;

// ---- building an item ---------------------------------------------------------------------------------------------------
// `wanted` and `spare` are [mistake tag, token] lists. Takes the first three that look different from the answer and from
// each other; null when there are not enough (the caller draws again).
// `near` = rasters no wrong option may resemble.
function finish(r, code, level, seed, type, ans, wanted, spare, min, figure, fam, vars, general, near = []) {
  const chosen = [{ tag: null, tok: ans, px: raster(ans) }];
  for (const [tag, tok] of [...wanted, ...r.shuffle(spare)]) {
    if (chosen.length === 4) break;
    if (!tok) continue;
    const px = raster(tok);
    if (chosen.every((c) => diffOf(c.px, px) >= min) && near.every((n) => diffOf(n, px) >= min / 2)) chosen.push({ tag, tok, px });
  }
  if (chosen.length < 4) return null;
  const mixed = r.shuffle(chosen);
  return {
    id: `g:${code}:${level}:${seed}`,
    skill: 's2-shapes',
    kind: 'mc',
    level,
    type,
    figure: { ...figure, c: r.pick(TINTS) },
    options: mixed.map((c) => c.tok),
    answer: mixed.findIndex((c) => c.tag === null),
    mistakes: mixed.map((c) => c.tag),
    hints: [{ key: 's2.shape.hint.' + general, vars: {} }, { key: 's2.shape.hint.' + fam.split('.')[0], vars }],
    rule: { key: 's2.shape.rule.' + fam, vars },
    explain: { key: 's2.shape.why.' + fam.split('.')[0], vars },
    sig: JSON.stringify(figure),
  };
}
function make(code, level, seed, families, build) {
  const r = rng(seed);
  for (let attempt = 0; attempt < 100; attempt++) {
    const item = build(r, r.pick(families[level]));
    if (item) return item;
  }
  throw new Error(`${code}:${level}:${seed}: no valid item`);
}
// `tok` with the listed features taken from another tile: "one rule right, the other forgotten".
const mix = (tok, from, keys) => ({ ...tok, ...Object.fromEntries(keys.map((k) => [k, from[k]])) });
const some = (r, list, n) => r.shuffle(list).slice(0, n);
const deg = (v) => mod(v, 360);
const cw = (d) => (d > 0 ? '.cw' : '.ccw');
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ---- fr: a row, left to right ---------------------------------------------------------------------------------------------
// Each family returns at(i, j): the tile after i steps of the first rule and j steps of the second one.
const ROW = {
  turn(r, L, level) {
    const s = r.pick(TURNERS);
    const d = r.pick([90, 90, 45]) * r.pick([1, -1]);
    const r0 = r.int(0, 3) * 90;
    const f = FILLABLE.includes(s) ? r.pick(FILL3) : 'white';
    return { at: (i) => ({ k: 'turn', s, r: deg(r0 + d * i), m: 0, f }), fam: (Math.abs(d) === 90 ? 'turn90' : 'turn45') + cw(d), mirror: CHIRAL.includes(s) };
  },
  sides(r) {
    const v = r.pick(['poly', 'star']);
    const f = r.pick(FILLS2);
    const [n0, d] = r.pick([[3, 1], [8, -1], [7, -1]]);
    return { L: 4, at: (i) => (n0 + d * i >= 3 && n0 + d * i <= 9 ? { k: 'poly', v, n: n0 + d * i, f } : null), fam: (v === 'star' ? 'points' : 'sides') + (d > 0 ? '.up' : '.down'), vars: { a: n0 + d * 3, b: n0 + d * 4 } };
  },
  add(r, L) {
    const e = r.pick(['dot', 'spoke', 'petal', 'sector']);
    const p0 = r.int(0, 7);
    const d = r.pick([1, -1]);
    const n0 = r.int(1, L === 4 ? 2 : 1);
    const on = (n, a = p0) => range(n).map((i) => mod(a + d * i, 8)).sort((x, y) => x - y);
    const at = (i) => ({ k: 'ring', e, on: on(n0 + i) });
    // the right number, but the new one was added on the other side
    return { at, fam: 'add' + cw(d), vars: { a: n0 + L - 1, b: n0 + L }, extra: [['direction', { k: 'ring', e, on: on(n0 + L, p0 - d) }]] };
  },
  move(r) {
    const s = r.pick(SMALLS);
    const f = r.pick(FILL3);
    const p0 = r.int(0, 7);
    const d = r.pick([1, 2]) * r.pick([1, -1]);
    return { at: (i) => ({ k: 'frame', p: mod(p0 + d * i, 8), s, f }), fam: 'move' + Math.abs(d) + cw(d) };
  },
  repeat(r, L) {
    const n = L === 5 ? r.pick([2, 3]) : 2;
    const s = some(r, SOLIDS, n);
    const f = some(r, FILLS2, n);
    const at = (i, j = i) => ({ k: 'shape', s: s[mod(i, n)], f: f[mod(j, n)] });
    return { at, fam: 'repeat', vars: { n }, extra: [['one-rule', at(L, L - 1)], ['one-rule', at(L - 1, L)]], noBack: true };
  },
  count(r, L) {
    const s = r.pick(SMALLS);
    const f = r.pick(FILL3);
    const [n0, d] = L === 5 ? [1, 1] : r.pick([[1, 1], [2, 1], [6, -1], [7, -1]]);
    return { at: (i) => (COUNT_AT[n0 + d * i] ? { k: 'count', s, n: n0 + d * i, f } : null), fam: 'count' + (d > 0 ? '.up' : '.down'), vars: { a: n0 + d * (L - 1), b: n0 + d * L } };
  },
  // two rules, easy pairs
  turnFill(r) {
    const s = r.pick(FILLABLE);
    const d = r.pick([90, 90, 45]) * r.pick([1, -1]);
    const r0 = r.int(0, 3) * 90;
    const f = some(r, FILLS2, 2);
    return { at: (i, j) => ({ k: 'turn', s, r: deg(r0 + d * i), m: 0, f: f[mod(j, 2)] }), fam: 'turnFill' };
  },
  sidesFill(r) {
    const v = r.pick(['poly', 'star']);
    const f = some(r, FILLS2, 2);
    const [n0, d] = r.pick([[3, 1], [8, -1], [7, -1]]);
    return { L: 4, at: (i, j) => (n0 + d * i >= 3 ? { k: 'poly', v, n: n0 + d * i, f: f[mod(j, 2)] } : null), fam: v === 'star' ? 'pointsFill' : 'sidesFill', vars: { a: n0 + d * 3, b: n0 + d * 4 } };
  },
  countShape(r, L) {
    const s = some(r, SMALLS, 2);
    const f = r.pick(FILL3);
    const [n0, d] = L === 5 ? [1, 1] : r.pick([[1, 1], [2, 1], [6, -1]]);
    return { at: (i, j) => (COUNT_AT[n0 + d * i] ? { k: 'count', s: s[mod(j, 2)], n: n0 + d * i, f } : null), fam: 'countShape', vars: { a: n0 + d * (L - 1), b: n0 + d * L } };
  },
  addCentre(r, L) {
    const e = r.pick(['dot', 'petal']);
    const p0 = r.int(0, 7);
    const d = r.pick([1, -1]);
    const byShape = r.chance(0.5);
    const s = some(r, SMALLS, 2);
    const f = some(r, FILLS2, 2);
    const at = (i, j) => ({ k: 'ring', e, on: range(1 + i).map((q) => mod(p0 + d * q, 8)).sort((x, y) => x - y), cs: byShape ? s[mod(j, 2)] : s[0], cf: byShape ? f[0] : f[mod(j, 2)] });
    return { at, fam: 'addCentre', vars: { a: L, b: L + 1 } };
  },
  moveFill(r) {
    const s = some(r, SMALLS, 2);
    const f = some(r, FILL3, 2);
    const p0 = r.int(0, 7);
    const d = r.pick([1, 2]) * r.pick([1, -1]);
    return { at: (i, j) => ({ k: 'frame', p: mod(p0 + d * i, 8), s: s[mod(j, 2)], f: f[mod(j, 2)] }), fam: 'moveFill' };
  },
  // two rules with different periods, or two parts turning in opposite directions
  turnCycle(r) {
    const s = r.pick(FILLABLE);
    const d = 90 * r.pick([1, -1]);
    const r0 = r.int(0, 3) * 90;
    const f = some(r, FILLS2, 3);
    return { at: (i, j) => ({ k: 'turn', s, r: deg(r0 + d * i), m: 0, f: f[mod(j, 3)] }), fam: 'turnCycle', next: true };
  },
  moveCycle(r) {
    const s = some(r, SMALLS, 3);
    const f = some(r, FILLS2, 3);
    const p0 = r.int(0, 7);
    const d = r.pick([1, 2]) * r.pick([1, -1]);
    return { at: (i, j) => ({ k: 'frame', p: mod(p0 + d * i, 8), s: 'circle', f: 'dark', cs: s[mod(j, 3)], cf: f[mod(j, 3)] }), fam: 'moveCycle', next: true };
  },
  countCycle(r, L) {
    const s = some(r, SMALLS, 3);
    const f = r.pick(FILL3);
    return { at: (i, j) => (COUNT_AT[1 + i] ? { k: 'count', s: s[mod(j, 3)], n: 1 + i, f } : null), fam: 'countCycle', vars: { a: L, b: L + 1 }, next: true };
  },
  counter(r) {
    const v = r.pick(['ball', 'bar', 'gate']);
    const s = r.pick(['arrow', 'drop', 'flag', 'half']);
    const f = s === 'half' ? 'white' : r.pick(['white', 'dark']);
    const d = r.pick([1, -1]);
    const slow = r.pick([45, 90]); // the inner part turns by a quarter or by half of that
    const [a, b] = [r.int(0, 3) * 90, r.int(0, 3) * 90];
    return { at: (i, j) => ({ k: 'nest', v, or: deg(a + 90 * d * i), s, ir: deg(b - slow * d * j), f }), fam: slow === 90 ? 'counter' : 'counterSlow', next: true };
  },
  addTurn(r, L) {
    const e = r.pick(['dot', 'petal']);
    const p0 = r.int(0, 7);
    const d = r.pick([1, -1]);
    const cs = r.pick(['arrow', 'drop', 'half']);
    const cf = cs === 'half' ? 'white' : r.pick(['white', 'dark']);
    const b = r.int(0, 3) * 90;
    const turn = 90 * r.pick([1, -1]);
    const at = (i, j) => ({ k: 'ring', e, on: range(1 + i).map((q) => mod(p0 + d * q, 8)).sort((x, y) => x - y), cs, cf, cr: deg(b + turn * j) });
    return { at, fam: 'addTurn', vars: { a: L, b: L + 1 }, next: true };
  },
};
const ROW_FAMILIES = {
  1: ['turn', 'turn', 'sides', 'add', 'move', 'repeat', 'count'],
  2: ['turnFill', 'turnFill', 'sidesFill', 'countShape', 'addCentre', 'moveFill'],
  3: ['turnCycle', 'moveCycle', 'countCycle', 'counter', 'counter', 'addTurn'],
};

export function shapeRow(level, seed) {
  return make('fr', level, seed, ROW_FAMILIES, (r, name) => {
    const len = level === 3 ? 5 : r.int(4, 5);
    const F = ROW[name](r, len, level);
    const L = F.L || len;
    const { at } = F;
    const cells = range(L).map((i) => at(i, i));
    const ans = at(L, L);
    let wanted;
    let spare = [];
    if (level === 1) {
      const steps = r.shuffle([['copy', at(L - 1, L - 1)], ['count', at(L + 1, L + 1)], ...(F.noBack ? [] : [['direction', at(L - 2, L - 2)]])]);
      // mirror image of the right tile: only for shapes whose mirror image is not one of their turns
      wanted = [...(F.mirror && r.chance(0.5) ? [['mirrored', { ...ans, m: 1 }]] : []), ...(F.extra || []), ...steps];
      if (F.fam.startsWith('sides') || F.fam.startsWith('points') || F.fam.startsWith('count')) spare = [['count', at(L + 2, L + 2)], ['direction', at(L - 3, L - 3)]];
    } else {
      wanted = [['one-rule', at(L, L - 1)], ['one-rule', at(L - 1, L)]];
      const third = [['copy', at(L - 1, L - 1)]];
      if (F.next) third.push(['one-rule', at(L, L + 1)]);
      third.push(['direction', at(L - 2, L)], ['count', at(L + 1, L)]);
      if (r.chance(0.6)) wanted.push(third.shift());
      spare = third;
    }
    return finish(r, 'fr', level, seed, 'row', ans, wanted, spare, MIN_TILE, { k: 'row', cells: [...cells, null], gap: L }, F.fam, F.vars || {}, 'row');
  });
}

// ---- fm: a 3x3 table ----------------------------------------------------------------------------------------------------------
// Each family returns at(i, j) (row i, column j; also outside 0..2 where that makes sense), `groups` = the features that
// change by each of its rules, and `over` = tiles one step too far.
const latin = (r) => { const b = r.pick([1, 2]); const c = r.int(0, 2); return (i, j) => mod(i + b * j + c, 3); };
const latinPair = (r) => { const [b, c, e] = [r.pick([1, 2]), r.int(0, 2), r.int(0, 2)]; return [(i, j) => mod(i + b * j + c, 3), (i, j) => mod(i + (3 - b) * j + e, 3)]; };
const TABLE = {
  countRow(r) {
    const s = some(r, SMALLS, 3);
    const f = r.pick(FILL3);
    const n0 = r.int(1, 3);
    return { at: (i, j) => (COUNT_AT[n0 + j] && s[i] ? { k: 'count', s: s[i], n: n0 + j, f } : null), groups: [['n'], ['s']], fam: 'countRow' };
  },
  countStart(r) { // every row starts one higher
    const s = r.pick(SMALLS);
    const f = r.pick(FILL3);
    return { at: (i, j) => (COUNT_AT[1 + i + j] ? { k: 'count', s, n: 1 + i + j, f } : null), groups: [['n']], fam: 'countRow' };
  },
  once(r) {
    const L = latin(r);
    const s = some(r, SOLIDS, 3);
    const f = some(r, FILLS2, 3);
    return { at: (i, j) => ({ k: 'shape', s: s[L(i, j)], f: f[L(i, j)] }), groups: [['f'], ['s']], fam: 'once' };
  },
  turnRow(r) {
    const s = some(r, TURNERS, 3);
    const d = r.pick([90, 90, 45]) * r.pick([1, -1]);
    const r0 = range(3).map(() => r.int(0, 3) * 90);
    const f = r.pick(FILL3);
    return { at: (i, j) => (s[i] ? { k: 'turn', s: s[i], r: deg(r0[i] + d * j), m: 0, f: FILLABLE.includes(s[i]) ? f : 'white' } : null), groups: [['r']], fam: Math.abs(d) === 90 ? 'turnRow90' : 'turnRow45' };
  },
  sidesRow(r) {
    const v = r.pick(['poly', 'star']);
    const f = some(r, FILLS2, 3);
    const n0 = r.int(3, 4);
    return { at: (i, j) => (f[i] ? { k: 'poly', v, n: n0 + j, f: f[i] } : null), groups: [['n'], ['f']], fam: v === 'star' ? 'pointsRow' : 'sidesRow' };
  },
  addRow(r) {
    const e = r.pick(['dot', 'spoke', 'petal', 'sector']);
    const d = r.pick([1, -1]);
    const p0 = some(r, range(8), 3);
    const at = (i, j) => (p0[i] === undefined ? null : { k: 'ring', e, on: range(1 + j).map((q) => mod(p0[i] + d * q, 8)).sort((x, y) => x - y) });
    return { at, groups: [['on']], fam: 'addRow', extra: [['direction', { k: 'ring', e, on: range(3).map((q) => mod(p0[2] - d * q, 8)).sort((x, y) => x - y) }]] };
  },
  // two rules, or an overlay
  countOnce(r) {
    const s = some(r, SMALLS, 3);
    const L = latin(r);
    const f = r.pick(FILL3);
    const n0 = r.int(1, 3);
    return { at: (i, j) => (COUNT_AT[n0 + j] ? { k: 'count', s: s[L(i, j)], n: n0 + j, f } : null), groups: [['n'], ['s']], fam: 'countOnce' };
  },
  onceTwice(r) {
    const [A, B] = latinPair(r);
    const s = some(r, SOLIDS, 3);
    const f = some(r, FILLS2, 3);
    return { at: (i, j) => ({ k: 'shape', s: s[A(i, j)], f: f[B(i, j)] }), groups: [['s'], ['f']], fam: 'onceTwice' };
  },
  turnOnce(r) {
    const s = r.pick(FILLABLE);
    const d = 90 * r.pick([1, -1]);
    const r0 = r.int(0, 3) * 90;
    const down = 90 * r.pick([0, 1]);
    const L = latin(r);
    const f = some(r, FILLS2, 3);
    return { at: (i, j) => ({ k: 'turn', s, r: deg(r0 + d * j + down * i), m: 0, f: f[L(i, j)] }), groups: [['r'], ['f']], fam: 'turnOnce' };
  },
  inOut(r) {
    const o = some(r, OUTERS, 3);
    const s = some(r, SMALLS, 3);
    const L = r.chance(0.5) ? latin(r) : (i, j) => mod(j, 3);
    const f = r.pick(['white', 'dark', 'stripes']);
    return { at: (i, j) => (o[i] ? { k: 'pair', o: o[i], i: s[L(i, j)], f } : null), groups: [['o'], ['i']], fam: 'inOut' };
  },
  overlay(r) {
    const v = r.pick(['lines', 'dots']);
    const rows = range(3).map(() => {
      const ids = some(r, range(9), r.int(3, 4));
      return [ids.slice(0, ids.length - 2), ids.slice(ids.length - 2)];
    });
    if (r.chance(0.5)) rows.forEach((w) => w.reverse());
    const tok = (on) => ({ k: 'segs', v, on: on.slice().sort((x, y) => x - y) });
    const [a, b] = rows[2];
    const all = [...a, ...b];
    const other = range(9).filter((q) => !all.includes(q));
    const extra = r.shuffle([['one-rule', tok(a)], ['copy', tok(b)]]).slice(0, r.int(1, 2));
    extra.push(['count', tok(r.shuffle(all).slice(1))], ['count', tok([...all, r.pick(other)])]);
    return { at: (i, j) => (j < 3 && rows[i] ? tok(j < 2 ? rows[i][j] : [...rows[i][0], ...rows[i][1]]) : null), groups: [], fam: 'overlay', extra, only: true };
  },
  // two rules, one of them runs down the columns; any cell but the last one can be missing
  inOutTurn(r) {
    const v = r.pick(['ball', 'bar', 'gate']);
    const s = r.pick(['arrow', 'drop', 'flag', 'half']);
    const f = s === 'half' ? 'white' : r.pick(['white', 'dark']);
    const [a, b] = [r.int(0, 3) * 90, r.int(0, 3) * 90];
    const [d, e] = [90 * r.pick([1, -1]), r.pick([90, 45]) * r.pick([1, -1])];
    return { at: (i, j) => ({ k: 'nest', v, or: deg(a + d * j), s, ir: deg(b + e * i), f }), groups: [['or'], ['ir']], fam: 'inOutTurn', steps: true };
  },
  countTurn(r) {
    const s = r.pick(['arrow', 'drop', 'moon']);
    const f = r.pick(['white', 'dark']);
    const n0 = r.int(1, 3);
    const r0 = r.int(0, 3) * 90;
    const d = 90 * r.pick([1, -1]);
    return { at: (i, j) => (COUNT_AT[n0 + i] ? { k: 'count', s, n: n0 + i, f, r: deg(r0 + d * j) } : null), groups: [['n'], ['r']], fam: 'countTurn', steps: true };
  },
  sidesOnce(r) {
    const v = r.pick(['poly', 'star']);
    const L = r.chance(0.5) ? latin(r) : (i, j) => mod(j, 3);
    const f = some(r, FILLS2, 3);
    const n0 = r.int(3, 4);
    return { at: (i, j) => (n0 + i >= 3 ? { k: 'poly', v, n: n0 + i, f: f[L(i, j)] } : null), groups: [['n'], ['f']], fam: v === 'star' ? 'pointsOnce' : 'sidesOnce', steps: true };
  },
  addOnce(r) {
    const e = r.pick(['dot', 'petal']);
    const p0 = r.int(0, 7);
    const d = r.pick([1, -1]);
    const n0 = r.int(1, 3);
    const s = some(r, SMALLS, 3);
    const f = some(r, FILLS2, 3);
    const L = latin(r);
    return { at: (i, j) => (n0 + i > 0 ? { k: 'ring', e, on: range(n0 + i).map((q) => mod(p0 + d * q, 8)).sort((x, y) => x - y), cs: s[L(i, j)], cf: f[L(i, j)] } : null), groups: [['on'], ['cs', 'cf']], fam: 'addOnce', steps: true };
  },
  turnDown(r) {
    const s = some(r, FILLABLE, 3);
    const r0 = r.int(0, 3) * 90;
    const d = r.pick([90, 45]) * r.pick([1, -1]);
    const L = latin(r);
    const f = r.pick(FILL3);
    return { at: (i, j) => ({ k: 'turn', s: s[L(i, j)], r: deg(r0 + d * i), m: 0, f }), groups: [['r'], ['s']], fam: 'turnDown', steps: true };
  },
};
const TABLE_FAMILIES = {
  1: ['countRow', 'countStart', 'once', 'once', 'turnRow', 'turnRow', 'sidesRow', 'addRow'],
  2: ['countOnce', 'onceTwice', 'turnOnce', 'inOut', 'overlay', 'overlay'],
  3: ['inOutTurn', 'inOutTurn', 'countTurn', 'sidesOnce', 'addOnce', 'turnDown'],
};

export function shapeTable(level, seed) {
  return make('fm', level, seed, TABLE_FAMILIES, (r, name) => {
    const F = TABLE[name](r);
    const gap = level === 3 ? r.int(0, 7) : 8;
    const [gi, gj] = [Math.floor(gap / 3), gap % 3];
    const cells = range(9).map((n) => F.at(Math.floor(n / 3), n % 3));
    if (cells.some((c) => !c)) return null;
    const ans = cells[gap];
    const side = gj ? cells[gap - 1] : cells[gap + 1];
    const above = gi ? cells[gap - 3] : cells[gap + 3];
    const far = gj ? cells[gap - gj] : cells[gap + 2];
    const copies = r.shuffle([['copy', side], ['copy', above]]);
    let wanted;
    let spare;
    if (F.only) { wanted = F.extra; spare = []; } else {
      const near = F.groups.length === 2 ? F.groups.map((g) => ['one-rule', mix(ans, JSON.stringify(mix(ans, side, g)) === JSON.stringify(ans) ? above : side, g)]) : [];
      const next = [];
      if (F.steps) next.push(['count', gi < 2 ? null : F.at(gi + 1, gj)], ['count', gi > 0 ? null : F.at(gi - 1, gj)]);
      else next.push(['count', F.at(gi, gj + 1)]);
      wanted = [...near, ...(r.chance(0.65) ? [copies[0]] : [])];
      if (F.extra) wanted.push(r.pick(F.extra));
      const wrongWay = F.groups.length === 1 ? [['direction', mix(ans, far, F.groups[0])]] : F.groups.map((g) => ['one-rule', mix(ans, far, g)]);
      if (F.groups.length === 1) wanted.push(...r.shuffle([copies[0], ...next, ...wrongWay]));
      spare = [...copies, ...next, ...wrongWay, ...F.groups.map((g) => ['one-rule', mix(ans, above, g)])];
    }
    return finish(r, 'fm', level, seed, 'matrix', ans, wanted, spare, MIN_TILE, { k: 'matrix', cells: cells.map((c, n) => (n === gap ? null : c)), gap, ...(level === 3 ? { down: 1 } : {}) }, F.fam, {}, level === 3 ? 'matrixDown' : 'matrix');
  });
}

// ---- cp: a carpet -----------------------------------------------------------------------------------------------------------------
const one = (v) => [[v], 0, 0];
const bandsOf = (r) => {
  const fills = some(r, ['dark', 'stripes', 'dots'], r.int(1, 2));
  const w = r.pick([0.75, 1, 1.25]);
  const gap = r.pick([0.5, 0.75, 1]);
  return fills.flatMap((f, i) => [[f, i ? w - 0.25 : w], ['white', gap]]);
};
const CARPET = {
  bands: (r) => ({ t: 'bands', a: r.pick(['h', 'v']), q: bandsOf(r) }),
  slant: (r) => ({ t: 'bands', a: r.pick(['u', 'd']), q: bandsOf(r) }), // harder to judge by eye than straight bands
  zig: (r) => ({ t: 'zig', q: bandsOf(r) }),
  checker(r) {
    const s = some(r, SMALLS, 2);
    const f = some(r, FILL3, 2);
    const [a, b] = r.pick([[1, 1], [1, 0], [0, 1]]);
    return { t: 'cells', s: [s, a, b], f: [f, a, b], r: one(0), line: r.int(0, 1) };
  },
  three(r) {
    const s = some(r, SMALLS, 3);
    const f = some(r, FILL3, r.pick([1, 3]));
    const b = r.pick([1, 2]);
    return { t: 'cells', s: [s, 1, b], f: [f, 1, b], r: one(0), line: r.int(0, 1) };
  },
  lattice(r) {
    const s = some(r, SMALLS, 2);
    const f = some(r, FILL3, 2);
    const [a, b] = r.pick([[1, 0], [0, 1], [1, 1]]);
    return { t: 'lattice', s: [s, a, b], f: [f, a, b] };
  },
  arcs: (r) => ({ t: 'arcs', o: [[0, 1], ...r.pick([[1, 1], [1, 0], [0, 1]])], w: r.pick([3, 4]) }),
  scales(r) {
    const n = r.pick([2, 3]);
    return { t: 'scales', f: [some(r, FILLS2, n), ...(n === 2 ? [0, 1] : r.pick([[0, 1], [1, 0], [1, 1]]))] };
  },
  twoRules(r) { // the shape and the fill repeat at different distances
    const s = some(r, SMALLS, 2);
    const f = some(r, FILL3, 3);
    return { t: 'cells', s: [s, 1, r.pick([0, 1])], f: [f, 1, r.pick([1, 2])], r: one(0), line: r.int(0, 1) };
  },
  turning(r) { // every shape is turned a quarter more than the one before it
    const s = r.pick(['arrow', 'drop', 'half', 'moon']);
    const f = s === 'half' ? one('white') : r.chance(0.5) ? [some(r, FILL3, 2), r.pick([0, 1]), 1] : one(r.pick(FILL3));
    const turns = r.pick([[0, 90, 180, 270], [0, 270, 180, 90]]);
    return { t: 'cells', s: one(s), f, r: [turns, 1, r.pick([1, 2, 3])], line: r.int(0, 1) };
  },
  latticeTwo(r) {
    const s = some(r, SMALLS, 2);
    const f = some(r, FILL3, 3);
    return { t: 'lattice', s: [s, 1, r.pick([0, 1])], f: [f, 1, r.pick([1, 2])] };
  },
};
const CARPET_FAMILIES = {
  1: ['bands', 'checker', 'checker'],
  2: ['three', 'three', 'lattice', 'arcs', 'scales', 'slant', 'zig'],
  3: ['twoRules', 'turning', 'latticeTwo'],
};
const CARPET_W = 10;
const CARPET_H = 7;
const HINT_OF = { bands: 'bands', zig: 'bands', arcs: 'winding', scales: 'cells', lattice: 'cells', cells: 'cells' };
const MIN_PIECE = { 1: 0.16, 2: 0.12, 3: 0.09 };

export function carpet(level, seed) {
  return make('cp', level, seed, CARPET_FAMILIES, (r, name) => {
    const pat = CARPET[name](r);
    const [w, h] = r.pick(level === 1 ? [[2, 2], [3, 2]] : level === 2 ? [[2, 2], [3, 2], [2.5, 2.5]] : [[3, 2], [2, 2], [3, 3]]);
    // a whole or a half cell, so that on some carpets the hole cuts through shapes
    const spot = (max) => r.int(3, (max - 1.5) * 2) / 2;
    const x = spot(CARPET_W - w);
    const y = spot(CARPET_H - h);
    const piece = (over) => ({ k: 'piece', pat, x, y, w, h, flip: '', z: 1, ...over });
    const ans = piece();
    // somewhere on the visible carpet the very same piece can be seen: the rule player slides it into the hole
    const twin = findTwin(ans);
    if (!twin) return null;
    const far = level === 1 ? [1, 1.5, 0.75] : [0.5, 1];
    const shifts = r.shuffle(far.flatMap((d) => [[d, 0], [-d, 0], [0, d], [0, -d]])).map(([a, b]) => ['shifted', piece({ x: x + a, y: y + b })]);
    const turns = r.shuffle(['h', 'v', 'r', ...(w === h ? ['q'] : [])]).map((flip) => ['mirrored', piece({ flip })]);
    const sizes = r.shuffle(level === 3 ? [0.75, 1.3] : [0.6, 1.6]).map((z) => ['scale', piece({ z })]);
    if (pat.t === 'arcs') sizes.unshift(['scale', piece({ pat: { ...pat, w: pat.w === 3 ? 6.5 : 1.6 } })]);
    if (pat.t === 'bands') sizes.unshift(['scale', piece({ pat: { ...pat, q: pat.q.map(([f, v]) => [f, v / 2]) } })]);
    // the shapes are right but their fills changed places
    const swapped = level === 3 && pat.f[0].length > 1 ? [['one-rule', piece({ pat: { ...pat, f: [[...pat.f[0].slice(1), pat.f[0][0]], pat.f[1], pat.f[2]] } })]] : [];
    const own = raster(ans);
    // a piece that is only a little off is a trick, not a mistake
    const near = (level === 1 ? [0.25, 0.4] : [0.25]).flatMap((d) => [[d, 0], [-d, 0], [0, d], [0, -d]]).map(([a, b]) => raster(piece({ x: x + a, y: y + b })));
    const fits = (list, n = 1) => {
      const out = [];
      for (const c of list) {
        if (out.length === n) break;
        const px = raster(c[1]);
        if (diffOf(px, own) >= MIN_PIECE[level] && near.every((q) => diffOf(q, px) >= MIN_PIECE[level] / 2)) out.push(c);
      }
      return out;
    };
    const wanted = level === 3
      ? [...fits(shifts), ...fits(turns), ...(swapped.length && r.chance(0.6) ? swapped : r.chance(0.5) ? fits(sizes) : fits(shifts, 3).slice(1))]
      : [...fits(shifts), ...fits(turns), ...fits(sizes)];
    const figure = { k: 'carpet', pat, w: CARPET_W, h: CARPET_H, hole: { x, y, w, h }, twin };
    return finish(r, 'cp', level, seed, 'carpet', ans, wanted, [...shifts, ...sizes, ...turns], MIN_PIECE[level], figure, 'carpet' + (name === 'turning' ? 'Turn' : level === 3 ? 'Two' : HINT_OF[pat.t] === 'cells' ? 'Cells' : 'Lines'), {}, 'carpet', near);
  });
}
// The nearest place on the visible carpet that shows the same picture as the hole, or null.
function findTwin(p) {
  const ink = inkOf(carpetPrims(p.pat, 0, 0, CARPET_W, CARPET_H));
  const pts = [];
  for (let v = 0.07; v < p.h; v += 0.21) for (let u = 0.07; u < p.w; u += 0.21) pts.push([u, v]);
  const want = pts.map(([u, v]) => ink((p.x + u) * U, (p.y + v) * U));
  const found = [];
  for (let y = 0; y <= CARPET_H - p.h; y += 0.25) for (let x = 0; x <= CARPET_W - p.w; x += 0.25) {
    if (x < p.x + p.w && x + p.w > p.x && y < p.y + p.h && y + p.h > p.y) continue; // must not touch the hole
    if (pts.every(([u, v], i) => ink((x + u) * U, (y + v) * U) === want[i])) found.push({ x, y, d: (x - p.x) ** 2 + (y - p.y) ** 2 });
  }
  found.sort((a, b) => a.d - b.d || a.y - b.y || a.x - b.x);
  const best = found.find((q) => pictureDiff(p, { ...p, x: q.x, y: q.y }) < 0.01); // the coarse look can miss a thin line
  return best ? { x: best.x, y: best.y } : null;
}

export const SHAPE_GENERATORS = { fr: shapeRow, fm: shapeTable, cp: carpet };

// ---- ui.json keys built at run time (for the ui-keys test; the literal ones are in ShapeFigure.jsx) ------------------------
const TWO_WAYS = { turn90: ['cw', 'ccw'], turn45: ['cw', 'ccw'], add: ['cw', 'ccw'], move1: ['cw', 'ccw'], move2: ['cw', 'ccw'], sides: ['up', 'down'], points: ['up', 'down'], count: ['up', 'down'] };
const RULES = [
  ...Object.keys(TWO_WAYS), 'repeat', 'turnFill', 'sidesFill', 'pointsFill', 'countShape', 'addCentre', 'moveFill', 'turnCycle', 'moveCycle', 'countCycle', 'counter', 'counterSlow', 'addTurn',
  'countRow', 'once', 'turnRow90', 'turnRow45', 'sidesRow', 'pointsRow', 'addRow', 'countOnce', 'onceTwice', 'turnOnce', 'inOut', 'overlay', 'inOutTurn', 'countTurn', 'sidesOnce', 'pointsOnce', 'addOnce', 'turnDown',
  'carpetLines', 'carpetCells', 'carpetTwo', 'carpetTurn',
];
export const SHAPE2_UI_KEYS = [
  ...RULES.flatMap((f) => [...(TWO_WAYS[f] || ['']).map((d) => `s2.shape.rule.${f}${d && '.' + d}`), 's2.shape.hint.' + f, 's2.shape.why.' + f]),
  ...['row', 'matrix', 'matrixDown', 'carpet'].map((k) => 's2.shape.hint.' + k),
  ...MISTAKES2.map((m) => 's2.mistake.' + m),
  ...['row', 'matrix', 'carpet'].map((k) => 's2.shape.label.' + k),
  ...FILLS2.map((f) => 's2.shape.fill.' + f),
  ...[...new Set([...TURNERS, ...SOLIDS, ...OUTERS])].map((s) => 's2.shape.name.' + s),
  ...[...SMALLS, 'arrow', 'drop', 'moon'].map((s) => 's2.shape.many.' + s),
  ...['dot', 'spoke', 'petal', 'sector'].map((e) => 's2.shape.ring.' + e),
  ...['ball', 'bar', 'gate'].map((v) => 's2.shape.outer.' + v),
  ...range(9).map((i) => 's2.shape.seg.' + i),
];
