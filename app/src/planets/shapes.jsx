// Planet of shapes: "what comes in the gap?" in a row, a 3x3 table or a carpet. The chosen piece is tried on in the gap at
// once. The explanation plays the rule step by step (RulePlayer) and can be repeated.
import './figures-play.css';
import { t, tx } from '../lib/content.js';
import { StemText } from '../components/Bits.jsx';
import { RulePlayer, ShapeFigure, ShapeOption } from '../components/ShapeFigure.jsx';
import { Lesson } from './parts.jsx';
import { useTop } from './numbers.jsx';

// The kind of figure decides the layout of the screen (figures-play.css). `--len` = tiles in the row.
const Stage = ({ item, cls = '', children }) => (
  <div class={`sf-stage sf-${item.figure.k} ${cls}`} style={{ '--len': item.figure.k === 'row' ? item.figure.cells.length : undefined }}>{children}</div>
);

function Question({ item, selected, phase, exam }) {
  const top = useTop(item.id);
  const done = phase === 'correct' || phase === 'explain';
  const reveal = done ? item.options[item.answer] : selected != null && !exam ? item.options[selected] : null;
  return (
    <div class="sf-q" ref={top}>
      <Stage item={item} cls={done ? '' : exam ? 'is-exam' : 'is-trying'}><ShapeFigure item={item} reveal={reveal} /></Stage>
    </div>
  );
}

function Explain({ item }) {
  const top = useTop(item.id);
  return (
    <div class="fig-explain sf-explain" ref={top}>
      <p class="rel fig-rule"><StemText text={tx(item.rule.key, item.rule.vars)} /></p>
      <div class="fig-view"><Stage item={item}><RulePlayer item={item} size="lg" /></Stage></div>
      <p class="fig-work"><StemText text={tx(item.explain.key, item.explain.vars)} /></p>
    </div>
  );
}

// ---- the lesson: a row that turns, a table where every shape comes once, a carpet ---------------------------------------
// Written out here, not generated: it stays the same whatever happens to the generators.
const arrow = (r) => ({ k: 'turn', s: 'arrow', f: 'dark', r });
const shape = (s) => ({ k: 'shape', s, f: 'dark' });
const row = (cells) => ({ k: 'row', c: 'violet', cells, gap: cells.length - 1 });
const [CIRCLE, STAR, HEART] = ['circle', 'star', 'heart'].map(shape);
const TABLE = { k: 'matrix', c: 'teal', gap: 8, cells: [CIRCLE, STAR, HEART, STAR, HEART, CIRCLE, HEART, CIRCLE, null] };
const PATTERN = { t: 'cells', s: [['circle', 'diamond'], 1, 1], f: [['white', 'dark'], 1, 1], r: [[0], 0, 0], line: 0 };
const piece = (x, y, z = 1) => ({ k: 'piece', pat: PATTERN, x, y, w: 2, h: 2, flip: '', z });
// the piece at (x, y) is missing; the same piece can be seen at `twin`
const carpet = (x, y, twin) => ({ figure: { k: 'carpet', c: 'rose', pat: PATTERN, w: 10, h: 7, hole: { x, y, w: 2, h: 2 }, twin }, options: [piece(x, y)], answer: 0 });

function Discover({ companion, onDone }) {
  const show = (item, cls, reveal = null) => <div class="sf-q"><Stage item={item} cls={cls}><ShapeFigure item={item} reveal={reveal} /></Stage></div>;
  const play = (item) => <div class="sf-q"><Stage item={item}><RulePlayer item={item} size="lg" /></Stage></div>;
  const example = (n, first, check, item) => {
    const say = (k) => t(`s2.shapes.ex${n}.${k}`);
    return {
      beats: [{ say: say('say'), view: first }, { say: say('check'), view: check }],
      task: { ask: say('ask'), no: say('no'), yes: say('yes'), answer: item.answer, options: item.options.map((o, i) => <ShapeOption item={item} option={o} key={i} />), view: (i) => show(item, '', i == null ? null : item.options[i]) },
    };
  };
  const table = { figure: TABLE, options: [CIRCLE, HEART, STAR], answer: 2 };
  const rug = { ...carpet(6, 3, { x: 4, y: 3 }), options: [piece(6, 3), piece(7, 3), piece(6, 3, 0.6)], answer: 0 };
  return (
    <Lesson
      companion={companion}
      onDone={onDone}
      examples={[
        example(1, show({ figure: row([arrow(0), arrow(90)]) }), play({ id: 'lesson-row', figure: row([arrow(0), arrow(90), null]), options: [arrow(180)], answer: 0 }), { figure: row([arrow(0), arrow(90), arrow(180), null]), options: [arrow(180), arrow(270), arrow(90)], answer: 1 }),
        example(2, show(table, 'lit-1'), show(table, 'lit-2'), table),
        example(3, show(carpet(2, 2, { x: 4, y: 2 })), play({ id: 'lesson-carpet', ...carpet(2, 2, { x: 4, y: 2 }) }), rug),
      ]}
    />
  );
}

export default {
  Discover,
  Question,
  Option: ({ item, option }) => <ShapeOption item={item} option={option} />,
  optionsLayout: 'row4',
  Explain,
};
