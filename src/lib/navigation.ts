export type ToolView = 'home' | 'scrub' | 'watermark' | 'images' | 'docs' | 'legal' | 'about';

export interface NavItem {
  id: ToolView;
  label: string;
  description: string;
  shortcut: string;
}

export interface NavGroup {
  id: 'text' | 'files' | 'site';
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'text',
    label: 'Text',
    items: [
      { id: 'scrub', label: 'Text Scrubber', description: 'Hide private values, then restore them in the AI reply.', shortcut: '1' },
      { id: 'watermark', label: 'Watermark Cleaner', description: 'Remove invisible Unicode artifacts.', shortcut: '2' },
    ],
  },
  {
    id: 'files',
    label: 'Images',
    items: [
      { id: 'images', label: 'Image Cleaner', description: 'Remove metadata and cover private areas.', shortcut: '3' },
    ],
  },
  {
    id: 'site',
    label: 'Site',
    items: [
      { id: 'home', label: 'Home', description: 'Overview and quick start.', shortcut: 'H' },
      { id: 'docs', label: 'Documentation', description: 'Browser, CLI, and MCP reference.', shortcut: 'D' },
      { id: 'legal', label: 'Privacy & Terms', description: 'Data handling and usage terms.', shortcut: 'L' },
      { id: 'about', label: 'About', description: 'Project and founder.', shortcut: 'A' },
    ],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap(({ items }) => items);
const VIEW_IDS = new Set<ToolView>(NAV_ITEMS.map(({ id }) => id));

/** Links to the tools that were merged in December 2026 keep working. */
const LEGACY_VIEWS: Record<string, ToolView> = { prompt: 'scrub', metadata: 'images', media: 'images' };

/** The route part of a hash: `#scrub?demo=x` is the `scrub` route. */
function routeOf(hash: string) {
  return hash.replace(/^#/, '').split('?')[0];
}

export function viewFromHash(hash: string): ToolView {
  const candidate = routeOf(hash);
  if (candidate in LEGACY_VIEWS) return LEGACY_VIEWS[candidate];
  return VIEW_IDS.has(candidate as ToolView) ? (candidate as ToolView) : 'home';
}

/** The tab a legacy link should open inside its merged tool. */
export function legacySubview(hash: string): 'restore' | 'cover' | null {
  const candidate = routeOf(hash);
  if (candidate === 'prompt') return 'restore';
  if (candidate === 'media') return 'cover';
  return null;
}

/** Each page's address and the title and description search engines and link previews see. */
export const ROUTES: Record<ToolView, { path: string; title: string; description: string }> = {
  home: {
    path: '/',
    title: 'AIScrubber: Scrub secrets before you paste into AI',
    description: 'Hide API keys, emails and personal details before your text reaches an AI. Clean hidden characters and image metadata too. Everything runs in your browser.',
  },
  scrub: {
    path: '/text-scrubber',
    title: 'Text Scrubber: Hide API keys and emails before you paste into AI | AIScrubber',
    description: 'Swap API keys, emails, IPs and card numbers for tokens like [EMAIL_1], then put the real values back into the AI reply. Runs in your browser.',
  },
  watermark: {
    path: '/watermark-cleaner',
    title: 'Watermark Cleaner: Remove hidden characters from AI text | AIScrubber',
    description: 'Remove zero-width characters, Unicode tags, odd spaces and look-alike letters from text copied out of ChatGPT, Claude or Gemini. Runs in your browser.',
  },
  images: {
    path: '/image-cleaner',
    title: 'Image Cleaner: Remove GPS, EXIF and C2PA metadata from images | AIScrubber',
    description: 'See the location, camera details and C2PA markers hidden in a photo, cover anything private, and download a clean copy. Images never leave your browser.',
  },
  docs: {
    path: '/docs',
    title: 'Docs: CLI, MCP server and custom rules | AIScrubber',
    description: 'Use AIScrubber from the browser, the command line, a pre-commit hook or your AI editor over MCP. Detectors, rule packs and examples.',
  },
  legal: {
    path: '/privacy',
    title: 'Privacy and terms | AIScrubber',
    description: 'What AIScrubber does with your data: nothing leaves your device. The few network requests the site makes, and the terms of use.',
  },
  about: {
    path: '/about',
    title: 'About AIScrubber and Poorvith M P',
    description: 'Why AIScrubber exists, the rules it follows, and who builds it.',
  },
};

/** Shown for any address that isn't one of the pages above. */
export const NOT_FOUND_META = {
  title: 'Page not found | AIScrubber',
  description: "This page doesn't exist. The three AIScrubber tools are one click away.",
};

export function pathFor(view: ToolView): string {
  return ROUTES[view].path;
}

export function viewFromPath(pathname: string): ToolView | null {
  const clean = pathname.replace(/\/index\.html$/, '/').replace(/(.)\/+$/, '$1').toLowerCase();
  return (Object.keys(ROUTES) as ToolView[]).find((view) => ROUTES[view].path === clean) ?? null;
}

/**
 * Works out the page for an address. Old addresses (`/#scrub`, `/#prompt?demo=x`) get a
 * `redirect` to their real path, keeping any query string. Unknown paths are `notFound`.
 */
export function resolveLocation({ pathname, search, hash }: { pathname: string; search: string; hash: string }) {
  const fromPath = viewFromPath(pathname);
  const hashRoute = routeOf(hash);
  const legacyHash = (fromPath === 'home' || fromPath === null) && (VIEW_IDS.has(hashRoute as ToolView) || hashRoute in LEGACY_VIEWS);
  if (legacyHash) {
    const view = viewFromHash(hash);
    const hashQuery = hash.split('?')[1];
    const query = hashQuery ? `?${hashQuery}` : search;
    return { view, subview: legacySubview(hash), redirect: `${pathFor(view)}${query}`, notFound: false };
  }
  if (fromPath === null) return { view: 'home' as ToolView, subview: null, redirect: null, notFound: true };
  const canonical = pathFor(fromPath);
  return { view: fromPath, subview: null, redirect: canonical !== pathname ? `${canonical}${search}${hash}` : null, notFound: false };
}

export function viewForShortcut(key: string, isEditable: boolean): ToolView | null {
  if (isEditable) return null;
  return NAV_ITEMS.find(({ shortcut }) => shortcut.toLowerCase() === key.toLowerCase())?.id ?? null;
}

/** Let the browser handle Ctrl/Cmd/Shift/middle clicks, so links can open in a new tab. */
export function isPlainClick(event?: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) {
  return !event || (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey);
}
