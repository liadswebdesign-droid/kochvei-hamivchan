// A planet of the space world: its picture and a short path with three stops (discover, practise, a chapter like in the
// test). Everything is open from the first visit; the path only suggests where to start. The play itself is in
// src/planets/. `start` = 'practice' skips the path (the results screen's "another round").
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../lib/content.js';
import { planets, SESSION_SIZE } from '../config.js';
import { getProgress, skillState } from '../lib/storage.js';
import { planetAvailable, reviewCount } from '../lib/session.js';
import { Companion, Btn, StarRow } from '../components/Bits.jsx';
import { StarIcon, UiIcon } from '../components/Icons.jsx';
import { MODULES } from '../planets/index.js';
import { hasDiscovered, markDiscovered } from '../planets/engine.js';
import { Run } from '../planets/Run.jsx';
import { Chapter } from '../planets/Chapter.jsx';
import { useTapGuard } from '../planets/parts.jsx';
import { Sky, PlanetArt } from './SpaceMap.jsx';
import '../planets/planet.css';
import '../planets/phone.css';

// The device's back button: inside a stop it leads to the path, on the path to the space map. One history entry is kept
// for as long as a planet is open; it is reused on the next visit, so entries never pile up.
function useDeviceBack(onBack) {
  const handler = useRef(onBack);
  handler.current = onBack;
  useEffect(() => {
    const hold = () => (history.state && history.state.khPlanet) || history.pushState({ khPlanet: true }, '');
    const back = () => {
      if (handler.current() !== 'left') hold();
    };
    hold();
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
}

function Stop({ id, icon, sub, badge, suggested, onClick }) {
  return (
    <button type="button" class={`stop stop-${id} ${suggested ? 'suggested' : ''}`} onClick={onClick}>
      {suggested && <span class="stop-here">{t('s2.stop.here')}</span>}
      <span class="stop-disc">{icon}</span>
      <span class="stop-sign">
        <span class="stop-title">{t('s2.stop.' + id)}</span>
        <span class="stop-sub">{sub}</span>
      </span>
      {badge && <span class="planet-badge">{badge}</span>}
    </button>
  );
}

function Home({ profile, planet, content, onStop }) {
  const st = skillState(getProgress(profile.id), planet.id);
  const discovered = hasDiscovered(profile.id, planet.id);
  const review = reviewCount(profile.id, planet.id, content);
  const line = !discovered && !st.sessions ? 's2.home.first' : review ? 's2.home.review' : 's2.home.again';
  return (
    <main class="home">
      <div class="home-planet">
        <PlanetArt planet={planet} />
        <div class="home-level">
          <span class="pips" aria-hidden="true">{[1, 2, 3].map((n) => <span class={n <= st.level ? 'on' : ''} key={n} />)}</span>
          <span>{t('map.level', { n: st.level })}</span>
          <StarRow n={st.best} size={26} />
        </div>
      </div>
      <div class="home-side">
        <div class="s2-say home-say">
          <Companion id={profile.companion} size={132} />
          <p>{t(line)}</p>
        </div>
        <div class="path">
          <svg class="path-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M84 30C66 66 60 66 50 50S30 30 16 66" /></svg>
          <Stop id="discover" icon={<UiIcon id="search" size={58} />} sub={t('s2.stop.discover.sub')} suggested={!discovered && !st.sessions} onClick={() => onStop('discover')} />
          <Stop id="practice" icon={<StarIcon size={70} />} sub={t('s2.stop.practice.sub', { n: SESSION_SIZE })} badge={review ? t('map.review', { n: review }) : null} suggested={discovered && !st.sessions} onClick={() => onStop('practice')} />
          <Stop id="chapter" icon={<UiIcon id="passage" size={58} />} sub={st.chapterBest > 0 ? t('s2.chapter.best', { n: st.chapterBest }) : t('s2.stop.chapter.sub')} onClick={() => onStop('chapter')} />
        </div>
      </div>
    </main>
  );
}

export function Planet({ profile, skill, content, start, onQuit, onFinish, onAlbum }) {
  const planet = planets.find((p) => p.id === skill);
  const module = MODULES[skill];
  const ready = !!module && planetAvailable(skill, content);
  const [stop, setStop] = useState(ready && start ? start : 'home');
  const [chapter, setChapter] = useState(0); // "another chapter" starts a fresh one
  const askQuit = useRef(null);
  const home = () => setStop('home');
  useDeviceBack(() => {
    if (stop === 'home') {
      onQuit();
      return 'left';
    }
    return stop === 'chapter' ? askQuit.current() : home();
  });

  const guard = useTapGuard(stop);

  let body;
  if (!ready) {
    body = (
      <main class="planet-body">
        <div class="planet-card">
          <Companion id={profile.companion} size={150} />
          <p class="planet-note">{t('s2.planet.notReady')}</p>
          <Btn onClick={onQuit}>{t('s2.planet.back')}</Btn>
        </div>
      </main>
    );
  } else if (stop === 'discover') {
    body = (
      <module.Discover
        companion={profile.companion}
        onDone={() => {
          markDiscovered(profile.id, skill);
          home();
        }}
      />
    );
  } else if (stop === 'practice') {
    body = <Run profile={profile} skill={skill} content={content} module={module} onQuit={home} onFinish={onFinish} />;
  } else if (stop === 'chapter') {
    body = <Chapter key={chapter} profile={profile} skill={skill} content={content} module={module} askQuit={askQuit} onHome={home} onAgain={() => setChapter(chapter + 1)} onAlbum={onAlbum} />;
  } else body = <Home profile={profile} planet={planet} content={content} onStop={setStop} />;

  return (
    <div class={`screen space planet-screen at-${ready ? stop : 'closed'}`} style={{ '--c': planet.color, '--deep': planet.deep }} onClickCapture={guard}>
      <Sky />
      {(!ready || stop === 'home' || stop === 'discover') && (
        <header class="ptop">
          <button type="button" class="corner-btn" onClick={stop === 'home' ? onQuit : home} aria-label={t(stop === 'home' ? 's2.planet.back' : 's2.play.quit')}>
            <UiIcon id={stop === 'home' ? 'back' : 'close'} />
          </button>
          <h1 class="planet-h">{t(planet.titleKey)}</h1>
        </header>
      )}
      {body}
    </div>
  );
}
