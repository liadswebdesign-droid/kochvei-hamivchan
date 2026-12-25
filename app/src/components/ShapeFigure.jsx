// "What is the next shape?" (gen/shapes2.js): a row, a 3x3 table or a carpet, all inline SVG painted from the generator's
// drawing primitives (strict CSP: no ids, no images, no data URIs). Everything here runs left to right.
//   <ShapeFigure item size reveal />   the question; the gap is a dashed "?" or `reveal` (an option of the item)
//   <ShapeOption item option size />   one answer option
//   <RulePlayer item />                plays the rule step by step and ends with the right tile in the gap
// size: 'sm' | 'md' | 'lg' (default 'lg').
import { Fragment } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import '../shape-figure.css';
import { t } from '../lib/content.js';
import { FRAME_AT, U, carpetPrims, pieceToPattern, pieceWindow, tilePrims, valueAt } from '../gen/shapes2.js';

const INK = '#2d2442';
const TINT = { violet: '#5b2a9d', teal: '#0a6b70', rose: '#a81e55', blue: '#1b4fa8' };

// ---- fills ------------------------------------------------------------------------------------------------------------
const outlineOf = (q) => (q.t === 'c' ? Array.from({ length: 24 }, (_, i) => [q.x + q.r * Math.cos((i * Math.PI) / 12), q.y + q.r * Math.sin((i * Math.PI) / 12)]) : q.d);
const n1 = (v) => Math.round(v * 10) / 10;
// Where the line x + y = s (or y = s with `flat`) runs inside the outline: pairs of points.
function cuts(d, s, flat) {
  const side = ([x, y]) => (flat ? y : x + y) - s;
  const on = [];
  d.forEach((p, i) => {
    const q = d[(i + 1) % d.length];
    const a = side(p);
    const b = side(q);
    if (a > 0 !== b > 0) on.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]);
  });
  on.sort((p, q) => p[0] - q[0]);
  return on;
}
// Slanted stripes, or staggered dots, as one path; always in step with the page, so neighbouring pieces join up.
function hatch(q) {
  const d = outlineOf(q);
  const h = q.h || 8;
  let path = '';
  if (q.f === 'stripes') {
    // on diagonal carpet bands the stripes lie flat, otherwise they would run along the band
    const step = q.hv ? h * 0.8 : h * 1.35;
    const all = d.map(([x, y]) => (q.hv ? y : x + y));
    for (let s = Math.ceil(Math.min(...all) / step) * step; s < Math.max(...all); s += step) {
      const on = cuts(d, s, q.hv);
      for (let i = 0; i + 1 < on.length; i += 2) path += `M${n1(on[i][0])} ${n1(on[i][1])}L${n1(on[i + 1][0])} ${n1(on[i + 1][1])}`;
    }
    return <path class="s2f-hatch" d={path} stroke-width={h * 0.42} />;
  }
  const row = h * 0.78;
  const ys = d.map((p) => p[1]);
  for (let j = Math.ceil(Math.min(...ys) / row); j * row < Math.max(...ys); j++) {
    const on = cuts(d, j * row, true);
    for (let i = 0; i + 1 < on.length; i += 2) {
      const off = j % 2 ? h / 2 : 0;
      for (let x = Math.ceil((on[i][0] + h * 0.3 - off) / h) * h + off; x < on[i + 1][0] - h * 0.3; x += h) path += `M${n1(x)} ${n1(j * row)}h0.01`;
    }
  }
  return <path class="s2f-hatch" d={path} stroke-width={h * 0.5} />;
}

const COLOR = { white: '#fff', stripes: '#fff', dots: '#fff', ink: INK };
function Prim({ q, tint }) {
  if (q.t === 'l') return <path d={'M' + q.d.map((p) => p.join(' ')).join('L')} fill="none" stroke={INK} stroke-width={q.w} stroke-linecap="round" stroke-linejoin="round" />;
  const Tag = q.t === 'c' ? 'circle' : 'path';
  const geo = q.t === 'c' ? { cx: q.x, cy: q.y, r: q.r } : { d: 'M' + q.d.map((p) => p.join(' ')).join('L') + 'Z' };
  const line = q.w ? { stroke: INK, 'stroke-width': q.w, 'stroke-linejoin': 'round' } : {};
  if (q.f !== 'stripes' && q.f !== 'dots') return <Tag {...geo} fill={q.f === 'dark' ? tint : COLOR[q.f] || 'none'} {...line} />;
  return (
    <>
      <Tag {...geo} fill="#fff" />
      <g stroke={tint}>{hatch(q)}</g>
      <Tag {...geo} fill="none" {...line} />
    </>
  );
}

// ---- spoken descriptions --------------------------------------------------------------------------------------------------
const dir = (deg) => t('shape.dir.' + (((deg % 360) + 360) % 360));
const fill = (f) => t('s2.shape.fill.' + f);
const facing = (deg) => t('s2.shape.facing', { dir: dir(deg) });
const NINE = [315, 0, 45, 270, null, 90, 225, 180, 135];
export function tokenLabel(tok) {
  const name = (s, n = 1) => (n > 1 ? `${n} ${t('s2.shape.many.' + s)}` : t('s2.shape.name.' + s));
  switch (tok.k) {
    case 'turn': return [name(tok.s), ...(['half', 'hand', 'tridot'].includes(tok.s) ? [] : [fill(tok.f)]), facing(tok.r), ...(tok.m ? [t('s2.shape.mirror')] : [])].join(', ');
    case 'shape': return `${name(tok.s)}, ${fill(tok.f)}`;
    case 'poly': return `${t('s2.shape.' + (tok.v === 'star' ? 'points' : 'sides'), { n: tok.n })}, ${fill(tok.f)}`;
    case 'count': return [name(tok.s, tok.n), fill(tok.f), ...(tok.r === undefined ? [] : [facing(tok.r)])].join(', ');
    case 'ring': {
      const where = tok.on.map((q) => dir(q * 45)).join('; ');
      const centre = tok.cs ? [t('s2.shape.inside', { what: tokenLabel(tok.cr === undefined ? { k: 'shape', s: tok.cs, f: tok.cf } : { k: 'turn', s: tok.cs, f: tok.cf, r: tok.cr }) })] : [];
      return [t('s2.shape.ring.' + tok.e, { n: tok.on.length }) + ', ' + where, ...centre].join('. ');
    }
    case 'frame': return [`${name(tok.s)}, ${fill(tok.f)}, ${t('s2.shape.place', { dir: dir(tok.p * 45 + 315) })}`, ...(tok.cs ? [t('s2.shape.inside', { what: `${name(tok.cs)}, ${fill(tok.cf)}` })] : [])].join('. ');
    case 'nest': return `${t('s2.shape.outer.' + tok.v)}, ${facing(tok.or)}. ${t('s2.shape.inside', { what: tokenLabel({ k: 'turn', s: tok.s, f: tok.f, r: tok.ir }) })}`;
    case 'pair': return `${name(tok.o)}. ${t('s2.shape.inside', { what: `${name(tok.i)}, ${fill(tok.f)}` })}`;
    case 'segs': return tok.v === 'dots'
      ? t('s2.shape.ring.dot', { n: tok.on.length }) + ', ' + tok.on.map((q) => (NINE[q] === null ? t('s2.shape.centre') : dir(NINE[q]))).join('; ')
      : tok.on.map((q) => t('s2.shape.seg.' + q)).join(', ');
    default: return pieceLabel(tok);
  }
}
// A carpet piece: its kind of pattern and, on carpets of small shapes, the whole shapes in it, row by row.
function pieceLabel(p) {
  const { pat } = p;
  const found = [];
  if (pat.s) {
    for (let v = 0.25; v < p.h; v += 0.25) for (let u = 0.25; u < p.w; u += 0.25) {
      const [x, y] = pieceToPattern(p, u, v);
      const at = pat.t === 'cells' ? [x - 0.5, y - 0.5] : [(x + y - 1) / 2, (x - y - 1) / 2];
      if (at.every(Number.isInteger)) found.push(`${t('s2.shape.name.' + valueAt(pat.s, ...at))} ${fill(valueAt(pat.f, ...at))}`);
    }
  }
  return [t('s2.shape.piece'), ...found].join(', ');
}

// ---- drawing --------------------------------------------------------------------------------------------------------------------
const turnBy = (from, to) => ((((from - to) % 360) + 540) % 360) - 180; // the short way round, −180…179
// What moves between two neighbouring tiles: { a|b: degrees, m: [dx, dy], fresh: a test for new elements }
function motionOf(prev, tok) {
  if (!prev || prev.k !== tok.k) return {};
  if (tok.k === 'turn') return { a: turnBy(prev.r, tok.r) };
  if (tok.k === 'nest') return { a: turnBy(prev.or, tok.or), b: turnBy(prev.ir, tok.ir) };
  if (tok.k === 'ring') return { fresh: (e) => !prev.on.includes(e), ...(tok.cr !== undefined ? { b: turnBy(prev.cr, tok.cr) } : {}) };
  if (tok.k === 'frame') return { m: [FRAME_AT[prev.p][0] - FRAME_AT[tok.p][0], FRAME_AT[prev.p][1] - FRAME_AT[tok.p][1]] };
  if (tok.k === 'count' && tok.r === undefined) return { fresh: (e) => e >= prev.n };
  if (tok.k === 'segs') return { fresh: (e) => prev.on.includes(e) };
  return { pop: true };
}
function Tile({ tok, c, move = {}, hidden }) {
  const groups = [];
  for (const q of tilePrims(tok)) {
    const fresh = !!(move.fresh && q.e !== undefined && move.fresh(q.e));
    const last = groups[groups.length - 1];
    if (last && last.p === q.p && last.fresh === fresh) last.list.push(q);
    else groups.push({ p: q.p, fresh, list: [q] });
  }
  return (
    <svg class={`s2f-svg ${move.pop ? 's2f-pop' : ''}`} viewBox="0 0 100 100" {...(hidden ? { 'aria-hidden': 'true' } : { role: 'img', 'aria-label': tokenLabel(tok) })}>
      {groups.map(({ p, fresh, list }, i) => {
        const turn = move[p];
        const style = Array.isArray(turn) ? { '--dx': turn[0] + 'px', '--dy': turn[1] + 'px' } : turn ? { '--from': turn + 'deg' } : undefined;
        return (
          <g key={i} class={fresh ? 's2f-pop s2f-late' : Array.isArray(turn) ? 's2f-slide' : turn ? 's2f-turn' : undefined} style={style}>
            {list.map((q, k) => <Prim key={k} q={q} tint={TINT[c]} />)}
          </g>
        );
      })}
    </svg>
  );
}

const FLIP = { h: (w) => `translate(${w} 0) scale(-1 1)`, v: (w, h) => `translate(0 ${h}) scale(1 -1)`, r: (w, h) => `translate(${w} ${h}) scale(-1 -1)`, q: (w) => `translate(${w} 0) rotate(90)` };
// A window on the carpet pattern; `at` = its place inside a bigger drawing.
function Piece({ p, c, at, label }) {
  const [w, h] = [p.w * U, p.h * U];
  const zoom = p.z === 1 ? '' : `translate(${w / 2} ${h / 2}) scale(${p.z}) translate(${-w / 2} ${-h / 2})`;
  const pos = at ? { x: at.x * U, y: at.y * U, width: w, height: h } : { class: 's2f-svg' };
  return (
    <svg {...pos} viewBox={`0 0 ${w} ${h}`} overflow="hidden" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' })}>
      <rect width={w} height={h} fill="#fff" />
      <g transform={[p.flip && FLIP[p.flip](w, h), zoom, `translate(${-p.x * U} ${-p.y * U})`].filter(Boolean).join(' ')}>
        {carpetPrims(p.pat, ...pieceWindow(p)).map((q, i) => <Prim key={i} q={q} tint={TINT[c]} />)}
      </g>
    </svg>
  );
}
const Frame = ({ at, cls }) => <rect class={cls} x={at.x * U} y={at.y * U} width={at.w * U} height={at.h * U} />;
// `show` = where a copy of the right piece is marked; `slide` = that copy moves into the hole.
function Carpet({ item, reveal, show, slide }) {
  const { pat, w, h, hole, twin, c } = item.figure;
  const right = item.options[item.answer];
  return (
    <svg class="s2f-carpet" viewBox={`-2 -2 ${w * U + 4} ${h * U + 4}`} role="img" aria-label={t(reveal ? 's2.shape.carpetFull' : 's2.shape.carpet')}>
      <Piece p={{ pat, x: 0, y: 0, w, h, flip: '', z: 1 }} c={c} at={{ x: 0, y: 0 }} />
      <Frame at={{ x: 0, y: 0, w, h }} cls="s2f-edge" />
      {reveal ? <Piece p={reveal} c={c} at={hole} /> : <Frame at={hole} cls="s2f-hole" />}
      {reveal ? <Frame at={hole} cls="s2f-found" /> : <text class="s2f-q" x={(hole.x + hole.w / 2) * U} y={(hole.y + hole.h / 2) * U} dy="0.35em">?</text>}
      {show && <Frame at={{ ...hole, ...twin }} cls="s2f-twin" />}
      {slide && (
        <g class="s2f-slide s2f-slow" style={{ '--dx': (twin.x - hole.x) * U + 'px', '--dy': (twin.y - hole.y) * U + 'px' }}>
          <Piece p={right} c={c} at={hole} />
          <Frame at={hole} cls="s2f-twin" />
        </g>
      )}
    </svg>
  );
}

const Start = () => (
  <svg class="s2f-start" viewBox="-14 -14 28 28" role="img" aria-label={t('s2.shape.start')}>
    <circle r="13" fill="#1f7f4a" />
    <path d="M-4-6.5L7 0L-4 6.5Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round" />
  </svg>
);
const Gap = () => <span class="s2f-tile s2f-ask" role="img" aria-label={t('s2.shape.gap')}>?</span>;

// A row or a table. `now` = the tile being looked at, `lit` = the tiles it is read with, `from` = the tile it changed from.
function Tiles({ item, reveal, now, lit, from }) {
  const { k, cells, c } = item.figure;
  return (
    <div class={k === 'row' ? 's2f-row' : 's2f-table'} style={{ '--len': cells.length }}>
      {k === 'row' && <Start />}
      {cells.map((cell, i) => {
        const tok = cell || reveal;
        if (!tok) return <Gap key={i} />;
        const cls = `s2f-tile ${cell ? '' : 's2f-filled'} ${i === now ? 's2f-now' : ''} ${lit && lit.includes(i) ? 's2f-lit' : ''}`;
        const prev = from === null || from === undefined ? null : cells[from];
        return <span class={cls} key={i === now ? `now${i}` : i}><Tile tok={tok} c={c} move={i === now ? motionOf(prev, tok) : {}} /></span>;
      })}
    </div>
  );
}

export function ShapeFigure({ item, size = 'lg', reveal = null }) {
  const { k } = item.figure;
  return (
    <div class={`s2f s2f-${size}`} dir="ltr" role="group" aria-label={t('s2.shape.label.' + k)}>
      {k === 'carpet' ? <Carpet item={item} reveal={reveal} /> : <Tiles item={item} reveal={reveal} />}
    </div>
  );
}

export function ShapeOption({ item, option, size = 'lg' }) {
  if (option.k !== 'piece') return <span class={`s2f-opt s2f-${size}`} dir="ltr"><Tile tok={option} c={item.figure.c} /></span>;
  return <span class={`s2f-opt s2f-opt-piece s2f-${size}`} dir="ltr" style={{ '--w': option.w, '--h': option.h }}><Piece p={option} c={item.figure.c} label={tokenLabel(option)} /></span>;
}

// ---- the rule, step by step ------------------------------------------------------------------------------------------------------
// Row: tile after tile. Table: row after row; when a rule also runs down (level 3), one full row, one full column, the gap.
export function ruleSteps(figure) {
  if (figure.k === 'carpet') return [{ show: true }, { show: true, slide: true }, { done: true }];
  const run = (list) => list.map((now, i) => ({ now, lit: list, from: i ? list[i - 1] : null }));
  if (figure.k === 'row') return run(figure.cells.map((_, i) => i)).map((s, i, all) => ({ ...s, lit: null, done: i === all.length - 1 }));
  const row = (i) => [0, 1, 2].map((j) => 3 * i + j);
  const col = (j) => [0, 1, 2].map((i) => 3 * i + j);
  const gap = figure.gap;
  const [gi, gj] = [Math.floor(gap / 3), gap % 3];
  if (!figure.down) return [0, 1, 2].flatMap((i) => run(row(i))).map((s) => ({ ...s, done: s.now === gap }));
  return [...run(row(gi === 0 ? 1 : 0)), ...run(col(gj === 0 ? 1 : 0)), { now: gap, lit: [...row(gi), ...col(gj)], from: gj ? gap - 1 : null, done: true }];
}

const QUERY = '(prefers-reduced-motion: reduce)';
function useStill() {
  const [still, setStill] = useState(() => typeof matchMedia === 'function' && matchMedia(QUERY).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return undefined;
    const m = matchMedia(QUERY);
    const on = () => setStill(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return still;
}

// Without motion: the same steps as still strips, one under the other.
function StillSteps({ item }) {
  const { figure } = item;
  const right = item.options[item.answer];
  if (figure.k === 'carpet') {
    return (
      <ol class="s2f-still">
        <li><Carpet item={item} show /></li>
        <li><Carpet item={item} show reveal={right} /></li>
      </ol>
    );
  }
  if (figure.down) { // a full row, a full column, and then both of them through the gap
    const steps = ruleSteps(figure);
    return (
      <ol class="s2f-still s2f-sm">
        {[steps[0], steps[3], steps[6]].map((s, n) => <li key={n}><Tiles item={item} lit={s.lit} reveal={s.done ? right : null} /></li>)}
      </ol>
    );
  }
  const strips = figure.k === 'row' ? figure.cells.slice(1).map((_, i) => [i, i + 1]) : [[0, 1, 2], [3, 4, 5], [6, 7, 8]];
  return (
    <ol class="s2f-still">
      {strips.map((list, n) => (
        <li key={n} class="s2f-strip">
          {list.map((i, k) => (
            <Fragment key={i}>
              {k > 0 && figure.k === 'row' && <svg class="s2f-then" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12H19M13 6L19 12L13 18" /></svg>}
              <span class={`s2f-tile ${figure.cells[i] ? '' : 's2f-filled'}`}><Tile tok={figure.cells[i] || right} c={figure.c} /></span>
            </Fragment>
          ))}
        </li>
      ))}
    </ol>
  );
}

export function RulePlayer({ item, size = 'md' }) {
  const still = useStill();
  const [step, setStep] = useState(0);
  const steps = ruleSteps(item.figure);
  const right = item.options[item.answer];
  const s = steps[Math.min(step, steps.length - 1)];
  useEffect(() => setStep(0), [item.id]);
  useEffect(() => {
    if (still || step >= steps.length - 1) return undefined;
    const id = setTimeout(() => setStep(step + 1), item.figure.k === 'carpet' ? 1500 : 950);
    return () => clearTimeout(id);
  }, [step, still, item.id]);
  return (
    <div class={`s2f s2f-player s2f-${size}`} dir="ltr" role="group" aria-label={t('s2.shape.player')}>
      {still ? <StillSteps item={item} />
        : item.figure.k === 'carpet' ? <Carpet item={item} show={s.show} slide={s.slide} reveal={s.done ? right : null} />
          : <Tiles item={item} reveal={s.done ? right : null} now={s.now} lit={s.lit} from={s.from} />}
      {!still && <button type="button" class="s2f-again" dir="rtl" disabled={step < steps.length - 1} onClick={() => setStep(0)}>{t('s2.shape.again')}</button>}
    </div>
  );
}
