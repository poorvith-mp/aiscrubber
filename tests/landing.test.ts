import { describe, expect, test } from 'vitest';
import { HERO_SAMPLE, HERO_SAMPLE_SECRETS, HOME_TASKS, HOME_HERO_CTA, heroSampleScrubbed } from '../src/lib/landing';
import { NAV_ITEMS } from '../src/lib/navigation';

const TOOL_VIEWS = ['scrub', 'watermark', 'images'];

describe('landing page routing', () => {
  test('every task row opens a real route', () => {
    const routes = new Set(NAV_ITEMS.map(({ id }) => id));
    for (const task of HOME_TASKS) expect(routes.has(task.view as never), task.view).toBe(true);
  });

  test('task rows cover each tool exactly once', () => {
    expect(HOME_TASKS.map(({ view }) => view).sort()).toEqual([...TOOL_VIEWS].sort());
  });

  test('the hero CTAs open the scrubber and the docs', () => {
    expect(HOME_HERO_CTA.primary).toBe('scrub');
    expect(HOME_HERO_CTA.secondary).toBe('docs');
  });
});

describe('hero sample', () => {
  test('the scrubbed sample leaks none of the raw values', () => {
    const scrubbed = heroSampleScrubbed();
    expect(HERO_SAMPLE_SECRETS.length).toBeGreaterThan(3);
    for (const secret of HERO_SAMPLE_SECRETS) {
      expect(HERO_SAMPLE).toContain(secret);
      expect(scrubbed, secret).not.toContain(secret);
    }
  });

  test('the scrubbed sample is made of tokens', () => {
    expect(heroSampleScrubbed()).toMatch(/\[EMAIL_1\]/);
    expect(heroSampleScrubbed()).toMatch(/\[CARD_1\]/);
  });
});

describe('landing facts match the code', () => {
  test('rule packs listed on the page match packs/*.json', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { HOME_PACKS } = await import('../src/lib/landing');
    const dir = path.resolve(__dirname, '..', 'packs');
    const files = fs.readdirSync(dir).filter((f: string) => f.endsWith('.json'));
    expect(HOME_PACKS.map((p) => p.name).sort()).toEqual(files.map((f: string) => f.replace('.json', '')).sort());
    for (const pack of HOME_PACKS) {
      const json = JSON.parse(fs.readFileSync(path.join(dir, `${pack.name}.json`), 'utf8'));
      expect(pack.tokens, pack.name).toEqual(json.customRules.map((r: { token: string }) => r.token));
    }
  });

  test('the detector count shown is the engine count', async () => {
    const { HOME_DETECTOR_COUNT } = await import('../src/lib/landing');
    const { detectorDefinitions } = await import('../src/lib/scrubCore.js');
    expect(HOME_DETECTOR_COUNT).toBe(detectorDefinitions.length);
  });

  test('every FAQ has a question and an answer', async () => {
    const { HOME_FAQS } = await import('../src/lib/landing');
    expect(HOME_FAQS.length).toBeGreaterThanOrEqual(4);
    for (const faq of HOME_FAQS) {
      expect(faq.q.endsWith('?')).toBe(true);
      expect(faq.a.length).toBeGreaterThan(20);
    }
  });
});
