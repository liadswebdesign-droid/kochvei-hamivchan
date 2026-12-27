// The space world (Stage B): five planets, one per question kind. Same top bar and signs as the sea map.
import { useState } from 'preact/hooks';
import { t } from '../lib/content.js';
import { planets, TEST2_WINDOW } from '../config.js';
import { getProgress, getSettings, skillState } from '../lib/storage.js';
import { planetAvailable, reviewCount } from '../lib/session.js';
import { StarRow } from '../components/Bits.jsx';
import { UiIcon } from '../components/Icons.jsx';
import { MapTopBar, TravelButton, daysText, daysUntil } from '../components/MapTopBar.jsx';
import { sfx } from '../lib/sound.js';
import '../space.css';

// The countdown chip: days to the date the parent set, otherwise the planned months. null (no chip) once the day, or
// the planned window, has passed.
export function stage2Countdown(testDate2) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(testDate2)) return daysText(testDate2);
  return daysUntil(TEST2_WINDOW.to) < 0 ? null : t('s2.map.window');
}

// ---- drawings -------------------------------------------------------------------------------------------------------
// Stars at fixed places ([x, y, radius] on a 160×100 field): a scattered sequence, the same on every visit.
const STARS = Array.from({ length: 90 }, (_, i) => [((i * 61.8034) % 160).toFixed(1), ((i * 37.7124 + (i % 7) * 5.3) % 100).toFixed(1), [0.16, 0.24, 0.34][i % 3]]);
const SPARKLES = [[14, 20], [52, 56], [148, 32], [104, 53], [34, 88], [128, 92]];
export function Sky() {
  return (
    <svg class="space-sky" aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 160 100">
      {STARS.map(([x, y, r]) => <circle cx={x} cy={y} r={r} key={x + y} />)}
      {SPARKLES.map(([x, y]) => <path d={`M${x} ${y - 1.9}q.3 1.6 1.9 1.9q-1.6 .3-1.9 1.9q-.3-1.6-1.9-1.9q1.6-.3 1.9-1.9z`} key={x} />)}
    </svg>
  );
}

// What each drawn planet wears, inside the 200×200 disc (clipped to it).
const MARKS = {
  's2-words': <path class="pl-dark" d="M20 78c40 18 120 18 160-6v20c-44 22-122 20-160 6zM30 138c40 16 104 14 140-4v14c-36 18-100 18-140 4z" />,
  's2-sentences': <path class="pl-dark" d="M10 62c30-14 50 14 84 2s60-14 100 0v16c-40-12-68 0-100 8s-56-14-84-2zM10 142c40-16 60 12 96 0s54-10 84 2v14c-34-10-56 0-86 8s-60-12-94 0z" />,
  's2-problems': <g class="pl-dark"><circle cx="58" cy="62" r="15" /><circle cx="142" cy="54" r="10" /><circle cx="150" cy="146" r="17" /><circle cx="62" cy="152" r="10" /></g>,
  's2-numbers': <path class="pl-dark" d="M34 40c26-16 54-6 48 10s-44 26-60 14 0-16 12-24zM128 138c24-14 52-4 46 14s-40 24-56 12-4-18 10-26z" />,
  's2-shapes': <g class="pl-dark"><path d="M56 40l18 30H38z" /><rect x="126" y="44" width="26" height="26" rx="4" /><circle cx="60" cy="150" r="13" /><path d="M140 132l18 30h-36z" /></g>,
};
const RINGED = ['s2-words', 's2-numbers'];

function DrawnPlanet({ id }) {
  const clip = 'clip-' + id;
  return (
    <svg class="planet-drawn" viewBox="13 5 216 216" aria-hidden="true">
      <defs><clipPath id={clip}><circle cx="100" cy="100" r="84" /></clipPath></defs>
      <g transform="translate(20 20)">
        <circle class="pl-body" cx="100" cy="100" r="84" />
        <g clip-path={`url(#${clip})`}>
          {MARKS[id]}
          <path class="pl-shade" d="M100 16a84 84 0 1 1-70 130c60 34 130-10 124-72-2-24-24-52-54-58z" />
          <ellipse class="pl-light" cx="62" cy="42" rx="26" ry="13" transform="rotate(-36 62 42)" />
        </g>
        <circle class="pl-edge" cx="100" cy="100" r="84" />
        <g class="pl-face">
          <circle cx="72" cy="98" r="8" /><circle cx="128" cy="98" r="8" />
          <circle class="pl-glint" cx="75" cy="95" r="2.8" /><circle class="pl-glint" cx="131" cy="95" r="2.8" />
          <path d="M86 112q14 14 28 0" />
        </g>
        {RINGED.includes(id) && <path class="pl-ring" d="M22 118c-18 12-24 22-18 28 14 14 78 2 126-22s76-52 66-66c-4-6-14-6-30-2" />}
      </g>
    </svg>
  );
}

// The planet's picture; until the file exists (or when it fails to load) the drawn planet stands in, so there is never
// a broken-image icon.
export function PlanetArt({ planet }) {
  const [state, setState] = useState('loading'); // loading | ready | missing
  if (state === 'missing') return <DrawnPlanet id={planet.id} />;
  return (
    <img
      class={`planet-img ${state}`}
      src={import.meta.env.BASE_URL + planet.img}
      alt=""
      draggable={false}
      decoding="async"
      onLoad={() => setState('ready')}
      onError={() => setState('missing')}
    />
  );
}

// ---- screen ---------------------------------------------------------------------------------------------------------
export function SpaceMap({ profile, content, onPlanet, onSwitch, onParent, onAlbum, onTravel }) {
  const progress = getProgress(profile.id);
  const { testDate2 } = getSettings(profile.id);
  return (
    <div class="screen space">
      <Sky />
      <MapTopBar profile={profile} countdown={() => stage2Countdown(testDate2)} onSwitch={onSwitch} onAlbum={onAlbum} />

      <main class="space-main" aria-label={t('s2.world.space')}>
        <div class="planets">
          {planets.map((p, i) => {
            const st = skillState(progress, p.id);
            const available = planetAvailable(p.id, content);
            const rc = reviewCount(profile.id, p.id, content);
            return (
              <button type="button" class={`planet pl-${p.id}`} style={{ '--c': p.color, '--deep': p.deep, '--i': i }} onClick={() => (sfx.land(), onPlanet(p.id))} key={p.id}>
                <span class="planet-ball" aria-hidden="true"><PlanetArt planet={p} /></span>
                <span class="planet-sign">
                  <span class="planet-title">
                    <UiIcon id={p.icon} size={26} />
                    <span>{t(p.titleKey)}</span>
                  </span>
                  <span class="island-meta">
                    {available ? (
                      <>
                        <StarRow n={st.best} size={20} />
                        <span class="island-level">{t('map.level', { n: st.level })}</span>
                      </>
                    ) : (
                      t('map.locked')
                    )}
                  </span>
                </span>
                {rc > 0 && <span class="planet-badge">{t('map.review', { n: rc })}</span>}
              </button>
            );
          })}
        </div>
        <TravelButton to="sea" onTravel={onTravel} />
      </main>
      <button type="button" class="parent-btn" onClick={onParent} aria-label={t('map.parent')}>
        <UiIcon id="gear" size={26} />
      </button>
    </div>
  );
}
