// The planets of numbers and shapes: hints that do not give the answer away, and figures cut up for phones.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { itemFromId } from '../gen/index.js';
import { loadCore } from '../lib/content.js';
import { hints, phoneWindows, workLines } from './numbers.jsx';

const FIGURES = ['nfc', 'nft', 'nfp', 'nfm', 'nff', 'nfa', 'nfr', 'nfb', 'nfh'];
const LEVELS = [1, 2, 3];
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const ui = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../content/src/ui.json'), 'utf8'));
const NO_NUMBERS = 'hint without numbers'; // the real text may still be waiting for its vowel marks
const all = (code, check) => LEVELS.forEach((level) => SEEDS.forEach((seed) => check(itemFromId(`g:${code}:${level}:${seed}`))));

beforeAll(async () => {
  const answers = { 'ui.json': { ...ui, 's2.numbers.hint': NO_NUMBERS }, 'manifest.json': { optional: [] } };
  vi.stubGlobal('fetch', async (url) => ({ ok: true, json: async () => answers[path.basename(String(url))] || [] }));
  await loadCore();
});
afterAll(() => vi.unstubAllGlobals());

describe.each(FIGURES)('%s', (code) => {
  it('never shows the answer in a hint', () => {
    all(code, (item) => {
      const texts = hints(item);
      expect(texts.length, item.id).toBe(item.hints.length);
      for (const text of texts) {
        expect(text, item.id).toBeTruthy();
        expect(text.match(/\d+/g) || [], item.id).not.toContain(String(item.options[item.answer]));
        expect(text, item.id).not.toMatch(/\{\w+\}|^s2\./); // a missing key or number
      }
    });
  });

  it('explains in two lines: a finished example, then the gap with the answer', () => {
    all(code, (item) => {
      const lines = workLines(ui[item.explain.key].replace(/\{(\w+)\}/g, (_, k) => item.explain.vars[k]));
      expect(lines, item.id).toHaveLength(2);
      expect(lines[1].match(/\d+/g), item.id).toContain(String(item.options[item.answer]));
    });
  });

  it('on a phone: every picture is there, and no window is wider than the screen', () => {
    all(code, ({ id, figure }) => {
      const groups = phoneWindows(figure);
      if (!groups) return;
      const windows = groups.flat();
      for (const w of windows) {
        expect(w.to, id).toBeGreaterThan(w.from);
        expect((w.to - w.from) * 0.66, id).toBeLessThanOrEqual(375 - 32);
      }
      const shown = new Set(windows.flatMap((w) => w.figure.instances || []));
      for (const inst of figure.instances || []) expect(shown.has(inst), id).toBe(true);
    });
  });
});
