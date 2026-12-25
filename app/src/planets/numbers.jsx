// Planet of numbers: "which number goes in the gap?". The figure (components/NumberFigure.jsx) is the star of the screen:
// it takes all the height the options leave. The chosen number is tried on in the gap at once, before it is checked.
// Digit puzzles (code s2d) belong to the planet of problems; an item of that kind is drawn by its module.
import { useEffect, useRef, useState } from 'preact/hooks';
import './figures-play.css';
import { t, tx } from '../lib/content.js';
import { StemText } from '../components/Bits.jsx';
import { NumberFigure, figureLabel } from '../components/NumberFigure.jsx';
import { Lesson, Mark } from './parts.jsx';
import problems from './problems.jsx';

const isPuzzle = (item) => !!item.conditions;

// ---- phones ---------------------------------------------------------------------------------------------------------
// A tablet shows the whole figure. On a phone three balloons side by side would have tiny digits, so the figure is cut
// into windows that wrap like words in a line. → groups of { figure, from, to, width }: the part from…to (in the
// units of NumberFigure's viewBox, which is `width` wide) of `figure`. null = the whole figure fits.
const HALF = { nfc: 97, nft: 124, nfp: 157, nff: 110, nfb: 124, nfh: 118 }; // half the width of one picture
const LEFT = 40; // where the first picture starts: the start mark and the margin
export function phoneWindows(figure) {
  const alone = (inst) => ({ ...figure, instances: [inst] });
  if (HALF[figure.layout]) {
    const width = LEFT + 2 * HALF[figure.layout] + 6;
    return [figure.instances.map((inst) => ({ figure: alone(inst), from: LEFT - 4, to: width - 2, width }))];
  }
  if (figure.layout === 'nfm' && figure.variant === 'steps') {
    const cut = LEFT + 326; // after the number in the middle
    return figure.instances.map((inst) => [{ figure: alone(inst), from: LEFT - 4, to: cut, width: 614 }, { figure: alone(inst), from: cut, to: 614, width: 614 }]);
  }
  if (figure.layout === 'nfa') {
    const width = LEFT + 132 * figure.arrows.length + 86;
    const cut = LEFT + 3 * 132 - 5; // after the third arrow
    return [[{ figure, from: 0, to: cut, width }, { figure, from: cut, to: width, width }]];
  }
  return null;
}

// How tall a chain that climbs and drops is drawn (NumberFigure: 44 units a step).
function climb({ dirs }) {
  let at = 0;
  const up = [0, ...(dirs || []).map((d) => (at -= d))];
  return (Math.max(...up) - Math.min(...up)) * 44 + 96;
}

const PHONE = '(max-width: 699px)';
function usePhone() {
  const [phone, setPhone] = useState(() => typeof matchMedia === 'function' && matchMedia(PHONE).matches);
  useEffect(() => {
    const m = matchMedia(PHONE);
    const on = () => setPhone(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return phone;
}

function Figure({ figure, reveal = null }) {
  const windows = usePhone() ? phoneWindows(figure) : null;
  if (!windows) return <div class="nf-fig"><NumberFigure item={{ figure }} reveal={reveal} /></div>;
  return (
    <div class="nf-fig nf-cut" dir="ltr" role="img" aria-label={figureLabel(figure, reveal)}>
      {windows.map((group, i) => (
        <div class="nf-group" aria-hidden="true" style={{ '--n': figure.instances.length, '--n2': Math.ceil(figure.instances.length / 2), '--climb': climb(figure) }} key={i}>
          {group.map((w, k) => (
            <span class="nf-window" style={{ '--from': w.from, '--span': w.to - w.from, '--all': w.width }} key={k}>
              <NumberFigure item={{ figure: w.figure }} reveal={reveal} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

// On phones the whole screen scrolls as one: a new question, or its solution, starts at the top.
export function useTop(id) {
  const ref = useRef(null);
  useEffect(() => {
    const main = ref.current && ref.current.closest('.play-main');
    if (main) main.scrollTop = 0;
  }, [id]);
  return ref;
}

// ---- the module -----------------------------------------------------------------------------------------------------
function Question(props) {
  const { item, selected, phase, exam } = props;
  const top = useTop(item.id);
  if (isPuzzle(item)) return <div class="nf-puzzle" ref={top}><problems.Question {...props} /></div>;
  const done = phase === 'correct' || phase === 'explain';
  const reveal = done ? item.options[item.answer] : selected != null && !exam ? item.options[selected] : null;
  return (
    <div class={`nf-q ${done ? '' : exam ? 'is-exam' : 'is-trying'}`} ref={top}>
      <Figure figure={item.figure} reveal={reveal} />
    </div>
  );
}

// The second hint names the numbers of a finished example. When one of them happens to equal the answer, a hint without
// numbers takes its place.
export function hints(item) {
  const answer = String(item.options[item.answer]);
  return item.hints.map((h) => {
    const text = tx(h.key, h.vars);
    return (text.match(/\d+/g) || []).includes(answer) ? tx('s2.numbers.hint') : text;
  });
}

// 'In the example: … . Next to the gap: …' → the two lines of work.
export function workLines(text) {
  const at = text.indexOf('. ');
  return at < 0 ? [text] : [text.slice(0, at + 1), text.slice(at + 2)];
}

function Explain({ item, picked }) {
  const top = useTop(item.id);
  if (isPuzzle(item)) return <problems.Explain item={item} picked={picked} />;
  return (
    <div class="fig-explain nf-explain" ref={top}>
      <p class="rel fig-rule"><StemText text={tx(item.rule.key, item.rule.vars)} /></p>
      <div class="fig-view"><Figure figure={item.figure} reveal={item.options[item.answer]} /></div>
      <ul class="pair-list fig-work">
        {workLines(tx(item.explain.key, item.explain.vars)).map((line) => <li key={line}><Mark ok /><span><StemText text={line} /></span></li>)}
      </ul>
    </div>
  );
}

// Three machines: find the rule on one pair of numbers, check it on the next, use it. In the second one two rules fit
// the first pair; in the third one the number that goes in is missing.
const MACHINES = [
  { cells: [[5, 3, 8], [7, 2, 9], [6, 4, null]], options: [2, 10, 4], answer: 1 },
  { cells: [[2, 2, 4], [5, 2, 10], [4, 3, null]], options: [12, 7, 1], answer: 0 },
  { cells: [[9, 4, 5], [12, 2, 10], [null, 3, 6]], options: [3, 6, 9], answer: 2 },
];
function Discover({ companion, onDone }) {
  const examples = MACHINES.map(({ cells, options, answer }, i) => {
    const say = (k) => t(`s2.numbers.ex${i + 1}.${k}`);
    const view = (n, reveal = null) => (
      <div class="nf-lesson"><NumberFigure item={{ figure: { layout: 'nfm', variant: 'box', instances: cells.slice(0, n).map((c) => ({ cells: c })) } }} reveal={reveal} /></div>
    );
    return {
      beats: [{ say: say('say'), view: view(1) }, { say: say('check'), view: view(2) }],
      task: { ask: say('ask'), no: say('no'), yes: say('yes'), answer, options: options.map((n) => <bdi class="big-n" key={n}>{n}</bdi>), view: (k) => view(3, k == null ? null : options[k]) },
    };
  });
  return <Lesson companion={companion} onDone={onDone} examples={examples} />;
}

export default {
  Discover,
  Question,
  instr: (item) => (isPuzzle(item) ? null : tx('s2.nf.ask')),
  Option: ({ option }) => <bdi class="big-n">{option}</bdi>,
  optionsLayout: 'row4',
  hints,
  Explain,
};
