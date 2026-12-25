import { stripBold } from './rich.js';

// Loads the vocalized content from public/content/ (copied from content/build by `npm run content`).
const BASE = import.meta.env.BASE_URL + 'content/';

let ui = {};
const cache = new Map();

async function getJSON(path, optional = false) {
  if (cache.has(path)) return cache.get(path);
  const res = await fetch(BASE + path);
  if (!res.ok) {
    if (optional) return null;
    throw new Error(`content ${path}: ${res.status}`);
  }
  const data = await res.json();
  cache.set(path, data);
  return data;
}

export async function loadCore() {
  const [manifest, uiData, allPassages, wordProblems] = await Promise.all([
    getJSON('manifest.json'),
    getJSON('ui.json'),
    getJSON('passages/index.json'),
    getJSON('word-problems.json'),
  ]);
  ui = uiData;
  const has = (f) => manifest.optional.includes(f);
  const [pictureRiddles, ...bonus] = await Promise.all([
    has('picture-riddles.json') ? getJSON('picture-riddles.json') : [],
    ...['analogies', 'series', 'shape-series', 'sentences', 'odd-one-out'].map((b) => (has(`bonus/${b}.json`) ? getJSON(`bonus/${b}.json`) : [])),
  ]);
  // Stage B banks (space world). A bank that is missing or fails to load is an empty list: its planet is "not ready
  // yet", and the rest of the app starts as usual.
  const bank = (f) => (has(f) ? getJSON(f).catch(() => null) : Promise.resolve(null));
  const [pairs, sentences, problems] = (await Promise.all(['stage2/pairs.json', 'stage2/sentences.json', 'stage2/problems.json'].map(bank)))
    .map((x) => (Array.isArray(x) ? x : []));
  // Exam-only passages (pool: 'exam') belong to the mock exam alone; practice, review and the Detective game never see them.
  const passages = allPassages.filter((p) => p.pool !== 'exam');
  const examPassages = allPassages.filter((p) => p.pool === 'exam');
  return { manifest, passages, examPassages, wordProblems, pictureRiddles, bonus: bonus.flat(), stage2: { pairs, sentences, problems } };
}

export const loadPassage = (id) => getJSON(`passages/${id}.json`);

// UI text lookup: t('map.stars', { n: 5 }). Every Hebrew string in the app comes through here.
// "from {n}": the number is read aloud, and before a word that starts with א or ע the prefix is מֵ, not מִ (מֵ־4 = me-arba).
// True for these numbers in both genders.
const ME_NUMBER = /^(1|4|5|1[0145]|[245]\d|[45]\d\d|1\d{3})$/;
const fixFrom = (s) => s.replace(/מִ־(\d+)/g, (m, n) => (ME_NUMBER.test(n) ? 'מֵ־' + n : m));

// t() returns plain text: any `**bold**` markers are removed, so it is safe in labels, buttons and aria attributes.
// tx() keeps the markers, for text rendered through <Rich> / <StemText> (instructions, the companion's lines, examples).
export function tx(key, vars) {
  let s = ui[key];
  if (s == null) {
    if (import.meta.env.DEV) console.warn('missing ui key', key);
    return key;
  }
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m));
  return vars ? fixFrom(s) : s;
}
export const t = (key, vars) => stripBold(tx(key, vars));
export const hasKey = (key) => ui[key] != null;
