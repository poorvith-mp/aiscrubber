// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { ROUTES } from '../src/lib/navigation';
import { _resetSiteText, siteList, siteText } from '../src/lib/siteText';

const root = path.resolve(__dirname, '..');
const schema = JSON.parse(fs.readFileSync(path.join(root, 'public', '_kit', 'content-schema.json'), 'utf8'));
const fields: Array<{ key: string; type: string; default: string; itemFields?: Array<{ key: string }> }> = schema.groups.flatMap((g: { fields: unknown[] }) => g.fields);
const byKey = new Map(fields.map((f) => [f.key, f]));

const SOURCES = ['src/App.tsx', 'src/components/SiteFooter.tsx', 'src/components/HomeWorkspace.tsx', 'src/components/AboutWorkspace.tsx', 'src/components/LegalWorkspace.tsx', 'src/components/DocsWorkspace.tsx'];
const TEXT_CALL = /siteText\(\s*'([^']+)',\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*,?\s*\)/g;
const LIST_CALL = /siteList\(\s*'([^']+)',\s*([A-Z_]+)\s*\)/g;

function codeDefaults() {
  const text = new Map<string, string>();
  const lists = new Map<string, string>();
  for (const file of SOURCES) {
    const src = fs.readFileSync(path.join(root, file), 'utf8');
    for (const m of src.matchAll(TEXT_CALL)) text.set(m[1], new Function(`return ${m[2]}`)());
    for (const m of src.matchAll(LIST_CALL)) lists.set(m[1], m[2]);
  }
  return { text, lists };
}

function fakeDocument(json: string | null) {
  (globalThis as { document?: unknown }).document = {
    getElementById: (id: string) => (id === '__site_content' && json !== null ? { textContent: json } : null),
  };
  _resetSiteText();
}

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
  _resetSiteText();
});

describe('content schema', () => {
  test('is well formed and names this site', () => {
    expect(schema.site).toBe('aiscrubber');
    expect(new Set(fields.map((f) => f.key)).size).toBe(fields.length);
    for (const f of fields) {
      expect(['text', 'long', 'image', 'list']).toContain(f.type);
      expect(typeof f.default).toBe('string');
      if (f.type === 'list') {
        const items = JSON.parse(f.default);
        expect(Array.isArray(items)).toBe(true);
        for (const item of items) expect(Object.keys(item).sort()).toEqual(f.itemFields!.map((i) => i.key).sort());
      }
    }
  });

  test('every default matches the text in the code, and every key in the code is in the schema', () => {
    const { text, lists } = codeDefaults();
    expect(text.size).toBeGreaterThan(0);
    for (const [key, fallback] of text) expect(byKey.get(key)?.default, key).toBe(fallback);
    for (const key of lists.keys()) expect(byKey.get(key)?.type, key).toBe('list');
    const inCode = new Set([...text.keys(), ...lists.keys()]);
    for (const f of fields) if (!f.key.startsWith('page:')) expect(inCode.has(f.key), f.key).toBe(true);
  });

  test('list defaults match the code constants', async () => {
    const home = await import('../src/components/HomeWorkspace');
    const docs = await import('../src/components/DocsWorkspace');
    const consts: Record<string, unknown> = { ...home, ...docs };
    for (const [key, name] of codeDefaults().lists) expect(JSON.parse(byKey.get(key)!.default), key).toEqual(consts[name]);
  });

  test('page title and description defaults match index.html', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    expect(html).toContain(`<title>${byKey.get('page:/:title')!.default}</title>`);
    expect(html).toContain(`<meta name="description" content="${byKey.get('page:/:description')!.default}" />`);
  });

  test('every page address has editable title and description defaults that match the app', () => {
    for (const { path: page, title, description } of Object.values(ROUTES)) {
      expect(byKey.get(`page:${page}:title`)?.default, page).toBe(title);
      expect(byKey.get(`page:${page}:description`)?.default, page).toBe(description);
    }
  });
});

describe('siteText', () => {
  test('returns the fallback when nothing is published', () => {
    fakeDocument(null);
    expect(siteText('home.hero.intro', 'today')).toBe('today');
    expect(siteList('home.stats', [{ value: '1', label: 'a' }])).toEqual([{ value: '1', label: 'a' }]);
  });

  test('returns published text and lists', () => {
    fakeDocument(JSON.stringify({ 'home.hero.intro': 'new', 'home.stats': JSON.stringify([{ value: '2', label: 'b', extra: 'x' }]) }));
    expect(siteText('home.hero.intro', 'today')).toBe('new');
    expect(siteList('home.stats', [{ value: '1', label: 'a' }])).toEqual([{ value: '2', label: 'b' }]);
  });

  test('keeps fallbacks when the published JSON is broken', () => {
    fakeDocument('{not json');
    expect(siteText('home.hero.intro', 'today')).toBe('today');
    fakeDocument(JSON.stringify({ 'home.stats': 'not a list' }));
    expect(siteList('home.stats', [{ value: '1', label: 'a' }])).toEqual([{ value: '1', label: 'a' }]);
  });
});
