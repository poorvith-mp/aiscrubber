import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ArrowLeft, Bug, Copy, FileCode2, Home, Image as ImageIcon, Link2, Moon, Sparkles, Sun, type LucideIcon } from 'lucide-react';
import { keepNativeMenu, placeMenu } from '../lib/contextMenu';
import type { ToolView } from '../lib/navigation';

const ISSUES_URL = 'https://github.com/poorvith-mp/aiscrubber/issues/new';

type Item = { label: string; Icon: LucideIcon; hint?: string; run: () => void } | 'divider';

interface SiteContextMenuProps {
  currentView: ToolView;
  light: boolean;
  onToggleTheme: () => void;
  onNavigate: (view: ToolView) => void;
}

// The site's own right-click menu. Text fields, links, images and Shift+right-click keep the
// browser's menu, so paste and "open in new tab" still work where people expect them.
export function SiteContextMenu({ currentView, light, onToggleTheme, onNavigate }: SiteContextMenuProps) {
  const [menu, setMenu] = useState<{ x: number; y: number; selection: string } | null>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const open = (event: MouseEvent) => {
      if (keepNativeMenu(event)) return;
      event.preventDefault();
      setPosition(null);
      setMenu({ x: event.clientX, y: event.clientY, selection: String(window.getSelection?.() ?? '').trim() });
    };
    window.addEventListener('contextmenu', open);
    return () => window.removeEventListener('contextmenu', open);
  }, []);

  useLayoutEffect(() => {
    if (!menu || !ref.current) return;
    const { offsetWidth: width, offsetHeight: height } = ref.current;
    setPosition(placeMenu(menu, { width, height }, window));
    ref.current.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
  }, [menu]);

  useEffect(() => {
    if (!menu) return undefined;
    const close = () => setMenu(null);
    const outside = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) close(); };
    window.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', close, { passive: true });
    window.addEventListener('resize', close);
    window.addEventListener('blur', close);
    return () => {
      window.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', close);
      window.removeEventListener('resize', close);
      window.removeEventListener('blur', close);
    };
  }, [menu]);

  useEffect(() => {
    if (!note) return undefined;
    const timer = window.setTimeout(() => setNote(null), 1800);
    return () => window.clearTimeout(timer);
  }, [note]);

  const copy = async (value: string, done: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setNote(done);
    } catch {
      setNote("Couldn't reach the clipboard.");
    }
  };

  const tools: Item[] = ([
    ['scrub', 'Text Scrubber', FileCode2, '1'],
    ['watermark', 'Watermark Cleaner', Sparkles, '2'],
    ['images', 'Image Cleaner', ImageIcon, '3'],
  ] as const)
    .filter(([view]) => view !== currentView)
    .map(([view, label, Icon, hint]) => ({ label, Icon, hint, run: () => onNavigate(view) }));

  const items: Item[] = menu ? [
    ...(menu.selection ? [{ label: 'Copy selection', Icon: Copy, run: () => copy(menu.selection, 'Copied.') }] : []),
    { label: 'Copy page link', Icon: Link2, run: () => copy(window.location.href, 'Link copied.') },
    'divider',
    ...tools,
    'divider',
    { label: light ? 'Dark theme' : 'Light theme', Icon: light ? Moon : Sun, run: onToggleTheme },
    { label: 'Go back', Icon: ArrowLeft, run: () => window.history.back() },
    ...(currentView !== 'home' ? [{ label: 'Home', Icon: Home, hint: 'H', run: () => onNavigate('home') }] : []),
    'divider',
    { label: 'Report a problem', Icon: Bug, run: () => window.open(ISSUES_URL, '_blank', 'noopener') },
  ] : [];

  const onKeyDown = (event: ReactKeyboardEvent) => {
    const buttons = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'Escape' || event.key === 'Tab') { event.preventDefault(); setMenu(null); }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      buttons[(at + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus();
    }
  };

  return (
    <>
      {menu && (
        <div ref={ref} role="menu" aria-label="Page menu" className="site-menu" data-ready={Boolean(position)} onKeyDown={onKeyDown}
          style={{ left: position?.left ?? menu.x, top: position?.top ?? menu.y }}>
          {items.map((item, i) => item === 'divider'
            ? <span key={`d${i}`} role="separator" />
            : (
              <button key={item.label} type="button" role="menuitem" onClick={() => { setMenu(null); item.run(); }}>
                <span className="site-menu-icon"><item.Icon size={16} strokeWidth={2} /></span>
                {item.label}
                {item.hint && <kbd>{item.hint}</kbd>}
              </button>
            ))}
          <small>Shift + right-click for the browser menu</small>
        </div>
      )}
      {note && <div className="site-menu-note" role="status">{note}</div>}
    </>
  );
}
