// Planet of word pairs: two capsules joined by a bridge. The bridge is a rainbow once the relation is known.
import { useState } from 'preact/hooks';
import { t } from '../lib/content.js';
import { sfx } from '../lib/sound.js';
import { StemText } from '../components/Bits.jsx';
import { Lesson, Mark, ToLeft } from './parts.jsx';

const rel = (id) => t('s2.rel.' + id);

// Drawn right to left: from the first capsule to the second. The arrowhead shows the direction.
function Bridge({ lit }) {
  return (
    <svg class={`bridge ${lit ? 'lit' : ''}`} viewBox="0 0 120 64" aria-hidden="true">
      <path class="br-1" d="M112 48A56 40 0 0 0 8 48" />
      <path class="br-2" d="M103 48A47 31 0 0 0 17 48" />
      <path class="br-3" d="M94 48A38 22 0 0 0 26 48" />
      <path class="br-arrow" d="M100 56H22M34 47L22 56L34 65" />
    </svg>
  );
}

export function Pair({ words, lit, numbered, crossed }) {
  return (
    <div class={`pair ${words ? '' : 'pair-empty'} ${crossed ? 'pair-crossed' : ''}`}>
      {[0, 1].map((k) => (
        <>
          {k === 1 && <Bridge lit={lit} />}
          <span class={`capsule ${words && words[k].length > 9 ? 'long' : ''}`} key={k}>
            {numbered && <span class="capsule-n">{t(k ? 's2.words.second' : 's2.words.first')}</span>}
            <span class="capsule-word">{words ? <StemText text={words[k]} /> : '?'}</span>
          </span>
        </>
      ))}
    </div>
  );
}

const PairLine = ({ words }) => (
  <span class="pair-line">
    <span><StemText text={words[0]} /></span>
    <ToLeft />
    <span><StemText text={words[1]} /></span>
  </span>
);

function Question({ item, selected, phase, prep, exam }) {
  if (exam) return <Pair words={item.stem} numbered />;
  const done = phase === 'correct' || phase === 'explain';
  const named = done || (prep && prep.named);
  const second = done ? item.options[item.answer] : selected != null ? item.options[selected] : null;
  return (
    <div class="docks">
      <Pair words={item.stem} lit={named} numbered />
      {named && <p class="rel"><StemText text={rel(item.relation)} /></p>}
      <Pair words={second} lit={done} />
    </div>
  );
}

// Naming the relation. A wrong sentence is crossed out with a word of help; it never reaches the score.
function Prep({ item, setPrep, onReady }) {
  const [crossed, setCrossed] = useState([]);
  const pick = (id) => {
    if (id === item.relation) {
      sfx.correct();
      setPrep({ named: true });
      return onReady();
    }
    sfx.tryAgain();
    setCrossed([...crossed, id]);
  };
  return (
    <div class="prep prep-pick">
      <p class="prep-ask">{t('s2.words.prep')}</p>
      {item.relationOptions.map((id, i) => (
        <button type="button" class={`choice prep-choice ${crossed.includes(id) ? 'wrong' : ''}`} disabled={crossed.includes(id)} onClick={() => pick(id)} key={id}>
          <span class="choice-label">{t('mc.label.' + (i + 1))}</span>
          <span class="choice-text"><StemText text={rel(id)} /></span>
        </button>
      ))}
      <p class="prep-note" role="status">{crossed.length > 0 && t('s2.words.prepNo')}</p>
    </div>
  );
}

function Explain({ item, picked }) {
  return (
    <div class="s2-explain">
      <p class="rel"><StemText text={rel(item.relation)} /></p>
      <ul class="pair-list">
        {[item.stem, item.options[item.answer]].map((w) => <li key={w.join()}><Mark ok /><PairLine words={w} /></li>)}
        {picked != null && picked !== item.answer && <li><Mark /><PairLine words={item.options[picked]} /></li>}
      </ul>
      <p><StemText text={item.explain} /></p>
    </div>
  );
}

const w = (ex, ...ids) => ids.map((k) => t(`s2.words.${ex}.${k}`));
function Discover({ companion, onDone }) {
  const say = (k) => t('s2.words.' + k);
  const task = (ex, options, answer) => ({
    ask: say(ex + '.ask'), no: say(ex + '.no'), yes: say(ex + '.yes'), answer,
    options: options.map((o) => <PairLine words={o} key={o.join()} />),
    view: (i) => <div class="docks"><Pair words={w(ex, 'a', 'b')} lit numbered /><Pair words={i == null ? null : options[i]} lit={i != null} /></div>,
  });
  const first = (ex) => ({ say: say(ex + '.say'), view: <div class="docks"><Pair words={w(ex, 'a', 'b')} lit numbered /></div> });
  return (
    <Lesson
      companion={companion}
      onDone={onDone}
      examples={[
        {
          beats: [first('ex1'), { say: say('ex1.check'), view: <div class="docks"><Pair words={w('ex1', 'a', 'b')} lit numbered /><Pair words={w('ex1', 'c', 'd')} lit /></div> }],
          task: task('ex1', [w('ex1', 'e', 'f'), w('ex1', 'g', 'h')], 1),
        },
        {
          beats: [first('ex2'), { say: say('ex2.check'), view: <div class="docks show-order"><Pair words={w('ex2', 'a', 'b')} lit numbered /></div> }],
          task: task('ex2', [w('ex2', 'c', 'd'), w('ex2', 'd', 'c')], 1),
        },
        {
          beats: [first('ex3'), { say: say('ex3.check'), view: <div class="docks"><Pair words={w('ex3', 'a', 'b')} lit numbered /><Pair words={w('ex3', 'a', 'c')} crossed /></div> }],
          task: task('ex3', [w('ex3', 'd', 'e'), w('ex3', 'd', 'f')], 0),
        },
      ]}
    />
  );
}

export default {
  Discover,
  Prep,
  prep: (item) => (item.level < 3 ? 'first' : 'ask'), // level 3: naming the relation is offered, not asked for
  prepLabel: () => t('s2.words.prepBtn'),
  Question,
  Option: ({ option }) => <PairLine words={option} />,
  optionsLayout: 'list',
  hints: (item) => [t('s2.hint.words'), t('s2.words.seek') + ' ' + rel(item.relation)],
  Explain,
};
