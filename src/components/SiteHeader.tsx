import { BookOpen, ChevronDown, FileCode2, ImageIcon, Menu, Moon, Sparkles, Star, Sun, Terminal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { isPlainClick, NAV_ITEMS, pathFor, type ToolView } from '../lib/navigation';
import { BrandLogo, GithubIcon } from './Brand';

export const PRODUCT_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  scrub: FileCode2,
  watermark: Sparkles,
  images: ImageIcon,
};

export const TOOL_VIEWS: ToolView[] = ['scrub', 'watermark', 'images'];
export const TOOLS = NAV_ITEMS.filter(({ id }) => TOOL_VIEWS.includes(id));

interface SiteHeaderProps {
  currentView: ToolView;
  light: boolean;
  onToggleTheme: () => void;
  onNavigate: (view: ToolView) => void;
  starCount: number | null;
}

export function SiteHeader({ currentView, light, onToggleTheme, onNavigate, starCount }: SiteHeaderProps) {
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!productsOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setProductsOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProductsOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [productsOpen]);

  const go = (view: ToolView) => (event?: React.MouseEvent) => {
    if (!isPlainClick(event)) return;
    event?.preventDefault();
    setProductsOpen(false);
    setMobileOpen(false);
    onNavigate(view);
  };

  const productActive = TOOL_VIEWS.includes(currentView);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a href={pathFor('home')} onClick={go('home')} className="brand-link" aria-label="AIScrubber home">
          <BrandLogo className="w-7 h-7" />
          <span>AIScrubber</span>
        </a>

        <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              className={`nav-link ${productActive ? 'is-active' : ''}`}
              aria-expanded={productsOpen}
              aria-controls="products-menu"
              onClick={() => setProductsOpen((open) => !open)}
            >
              Products
              <ChevronDown size={14} className={`transition-transform ${productsOpen ? 'rotate-180' : ''}`} />
            </button>
            {productsOpen && (
              <div id="products-menu" className="products-menu">
                <div>
                  <p className="products-menu-label">Tools</p>
                  <ul>
                    {TOOLS.map((item) => {
                      const Icon = PRODUCT_ICONS[item.id];
                      return (
                        <li key={item.id}>
                          <a href={pathFor(item.id)} onClick={go(item.id)} className="products-menu-item" aria-current={currentView === item.id ? 'page' : undefined}>
                            <span className="product-tile"><Icon size={16} /></span>
                            <span>
                              <span className="block font-semibold text-[var(--text)]">{item.label}</span>
                              <span className="block text-[13px] text-[var(--muted)]">{item.description}</span>
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div className="products-menu-side">
                  <p className="products-menu-label">Developers</p>
                  <ul>
                    <li>
                      <a href={pathFor('docs')} onClick={go('docs')} className="products-menu-item">
                        <span className="product-tile"><BookOpen size={16} /></span>
                        <span>
                          <span className="block font-semibold text-[var(--text)]">Documentation</span>
                          <span className="block text-[13px] text-[var(--muted)]">Browser, CLI and MCP guides.</span>
                        </span>
                      </a>
                    </li>
                    <li>
                      <a href={pathFor('docs')} onClick={go('docs')} className="products-menu-item">
                        <span className="product-tile"><Terminal size={16} /></span>
                        <span>
                          <span className="block font-semibold text-[var(--text)]">CLI and MCP server</span>
                          <span className="block text-[13px] text-[var(--muted)]">npx aiscrubber, no install.</span>
                        </span>
                      </a>
                    </li>
                    <li>
                      <a href="https://github.com/poorvith-mp/aiscrubber" target="_blank" rel="noreferrer" className="products-menu-item">
                        <span className="product-tile"><GithubIcon className="w-4 h-4" /></span>
                        <span>
                          <span className="block font-semibold text-[var(--text)]">GitHub</span>
                          <span className="block text-[13px] text-[var(--muted)]">Source, issues and releases.</span>
                        </span>
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
          <a href={pathFor('docs')} onClick={go('docs')} className="nav-link" aria-current={currentView === 'docs' ? 'page' : undefined}>Docs</a>
          <a href={pathFor('legal')} onClick={go('legal')} className="nav-link" aria-current={currentView === 'legal' ? 'page' : undefined}>Privacy</a>
          <a href={pathFor('about')} onClick={go('about')} className="nav-link" aria-current={currentView === 'about' ? 'page' : undefined}>About</a>
        </nav>

        <div className="flex items-center gap-2">
          <button type="button" className="icon-button" onClick={onToggleTheme} aria-label={`Switch to ${light ? 'dark' : 'light'} mode`}>
            {light ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <a
            href="https://github.com/poorvith-mp/aiscrubber"
            target="_blank"
            rel="noreferrer"
            className="pill pill-ink hidden sm:inline-flex"
            aria-label={starCount ? `AIScrubber on GitHub, ${starCount} stars` : 'AIScrubber on GitHub'}
          >
            <GithubIcon className="w-4 h-4" />
            GitHub
            {starCount ? (
              <span className="inline-flex items-center gap-1 pl-2 ml-0.5 border-l border-white/25 text-[13px] font-medium opacity-90">
                <Star size={12} /> {starCount.toLocaleString()}
              </span>
            ) : null}
          </a>
          <button
            type="button"
            className="icon-button lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label="Mobile" className="mobile-menu lg:hidden">
          <p className="products-menu-label">Products</p>
          {TOOLS.map((item) => {
            const Icon = PRODUCT_ICONS[item.id];
            return (
              <a key={item.id} href={pathFor(item.id)} onClick={go(item.id)} className="products-menu-item" aria-current={currentView === item.id ? 'page' : undefined}>
                <span className="product-tile"><Icon size={16} /></span>
                <span>
                  <span className="block font-semibold">{item.label}</span>
                  <span className="block text-[13px] text-[var(--muted)]">{item.description}</span>
                </span>
              </a>
            );
          })}
          <div className="mobile-menu-links">
            <a href={pathFor('docs')} onClick={go('docs')}>Docs</a>
            <a href={pathFor('legal')} onClick={go('legal')}>Privacy</a>
            <a href={pathFor('about')} onClick={go('about')}>About</a>
            <a href="https://github.com/poorvith-mp/aiscrubber" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </nav>
      )}
    </header>
  );
}
