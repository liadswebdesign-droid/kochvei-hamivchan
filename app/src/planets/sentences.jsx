// Planet of sentences: a radio message from space. Static covers the missing words; a chosen option clears it at once, so
// the whole sentence is there to be read.
import { useEffect, useState } from 'preact/hooks';
import { t } from '../lib/content.js';
import { StemText } from '../components/Bits.jsx';
import { UiIcon } from '../components/Icons.jsx';
import { Lesson, Mark, ToLeft } from './parts.jsx';

// 'a {1}, b' → [['a'], [1, ','], ['b']]: one entry per space-separated unit, gaps as numbers. A gap and the comma after
// it are one unit, so a line break can never come between them.
export const parseStem = (stem) =>
  stem.trim().split(/\s+/).map((unit) => unit.split(/\{(\d)\}/).map((p, i) => (i % 2 ? Number(p) : p)).filter((p) => p !== ''));

const Static = () => (
  <svg class="static" viewBox="0 0 96 28" role="img" aria-label={t('s2.sentences.static')}>
    <path d="M4 14l5-8 5 17 5-20 6 18 5-10 5 12 6-20 5 17 5-11 6 14 5-19 5 16 6-12 5 9 5-6 5 3" />
  </svg>
);

// words[k] fills gap k+1 (null = static). `lit` = index of the unit under the reading light.
function Sentence({ stem, words, cls = '', lit = -1 }) {
  return (
    <p class={`radio-text ${cls}`}>
      {parseStem(stem).map((unit, u) => (
        <>
          <span class={`unit ${u === lit ? 'lit' : ''}`} key={u}>
            {unit.map((p) => (typeof p === 'number' ? (
              <span class={`gap ${words && words[p - 1] != null ? 'filled' : ''}`} key={'g' + p}>{words && words[p - 1] != null ? <StemText text={words[p - 1]} /> : <Static />}</span>
            ) : <StemText text={p} key={p} />))}
          </span>{' '}
        </>
      ))}
    </p>
  );
}

function Radio({ children }) {
  return (
    <div class="radio">
      <p class="radio-top">
        <svg viewBox="0 0 64 40" width="52" height="32" aria-hidden="true"><path d="M10 34L22 16M22 16L30 34M6 34H34M22 16L34 6M41 14a14 14 0 0 0-9-10M50 16A24 24 0 0 0 36-1" transform="translate(4 3)" /></svg>
        <span>{t('s2.sentences.radio')}</span>
      </p>
      {children}
    </div>
  );
}

const readMs = (unit, words) => 260 + 55 * unit.map((p) => (typeof p === 'number' ? (words && words[p - 1]) || '' : p)).join('').length;

function Question({ item, selected, phase, exam }) {
  const [lit, setLit] = useState(-1);
  const done = phase === 'correct' || phase === 'explain';
  const words = done ? item.options[item.answer] : selected != null ? item.options[selected] : null;
  const units = parseStem(item.stem);
  useEffect(() => setLit(-1), [selected, phase]); // the words changed: reading starts over on request
  useEffect(() => {
    if (lit < 0) return;
    const id = setTimeout(() => setLit(lit + 1 < units.length ? lit + 1 : -1), readMs(units[lit], words));
    return () => clearTimeout(id);
  }, [lit]);
  if (exam) return <Sentence stem={item.stem} words={words} />;
  return (
    <Radio>
      <Sentence stem={item.stem} words={words} cls={done ? 'clear' : ''} lit={lit} />
      <button type="button" class="again-btn" onClick={() => setLit(0)}>
        <UiIcon id="book" size={28} />
        <span>{t('s2.sentences.again')}</span>
      </button>
    </Radio>
  );
}

const Words = ({ words }) => (
  <span class="words-line">
    {words.map((x, i) => <span key={i}>{i > 0 && <span class="words-dots" aria-hidden="true">…</span>}<StemText text={x} /></span>)}
  </span>
);

// The gap that failed for option `picked`, when its mistake tag names one: 0-based, or -1.
export function failedGap(item, picked) {
  if (picked == null || picked === item.answer) return -1;
  const g = ['first', 'second', 'third'].indexOf(item.mistakes[picked]);
  return g >= 0 && item.options[picked][g] !== undefined && item.options[picked][g] !== item.options[item.answer][g] ? g : -1;
}

function Explain({ item, picked }) {
  const g = failedGap(item, picked);
  return (
    <div class="s2-explain">
      {g >= 0 && (
        <p class="gap-fix">
          <span>
            <Mark />
            <s><StemText text={item.options[picked][g]} /></s>
          </span>
          <span>
            <ToLeft />
            <Mark ok />
            <strong><StemText text={item.options[item.answer][g]} /></strong>
          </span>
        </p>
      )}
      <p><StemText text={item.explain} /></p>
    </div>
  );
}

function Discover({ companion, onDone }) {
  const say = (k) => t('s2.sentences.' + k);
  const opt = (ex, id) => say(`${ex}.${id}`).split('/').map((x) => x.trim());
  const example = (ex, { first = null, check = null, options, answer }) => {
    const view = (words) => <Radio><Sentence stem={say(ex + '.stem')} words={words} /></Radio>;
    const list = options.map((id) => opt(ex, id));
    return {
      beats: [{ say: say(ex + '.say'), view: view(first && opt(ex, first)) }, { say: say(ex + '.check'), view: view(check && opt(ex, check)) }],
      task: { ask: say(ex + '.ask'), no: say(ex + '.no'), yes: say(ex + '.yes'), answer, options: list.map((x) => <Words words={x} key={x.join()} />), view: (i) => view(i == null ? null : list[i]) },
    };
  };
  return (
    <Lesson
      companion={companion}
      onDone={onDone}
      examples={[
        example('ex1', { options: ['a', 'b'], answer: 1 }),
        example('ex2', { first: 'try', check: 'try', options: ['a', 'b'], answer: 0 }),
        example('ex3', { options: ['a', 'b'], answer: 1 }),
      ]}
    />
  );
}

export default { Discover, Question, Option: ({ option }) => <Words words={option} />, optionsLayout: 'list', Explain };
