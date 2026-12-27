// "Chapter like in the test": ten questions of one planet on white paper. Free movement, an optional calm clock, no
// feedback until the end; then the results with every question open for review. The rules are in engine.js.
import { useEffect, useRef, useState } from 'preact/hooks';
import { t, tx } from '../lib/content.js';
import { getProgress, skillState } from '../lib/storage.js';
import { buildChapter } from '../lib/session.js';
import { sfx } from '../lib/sound.js';
import { Companion, Btn, Rich, StemText } from '../components/Bits.jsx';
import { SandClock } from '../components/Booklet.jsx';
import { StickerReward } from '../components/Celebrate.jsx';
import { StarIcon, UiIcon } from '../components/Icons.jsx';
import { CHAPTER_MINUTES, newChapter, chapterStep, unanswered, finishChapter } from './engine.js';
import { Options, Solution, instrOf } from './Run.jsx';
import { Mark, useTapGuard } from './parts.jsx';

function Clock({ startedAt, deadline, onTick }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => {
      setNow(Date.now());
      onTick();
    }, 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.ceil((deadline - now) / 60000); // whole minutes only: nothing on the clock moves every second
  return (
    <div class="ch-clock" role="timer">
      <SandClock progress={(now - startedAt) / (deadline - startedAt)} size={52} />
      <span>{left > 1 ? t('s2.chapter.left', { n: left }) : t('s2.chapter.leftLast')}</span>
    </div>
  );
}

const Dialog = ({ title, text, children }) => (
  <div class="overlay" role="dialog" aria-modal="true" aria-label={title}>
    <div class="ch-dialog">
      {children[0]}
      <h2>{title}</h2>
      {text.map((x) => <p key={x}><StemText text={x} /></p>)}
      <div class="row-btns">{children[1]}</div>
    </div>
  </div>
);

// `solution` (review only) sits under the question; in portrait it comes after the options.
const QuestionPage = ({ module, item, n, children, solution, ...q }) => {
  const instr = instrOf(module, item);
  return (
    <article class={`ch-page ${solution ? 'with-solution' : ''} ${n > 1 ? 'q-later' : ''}`} key={n}>
      <div class="ch-q">
        <p class="ch-instr"><span class="ch-n">{n}</span>{instr && <span><Rich text={instr} /></span>}</p>
        <module.Question item={item} attempt={1} exam {...q} />
      </div>
      <div class="ch-a">{children}</div>
      {solution && <div class="ch-s">{solution}</div>}
    </article>
  );
};

function StartCard({ profile, skill, count, onStart }) {
  const [clock, setClock] = useState(false);
  const best = skillState(getProgress(profile.id), skill).chapterBest;
  return (
    <main class="ch-main ch-center">
      <div class="ch-card">
        <h1 class="title">{t('s2.stop.chapter')}</h1>
        <ul class="ch-rules">
          <li><UiIcon id="passage" size={34} /><span><StemText text={t('s2.chapter.what', { n: count })} /></span></li>
          <li><UiIcon id="swap" size={34} /><span>{t('s2.chapter.free')}</span></li>
          <li><UiIcon id="bulb" size={34} /><span>{t('s2.chapter.guess')}</span></li>
        </ul>
        <button type="button" class={`ch-switch ${clock ? 'on' : ''}`} role="switch" aria-checked={clock} onClick={() => setClock(!clock)}>
          <UiIcon id="timer" size={34} />
          <span class="ch-switch-text">
            <strong>{t('s2.chapter.clock')}</strong>
            <span><StemText text={t('s2.chapter.clockSub', { n: CHAPTER_MINUTES })} /></span>
          </span>
          <span class="ch-knob" aria-hidden="true" />
        </button>
        {best > 0 && <p class="ch-best"><UiIcon id="trophy" size={28} /> <span><StemText text={t('s2.chapter.best', { n: best })} /></span></p>}
        <Btn kind="primary" onClick={() => onStart(clock)}>{t('s2.chapter.start')}</Btn>
      </div>
    </main>
  );
}

function ResultsPage({ summary, items, module, onAgain, onHome, onAlbum }) {
  const [open, setOpen] = useState(null);
  const [stickers, setStickers] = useState(false);
  const { results, right, best, record, starsEarned, reviewAdded, levelUp, level } = summary;
  useEffect(() => {
    (record || levelUp || right >= items.length * 0.6 ? sfx.fanfare : sfx.star)();
    if (!summary.stickers.length) return;
    const id = setTimeout(() => setStickers(true), 1400);
    return () => clearTimeout(id);
  }, []);
  if (open != null) {
    const item = items[open];
    const { answer } = results[open];
    const marks = { ...(answer != null && answer !== item.answer ? { [answer]: 'wrong' } : {}), [item.answer]: 'correct' };
    return (
      <>
        <main class="ch-main">
          <QuestionPage
            module={module}
            item={item}
            n={open + 1}
            selected={answer}
            phase="explain"
            picked={answer}
            solution={<Solution module={module} item={item} picked={answer} title={answer == null ? t('s2.chapter.blank') : t(answer === item.answer ? 's2.play.whyTitle' : 'feedback.explain')} />}
          >
            <Options module={module} item={item} selected={null} marks={marks} locked onSelect={() => {}} />
          </QuestionPage>
        </main>
        <nav class="ch-nav">
          <Btn kind="ghost" onClick={() => setOpen(null)}>{t('s2.chapter.toList')}</Btn>
          {open + 1 < items.length && <Btn kind="primary" onClick={() => setOpen(open + 1)}>{t('s2.chapter.next')}</Btn>}
        </nav>
      </>
    );
  }
  return (
    <main class="ch-main ch-center">
      <div class="ch-card ch-results">
        <h1 class="title">{t('s2.chapter.score', { n: right, total: items.length })}</h1>
        <p class="ch-msg">{t(right === items.length ? 'results.perfect' : right >= items.length * 0.6 ? 'results.good' : 'results.keepGoing')}</p>
        <div class="ch-facts">
          {starsEarned > 0 && <span><StarIcon size={30} /> <bdi dir="ltr">+{starsEarned}</bdi></span>}
          {best > 0 && <span><UiIcon id="trophy" size={28} /> {record ? t('s2.chapter.record') : t('s2.chapter.best', { n: best })}</span>}
          {levelUp && <span>{t('results.levelUp', { n: level })}</span>}
        </div>
        <p class="ch-open">{t('s2.chapter.open')}</p>
        <ol class="ch-list">
          {results.map((r, i) => (
            <li key={r.id}>
              <button type="button" class={r.solved ? 'ok' : r.answered ? 'no' : 'skipped'} onClick={() => setOpen(i)} aria-label={t(r.solved ? 's2.chapter.q.right' : r.answered ? 's2.chapter.q.wrong' : 's2.chapter.q.blank', { n: i + 1 })}>
                <span class="ch-list-n">{i + 1}</span>
                {r.answered ? <Mark ok={r.solved} size={34} /> : <span class="ch-dash" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ol>
        {reviewAdded > 0 && <p class="ch-review"><StemText text={t('s2.chapter.review', { n: reviewAdded })} /></p>}
        <div class="row-btns">
          <Btn kind="ghost" onClick={onAgain}>{t('s2.chapter.again')}</Btn>
          <Btn kind="primary" onClick={onHome}>{t('s2.play.quit')}</Btn>
        </div>
      </div>
      {stickers && <StickerReward stickers={summary.stickers} onClose={() => setStickers(false)} onAlbum={onAlbum} />}
    </main>
  );
}

// askQuit: a ref the planet screen calls for the device's back button.
export function Chapter({ profile, skill, content, module, askQuit, onHome, onAgain, onAlbum }) {
  const [s, setS] = useState(() => newChapter(buildChapter({ skill, content }).items));
  const [summary, setSummary] = useState(null);
  const [quitting, setQuitting] = useState(false);
  const live = useRef(s);
  const time = useRef({ ms: {}, from: 0 });

  function act(action) {
    const prev = live.current;
    const next = chapterStep(prev, action);
    if (next === prev) return;
    const now = performance.now();
    if (prev.stage === 'run') time.current.ms[prev.idx] = (time.current.ms[prev.idx] || 0) + now - time.current.from;
    time.current.from = now;
    live.current = next;
    if (next.stage === 'results') setSummary(finishChapter(profile, skill, next, time.current.ms)); // once: 'results' has no way back
    if (next.stage === 'stop' && prev.stage !== 'stop') {
      setQuitting(false);
      sfx.timeUp();
    }
    if (action.type === 'start') sfx.launch();
    if (next.stage === 'remind' && prev.stage !== 'remind') sfx.hint();
    setS(next);
  }
  // Answers are stored only on the results page, so leaving never drops them silently: when the time is up it leads to the
  // results, and before that it asks first (also over the "open questions" reminder).
  const quit = () => {
    const { stage: now, answers: given } = live.current;
    if (now === 'stop') return act({ type: 'toResults' });
    if ((now === 'run' || now === 'remind') && Object.keys(given).length) return setQuitting(true);
    onHome();
  };
  askQuit.current = quit;

  const { items, idx, answers, marked, stage } = s;
  const item = items[idx];
  if (import.meta.env.DEV) window.__khChapter = { ...s, act };

  const last = idx + 1 === items.length;
  const allDone = !unanswered(s).length;
  const guard = useTapGuard(stage + idx);

  return (
    <div class="chapter" onClickCapture={guard}>
      <header class="ch-top">
        <button type="button" class="corner-btn" onClick={quit} aria-label={t('s2.play.quit')}>
          <UiIcon id="close" />
        </button>
        <span class="ch-title">{t('s2.stop.chapter')}</span>
        {s.deadline != null && stage !== 'results' && <Clock startedAt={s.startedAt} deadline={s.deadline} onTick={() => act({ type: 'tick', now: Date.now() })} />}
      </header>

      {stage === 'start' && <StartCard profile={profile} skill={skill} count={items.length} onStart={(clock) => act({ type: 'start', clock, now: Date.now() })} />}

      {stage === 'results' && <ResultsPage summary={summary} items={items} module={module} onAgain={onAgain} onHome={onHome} onAlbum={onAlbum} />}

      {stage !== 'start' && stage !== 'results' && (
        <>
          <nav class="ch-strip" aria-label={t('s2.chapter.strip')}>
            {items.map((x, i) => (
              <button
                type="button"
                class={`${answers[i] != null ? 'done' : ''} ${marked[i] ? 'marked' : ''} ${i === idx ? 'now' : ''}`}
                aria-current={i === idx ? 'true' : undefined}
                aria-label={t(answers[i] != null ? 's2.chapter.q.done' : 's2.chapter.q.open', { n: i + 1 }) + (marked[i] ? ', ' + t('s2.chapter.marked') : '')}
                onClick={() => act({ type: 'go', i })}
                key={x.id}
              >
                {i + 1}
              </button>
            ))}
          </nav>
          <main class="ch-main">
            <QuestionPage module={module} item={item} n={idx + 1} selected={answers[idx] ?? null} phase="answer" key={idx}>
              <Options module={module} item={item} selected={answers[idx] ?? null} onSelect={(i) => act({ type: 'answer', i })} />
            </QuestionPage>
          </main>
          <nav class="ch-nav">
            <Btn kind="ghost" icon="back" onClick={() => act({ type: 'go', i: idx - 1 })} disabled={idx === 0} aria-label={t('s2.chapter.prev')} />
            <button type="button" class={`btn btn-ghost ch-mark ${marked[idx] ? 'on' : ''}`} aria-pressed={!!marked[idx]} onClick={() => act({ type: 'mark' })}>
              <UiIcon id="flag" size={26} />
              <span>{t(marked[idx] ? 's2.chapter.marked' : 's2.chapter.mark')}</span>
            </button>
            {!last && <Btn kind={allDone ? 'ghost' : 'primary'} onClick={() => act({ type: 'go', i: idx + 1 })}>{t('s2.chapter.next')}</Btn>}
            {(last || allDone) && <Btn kind="primary" onClick={() => act({ type: 'finish' })}>{t('sim.end.finish')}</Btn>}
          </nav>
        </>
      )}

      {stage === 'remind' && (
        <Dialog title={t('s2.chapter.remind')} text={[t('s2.chapter.remindN', { n: unanswered(s).length }), t('s2.chapter.remindHow')]}>
          <Companion id={profile.companion} size={130} mood="think" />
          <>
            <Btn kind="ghost" onClick={() => act({ type: 'toResults' })}>{t('s2.chapter.finishNow')}</Btn>
            <Btn kind="primary" onClick={() => act({ type: 'backToQuestions' })}>{t('s2.chapter.toOpen')}</Btn>
          </>
        </Dialog>
      )}
      {stage === 'stop' && (
        <Dialog title={t('s2.chapter.stop')} text={[t('s2.chapter.stopText')]}>
          <Companion id={profile.companion} size={130} mood="happy" />
          <Btn kind="primary" onClick={() => act({ type: 'toResults' })}>{t('s2.chapter.toResults')}</Btn>
        </Dialog>
      )}
      {quitting && (
        <Dialog title={t('s2.chapter.quit')} text={[t('s2.chapter.quitText')]}>
          <Companion id={profile.companion} size={130} />
          <>
            <Btn kind="ghost" onClick={onHome}>{t('sim.quit.yes')}</Btn>
            <Btn kind="primary" onClick={() => setQuitting(false)}>{t('s2.chapter.stay')}</Btn>
          </>
        </Dialog>
      )}
    </div>
  );
}
