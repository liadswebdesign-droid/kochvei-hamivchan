// The bar at the top of both maps (sea and space): who is playing, countdown, streak, stars, album. Also the button
// that travels between the two worlds.
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { t } from '../lib/content.js';
import { getProgress } from '../lib/storage.js';
import { unseenStickers, streakDays, getStarsSeen, setStarsSeen } from '../lib/rewards.js';
import { Companion } from './Bits.jsx';
import { UiIcon, StarIcon } from './Icons.jsx';
import { flyStars } from './Celebrate.jsx';

// Whole days from the device's today to the test date (local calendar days).
export function daysUntil(dateStr, now = new Date()) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const test = new Date(y, m - 1, d);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((test - today) / 86400000);
}

// Milliseconds from `now` to the next local midnight (a calendar-date step, so a DST day of 23 or 25 hours is right).
export function msToMidnight(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
}

// The app can stay open on the map for days (fullscreen PWA, tablet asleep in between): the count is recomputed at the
// next local midnight and whenever the app becomes visible again, not only when the map is first drawn.
function useToday() {
  const [, setTick] = useState(0);
  useEffect(() => {
    let timer;
    const refresh = () => setTick((x) => x + 1);
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        refresh();
        arm();
      }, msToMidnight() + 1000);
    };
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      refresh();
      arm(); // timers do not run while the tablet sleeps: aim again from the real time
    };
    arm();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, []);
}

// "N days to the test"; null once the day has passed.
export function daysText(dateStr) {
  const n = daysUntil(dateStr);
  if (n < 0) return null;
  return n === 0 ? t('map.countdown.today') : n === 1 ? t('map.countdown.one') : t('map.countdown', { n });
}

// `getText` runs again whenever the day may have changed; null = no chip.
function Countdown({ getText }) {
  useToday();
  const text = getText();
  if (!text) return null;
  return (
    <div class="chip chip-count">
      <UiIcon id="flag" size={24} />
      <span>{text}</span>
    </div>
  );
}

export function MapTopBar({ profile, countdown, onSwitch, onAlbum }) {
  const progress = getProgress(profile.id);
  // T5: stars earned since the map was last shown fly in from the middle and the counter ticks up as they land.
  const starsRef = useRef(null);
  const [seen] = useState(() => getStarsSeen(profile));
  const [shownStars, setShownStars] = useState(seen == null ? progress.stars : Math.min(seen, progress.stars));
  useLayoutEffect(() => {
    const from = shownStars;
    const gained = progress.stars - from;
    setStarsSeen(profile, progress.stars);
    if (gained <= 0) return;
    return flyStars(gained, starsRef.current, (k) => setShownStars(from + k));
  }, []);
  const unseen = unseenStickers(profile).length;
  const streak = streakDays(profile);
  return (
    <header class="topbar">
      <button type="button" class="me" onClick={onSwitch} aria-label={t('profile.switch')}>
        <Companion id={profile.companion} size={56} />
        <span class="me-name" dir="auto">{t('map.hello', { name: profile.name })}</span>
        <span class="me-swap"><UiIcon id="swap" size={22} /></span>
      </button>
      <div class="topbar-chips">
        <Countdown getText={countdown} />
        {streak >= 2 && (
          <div class="chip chip-streak">
            <UiIcon id="flame" size={26} />
            <span>{t('map.streak', { n: streak })}</span>
          </div>
        )}
        <div class="chip chip-stars" ref={starsRef}>
          <StarIcon size={28} />
          <span>{t('map.stars', { n: shownStars })}</span>
        </div>
        <button type="button" class="chip chip-album" onClick={onAlbum}>
          <UiIcon id="album" size={28} />
          <span>{t('map.album')}</span>
          {unseen > 0 && <span class="chip-badge">{unseen}</span>}
        </button>
      </div>
    </header>
  );
}

const ROCKET = (
  <svg viewBox="0 0 64 64" width="66" height="66" aria-hidden="true">
    <g stroke="#2d2442" stroke-width="2.6" stroke-linejoin="round" transform="rotate(38 32 32)">
      <path d="M26 46c0 6 3 9 6 14 3-5 6-8 6-14z" fill="#ffc933" />
      <path d="M21 32c-7 4-9 9-9 17l11-5zM43 32c7 4 9 9 9 17l-11-5z" fill="#ff7a45" />
      <path d="M32 4c-9 8-12 18-12 27 0 6 1 11 3 15h18c2-4 3-9 3-15 0-9-3-19-12-27z" fill="#fff" />
      <path d="M32 4c-5 4-8 9-10 14h20C40 13 37 8 32 4z" fill="#ff7a45" />
      <circle cx="32" cy="29" r="6" fill="#7cd3f0" />
    </g>
  </svg>
);
const SEA_ISLAND = (
  <svg viewBox="0 0 64 64" width="70" height="70" aria-hidden="true">
    <g stroke="#2d2442" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
      <path d="M12 44c2-9 10-13 20-13s18 4 20 13z" fill="#ffe3ad" />
      <path d="M33 33c-2-6-2-11 1-17" fill="none" stroke="#8a5a2b" stroke-width="5" />
      <path d="M34 16c-6-5-13-3-15 3 5-2 9-2 15-3zM34 16c6-6 14-4 16 3-6-2-10-2-16-3zM34 16c-1-6 3-10 9-10-2 4-4 7-9 10z" fill="#7fd18b" />
      <path d="M6 46c4-4 8-4 13 0s9 4 13 0 9-4 13 0 9 4 13 0v8c-4 4-8 4-13 0s-9-4-13 0-9 4-13 0-9-4-13 0z" fill="#fff" />
    </g>
  </svg>
);

// `to` = the world this button leads to.
export function TravelButton({ to, onTravel }) {
  return (
    <button type="button" class={`travel travel-${to}`} onClick={() => onTravel(to)}>
      <span class="travel-art">{to === 'space' ? ROCKET : SEA_ISLAND}</span>
      <span class="travel-sign">{t(to === 'space' ? 's2.travel.space' : 's2.travel.sea')}</span>
    </button>
  );
}
