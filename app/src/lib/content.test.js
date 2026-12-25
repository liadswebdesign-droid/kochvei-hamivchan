import { describe, it, expect, vi } from 'vitest';
import { loadCore } from './content.js';

describe('loadCore passage pools', () => {
  it('keeps exam-only passages out of `passages` (practice, review, Detective) and in `examPassages`', async () => {
    const files = {
      'manifest.json': { optional: [] },
      'ui.json': {},
      'word-problems.json': [],
      'passages/index.json': [
        { id: 'inf-01', kind: 'informational', level: 2 },
        { id: 'story-01', kind: 'story', level: 2 },
        { id: 'exam-inf-01', kind: 'informational', level: 2, pool: 'exam' },
        { id: 'exam-story-01', kind: 'story', level: 2, pool: 'exam' },
      ],
    };
    vi.stubGlobal('fetch', async (url) => {
      const key = String(url).replace(/^.*content\//, '');
      return files[key] ? { ok: true, json: async () => files[key] } : { ok: false, status: 404 };
    });
    const c = await loadCore();
    expect(c.passages.map((p) => p.id)).toEqual(['inf-01', 'story-01']);
    expect(c.examPassages.map((p) => p.id)).toEqual(['exam-inf-01', 'exam-story-01']);
  });
});

describe('loadCore Stage B banks', () => {
  const boot = async (optional, files) => {
    vi.resetModules(); // the loader caches files by name
    vi.stubGlobal('fetch', async (url) => {
      const key = String(url).replace(/^.*content\//, '');
      const all = { 'manifest.json': { optional }, 'ui.json': {}, 'word-problems.json': [], 'passages/index.json': [], ...files };
      if (all[key] === 'offline') throw new Error('Failed to fetch');
      return key in all ? { ok: true, json: async () => all[key] } : { ok: false, status: 404 };
    });
    return (await import('./content.js')).loadCore();
  };
  it('loads the banks the manifest lists; the others are empty lists', async () => {
    const c = await boot(['stage2/pairs.json'], { 'stage2/pairs.json': [{ id: 's2p-001' }] });
    expect(c.stage2).toEqual({ pairs: [{ id: 's2p-001' }], sentences: [], problems: [] });
  });
  it('a bank that is missing, offline or not a list never stops the app from starting', async () => {
    const c = await boot(['stage2/pairs.json', 'stage2/sentences.json', 'stage2/problems.json'], { 'stage2/sentences.json': 'offline', 'stage2/problems.json': {} });
    expect(c.stage2).toEqual({ pairs: [], sentences: [], problems: [] });
  });
});

describe('tx', () => {
  it('writes מֵ before a number whose name starts with א or ע, and מִ before the others', async () => {
    const files = { 'manifest.json': { optional: [] }, 'ui.json': { from: 'גָּדוֹל מִ־{n}' }, 'word-problems.json': [], 'passages/index.json': [] };
    vi.stubGlobal('fetch', async (url) => {
      const key = String(url).replace(/^.*content\//, '');
      return files[key] ? { ok: true, json: async () => files[key] } : { ok: false, status: 404 };
    });
    vi.resetModules(); // the loader caches files by name
    const { loadCore: load, tx } = await import('./content.js');
    await load();
    const e = [1, 4, 5, 10, 11, 14, 15, 20, 28, 40, 54, 400];
    const i = [2, 3, 6, 7, 8, 9, 12, 13, 16, 17, 18, 19, 30, 34, 60, 75, 80, 99, 100, 300];
    for (const n of e) expect(tx('from', { n })).toBe('גָּדוֹל מֵ־' + n);
    for (const n of i) expect(tx('from', { n })).toBe('גָּדוֹל מִ־' + n);
    vi.unstubAllGlobals();
  });
});
