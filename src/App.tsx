import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { FeedbackModal } from './components/FeedbackModal';
import { HomeWorkspace } from './components/HomeWorkspace';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { SponsorshipModal } from './components/SponsorshipModal';
import { NotFoundPage } from './components/NotFoundPage';
import { SiteContextMenu } from './components/SiteContextMenu';
import { NOT_FOUND_META, pathFor, resolveLocation, ROUTES, viewForShortcut, type ToolView } from './lib/navigation';
import type { WorkflowSuccess, WorkflowSuccessKind } from './lib/sponsorship';

const AboutWorkspace = lazy(() => import('./components/AboutWorkspace').then(({ AboutWorkspace }) => ({ default: AboutWorkspace })));
const DocsWorkspace = lazy(() => import('./components/DocsWorkspace').then(({ DocsWorkspace }) => ({ default: DocsWorkspace })));
const LegalWorkspace = lazy(() => import('./components/LegalWorkspace').then(({ LegalWorkspace }) => ({ default: LegalWorkspace })));
const ImageWorkspace = lazy(() => import('./components/ImageWorkspace').then(({ ImageWorkspace }) => ({ default: ImageWorkspace })));
const ScrubberWorkspace = lazy(() => import('./components/ScrubberWorkspace').then(({ ScrubberWorkspace }) => ({ default: ScrubberWorkspace })));
const ToolFaq = lazy(() => import('./components/ToolFaq').then(({ ToolFaq }) => ({ default: ToolFaq })));
const WatermarkWorkspace = lazy(() => import('./components/WatermarkWorkspace').then(({ WatermarkWorkspace }) => ({ default: WatermarkWorkspace })));

// Read the address once, before anything renders: old `/#scrub` links and stray paths get their real
// address now, so pages that read the query string (the demo links) see the final URL.
const INITIAL = resolveLocation(window.location);
if (INITIAL.redirect) history.replaceState(null, '', INITIAL.redirect);

function setMeta(selector: string, attribute: string, value: string) {
  document.querySelector(selector)?.setAttribute(attribute, value);
}

export function App() {
  // Light mode default
  const [light, setLight] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'light';
    return true;
  });

  const [currentView, setCurrentView] = useState<ToolView>(INITIAL.view);
  const [subview, setSubview] = useState<'restore' | 'cover' | null>(INITIAL.subview);
  const [notFound, setNotFound] = useState(INITIAL.notFound);
  const [starCount, setStarCount] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [sponsorshipEvent, setSponsorshipEvent] = useState<WorkflowSuccess | null>(null);
  const workflowEventId = useRef(0);

  function handleWorkflowSuccess(kind: WorkflowSuccessKind) {
    workflowEventId.current += 1;
    setSponsorshipEvent({ eventId: workflowEventId.current, kind });
  }

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark');
    localStorage.setItem('theme', light ? 'light' : 'dark');
  }, [light]);

  // Fetch live GitHub Stars
  useEffect(() => {
    async function fetchStars() {
      try {
        const res = await fetch('https://api.github.com/repos/poorvith-mp/aiscrubber');
        if (res.ok) {
          const data = await res.json();
          if (typeof data.stargazers_count === 'number') {
            setStarCount(data.stargazers_count);
            return;
          }
        }
      } catch (err) {
        console.warn('Could not fetch live stars', err);
      }
    }
    fetchStars();
  }, []);

  // Back and forward buttons
  useEffect(() => {
    function handlePopState() {
      const next = resolveLocation(window.location);
      if (next.redirect) history.replaceState(null, '', next.redirect);
      setCurrentView(next.view);
      setSubview(next.subview);
      setNotFound(next.notFound);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Title, description and canonical address for the page on screen
  useEffect(() => {
    const { path, title, description } = notFound ? { ...NOT_FOUND_META, path: '/' } : ROUTES[currentView];
    const url = `https://aiscrubber.poorvithmp.com${path}`;
    setMeta('meta[name="robots"]', 'content', notFound ? 'noindex' : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
    document.title = title;
    setMeta('meta[name="title"]', 'content', title);
    setMeta('meta[name="description"]', 'content', description);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
  }, [currentView, notFound]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isEditable = Boolean(target?.isContentEditable || target?.closest('input, textarea, select, [contenteditable="true"]'));
      const view = viewForShortcut(event.key, isEditable);
      if (!view) return;
      event.preventDefault();
      switchView(view);
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [currentView]);

  function switchView(view: ToolView) {
    if (view === currentView && !notFound) return;
    setNotFound(false);
    setCurrentView(view);
    setSubview(null);
    history.pushState(null, '', pathFor(view));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)] selection:bg-[var(--mark)] selection:text-[var(--mark-ink)]">
      <a href="#workspace" className="skip-link">Skip to content</a>
      <SiteHeader currentView={currentView} light={light} onToggleTheme={() => setLight((val) => !val)} onNavigate={switchView} starCount={starCount} />

      <main
        id="workspace"
        className={currentView === 'home' && !notFound ? 'flex-1 w-full' : 'max-w-6xl mx-auto px-5 sm:px-8 py-8 flex-1 w-full'}
      >
        {/* No spinner: each page's code is preloaded from its own HTML file, so this blank space lasts a moment at most. */}
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
          {notFound && <NotFoundPage onNavigate={switchView} />}
          {!notFound && currentView === 'home' && <HomeWorkspace onSelectTool={switchView} onFeedback={() => setShowFeedback(true)} starCount={starCount} light={light} />}
          {currentView === 'scrub' && <ScrubberWorkspace key={subview ?? 'scrub'} onWorkflowSuccess={handleWorkflowSuccess} initialTab={subview === 'restore' ? 'restore' : 'paste'} />}
          {currentView === 'watermark' && <WatermarkWorkspace onWorkflowSuccess={handleWorkflowSuccess} />}
          {currentView === 'images' && <ImageWorkspace key={subview ?? 'images'} onWorkflowSuccess={handleWorkflowSuccess} initialView={subview === 'cover' ? 'cover' : 'inside'} />}
          {currentView === 'docs' && <DocsWorkspace />}
          {currentView === 'legal' && <LegalWorkspace />}
          {currentView === 'about' && <AboutWorkspace />}
          {!notFound && (currentView === 'scrub' || currentView === 'watermark' || currentView === 'images') && (
            <Suspense fallback={null}><ToolFaq tool={currentView} /></Suspense>
          )}
        </Suspense>
      </main>

      <SiteFooter onNavigate={switchView} onFeedback={() => setShowFeedback(true)} />
      <SiteContextMenu currentView={currentView} light={light} onToggleTheme={() => setLight((val) => !val)} onNavigate={switchView} />

      <SponsorshipModal event={sponsorshipEvent} onClose={() => setSponsorshipEvent(null)} />
      <FeedbackModal isOpen={showFeedback} onClose={() => setShowFeedback(false)} />
    </div>
  );
}

export default App;
