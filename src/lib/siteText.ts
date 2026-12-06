// Text published from the admin. The site Worker puts it in <script type="application/json" id="__site_content">.
// With nothing published (or in `npm run dev`), every call returns its fallback: the text in the code today.
// Contract: admin repo docs/build-orders/09-sites-platform/contracts.md, section 2.

let entries: Record<string, string> | null = null;

function load(): Record<string, string> {
  if (entries) return entries;
  entries = {};
  try {
    const el = typeof document === 'undefined' ? null : document.getElementById('__site_content');
    const parsed: unknown = el ? JSON.parse(el.textContent || '{}') : {};
    if (parsed && typeof parsed === 'object') {
      for (const [key, value] of Object.entries(parsed)) if (typeof value === 'string') entries[key] = value;
    }
  } catch {
    // Bad JSON: keep the fallbacks.
  }
  return entries;
}

/** Published text for `key`, or `fallback`. Always plain text. */
export function siteText(key: string, fallback: string): string {
  const value = load()[key];
  return typeof value === 'string' && value.trim() !== '' ? value : fallback;
}

/** A published list (JSON array of objects with string fields), or `fallback` when missing or malformed. */
export function siteList<T extends Record<string, string>>(key: string, fallback: T[]): T[] {
  const raw = load()[key];
  if (typeof raw !== 'string') return fallback;
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list) || list.length === 0) return fallback;
    const fields = Object.keys(fallback[0] || {});
    return list
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => Object.fromEntries(fields.map((f) => [f, typeof item[f] === 'string' ? item[f] : ''])) as T);
  } catch {
    return fallback;
  }
}

/** Test hook: forget the cached entries. */
export function _resetSiteText(): void {
  entries = null;
}
