// Planet of word problems: a mission card. On request the way to the solution opens step by step; the value of every
// solved step stays on the card. Digit puzzles (generated) show their clues as a checklist.
import { useState } from 'preact/hooks';
import { t } from '../lib/content.js';
import { sfx } from '../lib/sound.js';
import { solveDigitPuzzle } from '../gen/figures.js';
import { Btn, StemText } from '../components/Bits.jsx';
import { NumPad } from '../components/NumPad.jsx';
import { Lesson, Mark } from './parts.jsx';

const fits = (clue, x) => solveDigitPuzzle([clue]).includes(x);

// number = the checked number: every clue gets its ✓ or ✕. null = nothing to tell yet.
function Clues({ clues, number }) {
  return (
    <ul class="clues">
      {clues.map((c) => (
        <li key={c.key}>
          {number == null ? <span class="clue-box" aria-hidden="true" /> : <Mark ok={fits(c, number)} />}
          <span><StemText text={t(c.key, c.vars)} /></span>
        </li>
      ))}
    </ul>
  );
}

function Board({ steps, values }) {
  if (!values.length) return null;
  return (
    <ol class="board">
      {values.map((v, i) => (
        <li key={i}>
          <span class="board-q"><StemText text={steps[i]} /></span>
          <bdi class="board-v">{v}</bdi>
        </li>
      ))}
    </ol>
  );
}

const Mission = ({ children }) => (
  <div class="mission">
    <p class="mission-tag">{t('s2.problems.mission')}</p>
    {children}
  </div>
);

function Question({ item, selected, phase, picked, prep, exam }) {
  const done = phase === 'correct' || phase === 'explain';
  if (item.conditions) {
    // In the second try the clues show how the number just checked did, until another one is chosen.
    const number = done ? item.options[item.answer] : phase === 'hint' && selected == null && picked != null ? item.options[picked] : null;
    const body = (
      <>
        <p class="story">{t('s2.dp.ask')}</p>
        {number != null && <p class="clue-number"><bdi>{number}</bdi></p>}
        <Clues clues={item.conditions} number={number} />
      </>
    );
    return exam ? body : <Mission>{body}</Mission>;
  }
  const story = <p class="story"><StemText text={item.stem} /></p>;
  if (exam) return story;
  return (
    <Mission>
      {story}
      <Board steps={item.steps} values={(prep && prep.values) || []} />
    </Mission>
  );
}

// One guiding question at a time, answered on the number pad. After two misses the value can be shown.
function Prep({ item, prep, setPrep, onReady }) {
  const values = (prep && prep.values) || [];
  const [value, setValue] = useState('');
  const [misses, setMisses] = useState(0);
  const k = values.length;
  const add = () => {
    setPrep({ values: [...values, item.stepValues[k]] });
    setValue('');
    setMisses(0);
  };
  const check = () => {
    if (value === '') return;
    if (Number(value) === item.stepValues[k]) {
      sfx.correct();
      return add();
    }
    sfx.tryAgain();
    setValue('');
    setMisses(misses + 1);
  };
  if (k >= item.steps.length) {
    return (
      <div class="prep steps">
        <p class="prep-ask">{t('s2.problems.ready')}</p>
        <Btn kind="primary" onClick={onReady}>{t('s2.problems.toOptions')}</Btn>
      </div>
    );
  }
  return (
    <div class="prep steps">
      <p class="step-n">{t('s2.problems.step', { n: k + 1, total: item.steps.length })}</p>
      <p class="prep-ask"><StemText text={item.steps[k]} /></p>
      <div class="step-pad">
        <div class="step-side">
          <output class="step-value" aria-live="polite">{value || ' '}</output>
          <Btn kind="check" onClick={check} disabled={value === ''}>{t('common.check')}</Btn>
          <button type="button" class="text-btn" onClick={onReady}>{t('s2.problems.toOptions')}</button>
          {misses >= 2 && <Btn kind="ghost" onClick={add}>{t('s2.problems.show')}</Btn>}
        </div>
        <NumPad value={value} onChange={setValue} />
      </div>
      <p class="prep-note" role="status">{misses > 0 && value === '' && t('s2.problems.stepNo')}</p>
    </div>
  );
}

function Explain({ item, picked }) {
  if (item.conditions) {
    // The card itself ticks every clue for the answer; here: the clue that the number she chose misses.
    const number = picked != null && picked !== item.answer ? item.options[picked] : null;
    return (
      <div class="s2-explain">
        {number != null && (
          <ul class="clues">
            {item.conditions.filter((c) => !fits(c, number)).map((c) => (
              <li key={c.key}><Mark /><bdi class="clue-miss">{number}</bdi><span><StemText text={t(c.key, c.vars)} /></span></li>
            ))}
          </ul>
        )}
        <p><StemText text={t(item.explain.key, item.explain.vars)} /></p>
      </div>
    );
  }
  return (
    <div class="s2-explain">
      <Board steps={item.steps} values={item.stepValues} />
      <p><StemText text={item.explain} /></p>
    </div>
  );
}

const DIGIT_CLUES = [{ key: 's2.dp.sum', vars: { n: 6 } }, { key: 's2.dp.gt', vars: { n: 40 } }];
function Discover({ companion, onDone }) {
  const say = (k) => t('s2.problems.' + k);
  const story = (ex, values = []) => <Mission><p class="story"><StemText text={say(ex + '.story')} /></p>{values.length > 0 && <Board steps={[say(ex + '.step')]} values={values} />}</Mission>;
  const digits = (number) => <Mission><p class="story">{t('s2.dp.ask')}</p>{number != null && <p class="clue-number"><bdi>{number}</bdi></p>}<Clues clues={DIGIT_CLUES} number={number} /></Mission>;
  const task = (ex, options, answer, view) => ({ ask: say(ex + '.ask'), no: say(ex + '.no'), yes: say(ex + '.yes'), options: options.map((o) => <bdi class="big-n" key={o}>{o}</bdi>), answer, view });
  return (
    <Lesson
      companion={companion}
      onDone={onDone}
      examples={[
        { beats: [{ say: say('ex1.say'), view: story('ex1') }, { say: say('ex1.check'), view: story('ex1', [7]) }], task: task('ex1', [9, 5, 7], 1, () => story('ex1', [7])) },
        { beats: [{ say: say('ex2.say'), view: story('ex2') }, { say: say('ex2.check'), view: story('ex2') }], task: task('ex2', [4, 17, 7], 2, () => story('ex2')) },
        { beats: [{ say: say('ex3.say'), view: digits(24) }, { say: say('ex3.check'), view: digits(24) }], task: task('ex3', [51, 35, 44], 0, (i) => digits(i == null ? null : 51)) },
      ]}
    />
  );
}

export default {
  Discover,
  Prep,
  prep: (item) => (item.steps ? 'ask' : null),
  prepLabel: () => t('s2.problems.steps'),
  instr: (item) => (item.conditions ? null : undefined), // the puzzle asks its own question
  Question,
  Option: ({ option }) => <bdi class="big-n">{option}</bdi>,
  optionsLayout: 'grid2',
  Explain,
};
