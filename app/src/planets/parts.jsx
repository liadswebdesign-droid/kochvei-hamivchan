// Pieces the planet modules share: the direction arrow, the answer line of an explanation, and the guided lesson of the
// "discover" stop.
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../lib/content.js';
import { sfx } from '../lib/sound.js';
import { Companion, Btn, StemText } from '../components/Bits.jsx';
import { UiIcon } from '../components/Icons.jsx';

// The screens that phone.css lays out (same condition there). No tablet is that narrow, or that low in landscape.
const PHONE = '(max-width: 599px), (orientation: landscape) and (max-height: 500px)';
export const isPhone = () => typeof matchMedia === 'function' && matchMedia(PHONE).matches;

// Points left: from the first word (on the right) to the second one.
export const ToLeft = ({ size = 34 }) => (
  <svg class="to-left" viewBox="0 0 48 24" width={size} height={size / 2} aria-hidden="true">
    <path d="M44 12H6M15 3L6 12L15 21" />
  </svg>
);

// ✓ or ✕ with a shape of its own, so the meaning never rests on colour.
export const Mark = ({ ok, size = 30 }) => (
  <span class={`s2-mark ${ok ? 'ok' : 'no'}`} role="img" aria-label={t(ok ? 's2.mark.ok' : 's2.mark.no')}>
    <UiIcon id={ok ? 'check' : 'close'} size={size * 0.7} stroke={5} />
  </span>
);

// The second tap of a double tap must not land on what the first one just opened. Put the returned handler on
// `onClickCapture` of the area; `key` = what is on screen.
const DOUBLE_TAP_MS = 350;
export function useTapGuard(key) {
  const shown = useRef({ key, at: -Infinity });
  if (shown.current.key !== key) shown.current = { key, at: performance.now() };
  return (e) => {
    if (performance.now() - shown.current.at < DOUBLE_TAP_MS) e.stopPropagation();
  };
}

const STAGES = ['s2.lesson.say', 's2.lesson.check', 's2.lesson.choose'];

// A lesson = examples = [{ beats: [{ say, view }], task: { ask, view(picked), options: [vnode], answer, no, yes } }].
// Beat 1 says the rule, beat 2 checks it, and in `task` the girl makes the last step herself. A wrong tap there gets
// one sentence and another try; nothing is counted or stored.
export function Lesson({ companion, examples, onDone }) {
  const [at, setAt] = useState({ ex: 0, beat: 0 });
  const [picked, setPicked] = useState(null);
  const [crossed, setCrossed] = useState([]);
  const moved = useRef(0);
  const ex = examples[at.ex];
  const beat = ex.beats[at.beat]; // undefined = her turn
  const { task } = ex;
  const right = !beat && picked === task.answer;

  const next = () => {
    if (performance.now() - moved.current < 350) return; // the second tap of a double tap would skip an idea
    moved.current = performance.now();
    if (!beat && at.ex + 1 >= examples.length) {
      sfx.fanfare();
      return onDone();
    }
    sfx.next();
    if (beat) return setAt({ ...at, beat: at.beat + 1 });
    setPicked(null);
    setCrossed([]);
    setAt({ ex: at.ex + 1, beat: 0 });
  };
  const pick = (i) => {
    if (right || crossed.includes(i)) return;
    setPicked(i);
    if (i === task.answer) {
      sfx.correct();
      moved.current = performance.now();
    } else {
      sfx.tryAgain();
      setCrossed([...crossed, i]);
    }
  };
  const talk = useRef(null);
  useEffect(() => { // a phone scrolls the lesson as one page: from the top, down to the companion's new words
    if (!isPhone()) return;
    talk.current.closest('.play-main').scrollTop = 0;
    (talk.current.nextElementSibling || talk.current).scrollIntoView({ block: 'nearest' });
  }, [at, picked]);
  const say = beat ? beat.say : right ? task.yes : picked != null ? task.no : task.ask;

  return (
    <main class="play-main lesson">
      <section class="play-q">
        <div class="qcard" key={at.ex}>
          <div class="lesson-top">
            <span class="lesson-n">{t('s2.lesson.count', { n: at.ex + 1, total: examples.length })}</span>
            <ol class="lesson-track">
              {STAGES.map((k, i) => (
                <li class={i === at.beat ? 'now' : i < at.beat ? 'past' : ''} aria-current={i === at.beat ? 'step' : undefined} key={k}>{t(k)}</li>
              ))}
            </ol>
          </div>
          {beat ? beat.view : task.view(right ? picked : null)}
        </div>
      </section>
      <section class="play-a">
        <div class="play-scroll">
          <div class="s2-say" role="status" ref={talk}>
            <Companion id={companion} size={132} mood={right ? 'happy' : undefined} />
            <p key={at.ex + '.' + at.beat + '.' + picked}><StemText text={say} /></p>
          </div>
          {!beat && (
            <div class="lesson-options">
              {task.options.map((o, i) => (
                <button type="button" class={`choice ${right && i === picked ? 'correct' : ''} ${crossed.includes(i) ? 'wrong' : ''}`} disabled={right || crossed.includes(i)} onClick={() => pick(i)} key={i}>
                  <span class="choice-text">{o}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div class="play-foot">
          {(beat || right) && <Btn kind="primary" onClick={next}>{t(right && at.ex + 1 >= examples.length ? 's2.lesson.done' : 's2.lesson.next')}</Btn>}
        </div>
      </section>
    </main>
  );
}
