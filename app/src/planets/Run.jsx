// "Practise" stop: a session of one planet. The rules (tries, hints, scoring) are in engine.js; what a question looks
// like comes from the planet's module (planets/index.js; interface: docs-local/STAGE-B-CONTRACT.md).
// Additions to that interface, all optional: `prep(item)` → 'first' (Prep comes before the options) | 'ask' (a button
// opens it) | null; `prepLabel()`; `hints(item)` → [general, specific]; `instr(item)` → text, null = none. Question and
// Explain also get `picked` (index of the option checked last); Question and Prep get `prep` (what Prep stored with
// `setPrep`, kept until the next question).
import { useEffect, useRef, useState } from 'preact/hooks';
import { t, tx } from '../lib/content.js';
import { planets, SESSION_SIZE } from '../config.js';
import { getProgress, skillState } from '../lib/storage.js';
import { buildSession } from '../lib/session.js';
import { finishPlanetSession } from '../lib/rewards.js';
import { sfx } from '../lib/sound.js';
import { Companion, Btn, Rich, StemText, LoadFailed } from '../components/Bits.jsx';
import { Choices } from '../components/Choices.jsx';
import { StarIcon, UiIcon } from '../components/Icons.jsx';
import { newRun, runStep, recordAnswer } from './engine.js';
import { isPhone } from './parts.jsx';

const LAYOUT = { grid2: 'grid', list: 'list', row4: 'row' };
const DOUBLE_TAP_MS = 450;

// Right answers in a row, on the first try, at the end of the list.
const streakOf = (results) => {
  let n = 0;
  while (n < results.length && results[results.length - 1 - n].firstTry) n++;
  return n;
};

// [general, specific]
export function hintsOf(module, item) {
  if (module.hints) return module.hints(item);
  if (item.hints) return item.hints.map((h) => tx(h.key, h.vars));
  return [t('s2.hint.' + item.skill.slice(3)), item.hintText].filter(Boolean);
}

export function instrOf(module, item) {
  const own = module.instr ? module.instr(item) : undefined;
  return own === undefined ? tx(planets.find((p) => p.id === item.skill).instrKey) : own;
}

export const Options = ({ module, item, ...rest }) => (
  <Choices
    options={item.options}
    layout={LAYOUT[module.optionsLayout] || 'list'}
    variant={'s2'}
    render={(option, index) => <module.Option item={item} option={option} index={index} />}
    {...rest}
  />
);

export function Solution({ module, item, picked, title }) {
  return (
    <div class="s2-solution">
      <p class="bubble-title">{title}</p>
      <p class="solution-line">
        <span>{t('feedback.answerWas')}</span>
        <span class="choice-label">{t('mc.label.' + (item.answer + 1))}</span>
        <strong><module.Option item={item} option={item.options[item.answer]} index={item.answer} /></strong>
      </p>
      <module.Explain item={item} picked={picked} />
    </div>
  );
}

function Cheer({ companion, firstTry }) {
  const [text] = useState(() => (firstTry ? t('feedback.correct.' + (1 + Math.floor(Math.random() * 4))) : t('feedback.secondTry')));
  useEffect(() => {
    const id = setTimeout(() => sfx.star(), 420); // as the star pops in
    return () => clearTimeout(id);
  }, []);
  return (
    <div class="s2-cheer" role="status">
      <div class="confetti s2-confetti" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <span style={{ '--i': i }} key={i} />)}</div>
      <Companion id={companion} size={120} mood="happy" />
      <p class="cheer">{text}</p>
      <span class="star-pop"><StarIcon size={72} /></span>
    </div>
  );
}

export function Run({ profile, skill, content, module, onQuit, onFinish }) {
  const pid = profile.id;
  const [st] = useState(() => skillState(getProgress(pid), skill));
  const [s, setS] = useState(null);
  const [failed, setFailed] = useState(false);
  const [prep, setPrep] = useState(null);
  const [prepOpen, setPrepOpen] = useState(false);
  const [why, setWhy] = useState(false);
  const live = useRef(null); // the newest state, so two taps in one frame are judged one after the other
  const at = useRef({ question: 0, phase: 0 });
  const scroll = useRef(null);
  const card = useRef(null);

  const enter = (next) => { // a new question
    at.current.question = performance.now();
    setPrep(null);
    setWhy(false);
    setPrepOpen(prepOf(module, next.items[next.idx]) === 'first');
  };
  useEffect(() => {
    let alive = true;
    buildSession({ pid, skill, level: st.level, sessions: st.sessions, content }).then(
      ({ items }) => {
        if (!alive) return;
        if (!items.length) return setFailed(true);
        live.current = newRun(items.slice(0, SESSION_SIZE));
        enter(live.current);
        setS(live.current);
      },
      () => alive && setFailed(true),
    );
    return () => (alive = false);
  }, []);

  // Each question starts at its top; a new message starts at its own top.
  const shownAs = s && `${s.idx}.${s.phase}.${why}.${prepOpen}`;
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
    if (card.current && s && s.phase !== 'hint') card.current.scrollTop = 0;
  }, [shownAs]);
  useEffect(() => { // hints open under the options: bring them into view
    const el = s && s.phase === 'hint' && !prepOpen && scroll.current && scroll.current.querySelector('.bubble');
    if (el && !isPhone()) el.scrollIntoView({ block: 'nearest' });
  }, [shownAs, s && s.hint]);
  // A phone scrolls question and answers as one page (phone.css). What just opened comes into view, and the answers
  // stay in view with it: a hint that is too long for both is cut at its end, not at its start.
  useEffect(() => {
    if (!s || !scroll.current || !isPhone()) return;
    const show = (sel) => {
      const el = scroll.current.querySelector(sel);
      if (el) el.scrollIntoView({ block: 'nearest' });
    };
    if (s.phase === 'answer' && !prepOpen) card.current.parentElement.scrollTop = 0;
    else show(prepOpen ? '.prep' : s.phase === 'explain' || why ? '.s2-solution' : s.phase === 'correct' ? '.s2-cheer' : '.bubble');
    if (s.phase === 'hint' && !prepOpen) show(s.hint > 1 ? '.hint-text:last-child' : '.choices');
  }, [shownAs, s && s.hint]);

  if (failed) return <LoadFailed onBack={onQuit} label={t('s2.play.quit')} />;
  if (!s) return <main class="play-main play-wait"><div class="loader" aria-busy="true" /></main>;

  const item = s.items[s.idx];
  if (import.meta.env.DEV) window.__khItem = item; // dev-only hook for the QA scripts

  function act(action) {
    const prev = live.current;
    const now = performance.now();
    // "check" and "continue" share a place: the second tap of a double tap must not skip the feedback
    if (action.type === 'next' && now - at.current.phase < DOUBLE_TAP_MS) return;
    const next = runStep(prev, action);
    if (next === prev) return;
    live.current = next;
    setS(next);
    if (next.phase !== prev.phase || next.idx !== prev.idx) at.current.phase = now;
    if (action.type === 'check') {
      if (next.phase === 'correct') sfx.correct(next.attempt === 1 ? streakOf(prev.results) : 0);
      else sfx.tryAgain();
    }
    if (action.type === 'moreHint') sfx.hint();
    if (next.results.length > prev.results.length) recordAnswer(pid, item, next.results[next.results.length - 1], st.sessions, Math.round(now - at.current.question));
    if (next.done) onFinish(finishPlanetSession(profile, { skill, results: next.results }));
    else if (next.idx !== prev.idx) enter(next);
  }

  const { phase, attempt, choice, picked, marks } = s;
  const over = phase === 'correct' || phase === 'explain';
  const solution = phase === 'explain' || why;
  const instr = instrOf(module, item);
  const prepMode = prepOf(module, item);
  const askPrep = prepMode === 'ask' && !over && !prepOpen && !(prep && prep.named);
  const hints = hintsOf(module, item);

  return (
    <>
      <header class="ptop">
        <button type="button" class="corner-btn" onClick={onQuit} aria-label={t('s2.play.quit')}>
          <UiIcon id="close" />
        </button>
        <div class="dots" aria-hidden="true">
          {s.items.map((x, i) => <span class={`dot ${s.results[i] ? (s.results[i].firstTry ? 'ok' : 'miss') : i === s.idx ? 'now' : ''}`} key={i} />)}
        </div>
        <span class="ptop-count">{t('practice.progress', { n: s.idx + 1, total: s.items.length })}</span>
      </header>

      <main class={`play-main phase-${phase} ${prepOpen ? 'is-prep' : ''} ${s.idx ? 'q-later' : ''}`}>
        <section class="play-q" ref={card}>
          <div class={`qcard ${attempt === 2 && phase !== 'correct' ? (phase === 'hint' ? 'shake-0' : 'shake-1') : ''}`} key={s.idx}>
            {item.review && <span class="review-tag">{t('practice.review')}</span>}
            {instr && <p class="instr"><Rich text={instr} /></p>}
            <module.Question item={item} selected={choice} phase={phase} attempt={attempt} picked={picked} prep={prep} />
            {askPrep && (
              <button type="button" class="prep-btn" onClick={() => (sfx.hint(), setPrepOpen(true))}>
                <UiIcon id="bulb" size={28} />
                <span>{module.prepLabel()}</span>
              </button>
            )}
          </div>
        </section>

        <section class="play-a">
          <div class="play-scroll" ref={scroll}>
            {prepOpen ? (
              <module.Prep item={item} prep={prep} setPrep={setPrep} onReady={() => setPrepOpen(false)} key={s.idx} />
            ) : solution ? (
              <Solution module={module} item={item} picked={picked} title={t(why ? 's2.play.whyTitle' : 'feedback.explain')} />
            ) : (
              <>
                <Options module={module} item={item} selected={choice} onSelect={(i) => act({ type: 'select', i })} marks={marks} locked={over} />
                {phase === 'hint' && (
                  <div class="bubble hint" role="status">
                    <Companion id={profile.companion} size={64} mood="think" />
                    <div>
                      <p class="mistake"><StemText text={tx('s2.mistake.' + item.mistakes[picked])} /></p>
                      {hints.slice(0, s.hint).map((h, i) => (
                        <p class="hint-text" key={i}><UiIcon id="bulb" size={24} /> <span><StemText text={h} /></span></p>
                      ))}
                    </div>
                  </div>
                )}
                {phase === 'correct' && <Cheer companion={profile.companion} firstTry={attempt === 1} />}
              </>
            )}
          </div>
          {!prepOpen && (
            <div class="play-foot">
              {over ? (
                <>
                  {phase === 'correct' && !why && <Btn kind="ghost" onClick={() => (sfx.hint(), setWhy(true))}>{t('s2.play.why')}</Btn>}
                  <Btn kind="primary" onClick={() => act({ type: 'next' })}>{t('common.continue')}</Btn>
                </>
              ) : (
                <>
                  {phase === 'hint' && s.hint < hints.length && <Btn kind="ghost" onClick={() => act({ type: 'moreHint' })}>{t('s2.play.more')}</Btn>}
                  <Btn kind="check" onClick={() => act({ type: 'check' })} disabled={choice == null}>{t('common.check')}</Btn>
                </>
              )}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export const prepOf = (module, item) => (!module.Prep ? null : module.prep ? module.prep(item) : 'first');
