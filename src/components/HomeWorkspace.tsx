import {
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  FileLock2,
  GitCommitHorizontal,
  Plus,
  Repeat2,
  ScanSearch,
  Scale,
  ShieldCheck,
  Terminal,
  Timer,
  Workflow,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  HOME_DETECTOR_COUNT,
  HOME_FAQS,
  HOME_HERO_CTA,
  HOME_PACKS,
  HOME_TASKS,
} from '../lib/landing';
import { isPlainClick, NAV_ITEMS, pathFor, type ToolView } from '../lib/navigation';
import { siteText } from '../lib/siteText';
import { BrandLogo, GithubIcon } from './Brand';
import { PRODUCT_ICONS } from './SiteHeader';

interface HomeWorkspaceProps {
  onSelectTool: (tool: ToolView) => void;
  onFeedback: () => void;
  starCount: number | null;
  light: boolean;
}

const QUICK_COMMAND = 'npx aiscrubber scrub ./app.log';

function toolLabel(view: ToolView): string {
  return NAV_ITEMS.find(({ id }) => id === view)?.label ?? view;
}

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return { copied, copy };
}

/* Hero devices: the real Text Scrubber on the laptop and Image Cleaner on the phone.
   The screens are captured from the app by scripts/hero-screens.mjs; re-run it when the tools change.
   Only the current theme's pair is loaded. */
function HeroDevices({ light }: { light: boolean }) {
  const theme = light ? 'light' : 'dark';
  return (
    <div className="devices" aria-hidden="true">
      <div className="laptop">
        <div className="laptop-lid">
          <span className="laptop-cam" />
          <div className="laptop-screen">
            <div className="browser-bar">
              <span className="dots"><i /><i /><i /></span>
              <span className="browser-url">aiscrubber.poorvithmp.com/text-scrubber</span>
            </div>
            <img src={`/hero/laptop-${theme}.webp`} alt="" width={1472} height={859} fetchPriority="high" decoding="async" />
          </div>
        </div>
        <div className="laptop-base"><span /></div>
      </div>
      <div className="phone">
        <span className="phone-island" />
        <div className="phone-screen">
          <div className="phone-status">
            <span>9:41</span>
            <span className="phone-status-icons"><i className="signal" /><i className="battery" /></span>
          </div>
          <img src={`/hero/phone-${theme}.webp`} alt="" width={780} height={1574} decoding="async" />
        </div>
      </div>
    </div>
  );
}

/* Isometric rule blocks, drawn from the brand mark ------------------- */

function IsoStack({ layers, x }: { layers: number; x: number }) {
  const a = 92;
  const b = 46;
  const h = 46;
  const base = 262;
  const topY = base - layers * h - 2 * b;
  return (
    <g className="iso-stack">
      {Array.from({ length: layers }, (_, i) => {
        const y = base - (i + 1) * h - 2 * b;
        return (
          <g key={i} className="iso-layer" style={{ '--i': i + layers } as React.CSSProperties}>
            <polygon points={`${x - a},${y + b} ${x},${y + 2 * b} ${x},${y + 2 * b + h} ${x - a},${y + b + h}`} fill="url(#iso-left)" stroke="#c9c4fb" strokeWidth="0.75" />
            <polygon points={`${x},${y + 2 * b} ${x + a},${y + b} ${x + a},${y + b + h} ${x},${y + 2 * b + h}`} fill="url(#iso-right)" stroke="#a7a0f6" strokeWidth="0.75" />
          </g>
        );
      })}
      <g className="iso-layer iso-cap" style={{ '--i': layers * 2 } as React.CSSProperties}>
      <polygon points={`${x},${topY} ${x + a},${topY + b} ${x},${topY + 2 * b} ${x - a},${topY + b}`} fill="url(#iso-top)" />
      <g transform={`matrix(${a / 64} ${b / 64} ${-a / 64} ${b / 64} ${x} ${topY})`}>
        <path d="M27 18h-9v28h9M37 18h9v28h-9" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="24" y="29" width="16" height="6" rx="1.5" fill="#fff" />
      </g>
      </g>
    </g>
  );
}

function RuleBlocks() {
  return (
    <svg viewBox="0 0 760 270" data-reveal className="rule-blocks w-full max-w-3xl mx-auto" role="img" aria-label="Three stacks of rule blocks, one, two and three high">
      <defs>
        <linearGradient id="iso-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7d74ec" />
          <stop offset="1" stopColor="#a39cf7" />
        </linearGradient>
        <linearGradient id="iso-left" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8a2f8" />
          <stop offset="1" stopColor="#c3befb" />
        </linearGradient>
        <linearGradient id="iso-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b84f2" />
          <stop offset="1" stopColor="#ada7f9" />
        </linearGradient>
      </defs>
      <IsoStack layers={1} x={150} />
      <IsoStack layers={2} x={380} />
      <IsoStack layers={3} x={610} />
    </svg>
  );
}

/* Page --------------------------------------------------------------- */

const TERMINAL_LINES: React.ReactNode[] = [
  <><span className="t-prompt">$</span> npx aiscrubber inspect app.log</>,
  <span className="t-dim">Inspection Report: app.log</span>,
  <span className="t-dim">Size: 129 bytes | Threats Discovered: 3</span>,
  '',
  <>{'  '}<span className="t-bad">✖</span> Email addresses exposed (1 instance)</>,
  <>{'  '}<span className="t-bad">✖</span> IP addresses exposed (1 instance)</>,
  <>{'  '}<span className="t-bad">✖</span> API keys and tokens exposed (1 instance)</>,
  '',
  <><span className="t-prompt">$</span> npx aiscrubber scrub app.log</>,
  <>ERROR checkout failed for <span className="t-token">[EMAIL_1]</span> from <span className="t-token">[IP_1]</span></>,
  <>Authorization: <span className="t-token">[SECRET_1]</span></>,
];

/** Adds `is-in` to every [data-reveal] element once it scrolls into view. */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const targets = root.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }
    root.classList.add('motion-ready');
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); }
      }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return ref;
}

const PRIVACY_CARDS = [
  { icon: FileLock2, value: '0 uploads', body: 'What you paste stays in the browser tab.' },
  { icon: ScanSearch, value: `${HOME_DETECTOR_COUNT} detectors`, body: 'Keys, emails, cards, IPs, IDs and more.' },
  { icon: Workflow, value: 'No AI model', body: 'Patterns, checksums and file parsing only.' },
  { icon: Repeat2, value: 'Exact restores', body: 'Paste the AI reply back and your values return exactly.' },
  { icon: Timer, value: 'Time limits', body: 'A runaway pattern is stopped, not left hanging.' },
  { icon: Scale, value: 'MIT licensed', body: 'Free, open source and yours to audit.' },
];

export function HomeWorkspace({ onSelectTool, onFeedback, starCount, light }: HomeWorkspaceProps) {
  const quick = useCopy();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const landingRef = useReveal();

  const go = (view: ToolView) => (event: React.MouseEvent) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    onSelectTool(view);
  };

  return (
    <div className="landing" ref={landingRef}>
      {/* Hero */}
      <section className="panel panel-hero">
        <div className="hero-copy">
          <p className="app-badge"><BrandLogo className="w-16 h-16" /> AIScrubber Web</p>
          <h1 className="display-1">{siteText('home.hero.title', 'Paste without leaking')}</h1>
          <p className="lede">
            {siteText('home.hero.intro', 'Hide API keys, emails and personal details before your text reaches an AI. Everything runs in your browser.')}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={pathFor(HOME_HERO_CTA.primary)} onClick={go(HOME_HERO_CTA.primary)} className="pill pill-lav pill-lg">
              {siteText('home.hero.ctaPrimary', 'Start scrubbing')}
            </a>
            <a href={pathFor(HOME_HERO_CTA.secondary)} onClick={go(HOME_HERO_CTA.secondary)} className="pill pill-soft pill-lg">
              {siteText('home.hero.ctaSecondary', 'Read the docs')}
            </a>
          </div>
          <p className="fine">{siteText('home.hero.note', 'Free and open source. Nothing to install.')}</p>
        </div>
        <HeroDevices light={light} />
      </section>

      {/* Stats + quick start */}
      <section className="card-wide">
        <h2 className="title-3 text-center">{siteText('home.stats.title', 'Built for the moment before you paste')}</h2>
        <dl className="stats">
          <div><dt>Uploads</dt><dd>0</dd></div>
          <div><dt>Built-in detectors</dt><dd>{HOME_DETECTOR_COUNT}</dd></div>
          <div><dt>Ways to run it</dt><dd>3</dd></div>
        </dl>
        <div className="quick-start">
          <h3 className="title-3">{siteText('home.quick.title', 'Try it in your terminal')}</h3>
          <p className="text-[var(--muted)] text-lg">{siteText('home.quick.intro', 'One command. Node 18 or newer, nothing to install first.')}</p>
          <div className="quick-row">
            <code className="quick-field">{QUICK_COMMAND}</code>
            <button type="button" className="pill pill-grey" onClick={() => quick.copy(QUICK_COMMAND)}>
              {quick.copied ? <Check size={16} /> : <Copy size={16} />}
              {quick.copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </section>

      {/* Dark: CLI and MCP */}
      <section className="panel panel-night">
        <div className="hero-copy">
          <p className="app-badge app-badge-dark"><span className="tool-tile tool-tile-night is-md"><Terminal size={30} strokeWidth={1.75} /></span> AIScrubber CLI</p>
          <h2 className="display-2">
            {siteText('home.cli.titleLead', 'The')} <span className="gradient-text">{siteText('home.cli.titleAccent', 'same engine')}</span> {siteText('home.cli.titleTail', 'everywhere')}
          </h2>
          <p className="lede lede-dark">{siteText('home.cli.intro', 'Scrub files, block secrets at commit time, and let your AI editor scrub before it reads.')}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={pathFor('docs')} onClick={go('docs')} className="pill pill-white pill-lg">Get started</a>
            <a href="https://github.com/poorvith-mp/aiscrubber" target="_blank" rel="noreferrer" className="pill pill-dark pill-lg">View on GitHub</a>
          </div>
        </div>

        <div className="terminal" data-reveal aria-label="Example terminal session">
          <div className="terminal-bar">
            <span className="dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="terminal-title">~/projects/checkout</span>
          </div>
          <pre className="terminal-body">
            {TERMINAL_LINES.map((line, i) => <span key={i} className="t-line" style={{ '--i': i } as React.CSSProperties}>{line}{'\n'}</span>)}
          </pre>
        </div>

        <div className="section-head section-head-dark">
          <div>
            <h3 className="title-2">{siteText('home.cli.cardsTitle', 'Works where you work.')}</h3>
            <p className="lede-dark text-lg max-w-2xl">{siteText('home.cli.cardsIntro', 'The browser, the CLI and the MCP server share one engine, so the same input gives the same output everywhere.')}</p>
          </div>
          <a href={pathFor('docs')} onClick={go('docs')} className="pill pill-dark">Read the docs</a>
        </div>
        <div className="night-cards" data-reveal>
          <article>
            <p className="night-label">Command line</p>
            <h4>Scrub, mask and inspect files</h4>
            <p>Clean logs before you attach them. Large files stream, so size is not a problem.</p>
            <div className="chips chips-dark"><span>scrub</span><span>mask</span><span>unmask</span><span>inspect</span><span>strip-metadata</span></div>
          </article>
          <article>
            <p className="night-label">Pre-commit hook</p>
            <h4>Stop secrets at the commit</h4>
            <p>Check staged changes and fail the commit when a key or password is about to go in.</p>
            <div className="chips chips-dark"><span>check --staged</span><span>Husky</span><span>pre-commit</span></div>
          </article>
          <article>
            <p className="night-label">MCP server</p>
            <h4>Give your AI editor a scrubber</h4>
            <p>Six tools over stdio, so the assistant can mask a prompt and restore its own answer.</p>
            <div className="chips chips-dark"><span>Claude Code</span><span>Cursor</span><span>Claude Desktop</span></div>
          </article>
        </div>
      </section>

      {/* Rule packs */}
      <section className="panel panel-lav">
        <div className="hero-copy">
          <p className="app-badge"><span className="tool-tile is-md"><GitCommitHorizontal size={30} strokeWidth={1.75} /></span> Custom rules</p>
          <h2 className="display-2">{siteText('home.rules.title', 'Teach it your formats')}</h2>
          <p className="lede">{siteText('home.rules.intro', 'Add the words and patterns your team uses, or start from a ready-made rule pack.')}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={pathFor('scrub')} onClick={go('scrub')} className="pill pill-lav pill-lg">Add a rule</a>
            <a href={pathFor('docs')} onClick={go('docs')} className="pill pill-soft pill-lg">Rules guide</a>
          </div>
        </div>
        <div className="py-8 sm:py-12"><RuleBlocks /></div>
        <div className="section-head">
          <div>
            <h3 className="title-2">{siteText('home.packs.title', 'Ready-made rule packs.')}</h3>
            <p className="text-[var(--muted)] text-lg max-w-xl">{siteText('home.packs.intro', 'Turn a pack on in .aiscrubrc.json, then add your own rules on top.')}</p>
          </div>
          <a href={pathFor('docs')} onClick={go('docs')} className="pill pill-soft">Learn more</a>
        </div>
        <div className="pack-cards" data-reveal>
          {HOME_PACKS.map((pack) => (
            <article key={pack.name}>
              <p className="flex items-center gap-2.5 font-semibold"><span className="tool-tile is-sm"><BookOpen size={24} strokeWidth={1.75} /></span>{pack.title}</p>
              <p className="pack-figure">{pack.tokens.length} rules</p>
              <p className="text-[var(--muted)]">{pack.body}</p>
              <div className="chips">{pack.tokens.map((t) => <span key={t}>{t}</span>)}</div>
              <code className="pack-flag">"extends": ["{pack.name}"]</code>
            </article>
          ))}
        </div>
      </section>

      {/* Privacy + tool picker */}
      <section className="panel panel-fade">
        <div className="hero-copy">
          <BrandLogo className="w-20 h-20 mx-auto" />
          <h2 className="display-2">{siteText('home.privacy.title', 'Private by default')}</h2>
          <p className="lede">{siteText('home.privacy.intro', 'Nothing you paste leaves this tab. The code is open, and the list of allowed network origins is in the repository.')}</p>
          <a href={pathFor('legal')} onClick={go('legal')} className="pill pill-soft pill-lg">Privacy and terms</a>
        </div>
        <div className="proof-grid" data-reveal>
          {PRIVACY_CARDS.map(({ icon: Icon, value, body }) => (
            <article key={value}>
              <span className="tool-tile"><Icon size={34} strokeWidth={1.75} /></span>
              <p className="proof-value">{value}</p>
              <p className="text-[var(--muted)]">{body}</p>
            </article>
          ))}
        </div>

        <hr className="soft-rule" />

        <div className="hero-copy hero-copy-tight">
          <h2 className="title-1">{siteText('home.tasks.title', 'One engine, three tools.')}</h2>
          <p className="lede">{siteText('home.tasks.intro', 'Pick the tool for what you are about to share.')}</p>
        </div>
        <div className="picker" data-reveal>
          {HOME_TASKS.map((task) => {
            const Icon = PRODUCT_ICONS[task.view];
            return (
              <a key={task.view} href={pathFor(task.view)} onClick={go(task.view)} className="picker-row">
                <span className="tool-tile is-md"><Icon size={28} /></span>
                <span className="picker-text">
                  <span className="picker-have">{task.have}</span>
                  <span className="picker-does">{task.does}</span>
                </span>
                <span className="picker-open">{toolLabel(task.view)} <ChevronRight size={16} /></span>
              </a>
            );
          })}
        </div>
      </section>

      {/* FAQs */}
      <section className="faq">
        <h2 className="title-1">FAQs</h2>
        <div>
          <ul className="faq-list">
            {HOME_FAQS.map((faq, i) => {
              const open = openFaq === i;
              return (
                <li key={faq.q}>
                  <h3>
                    <button type="button" aria-expanded={open} aria-controls={`faq-${i}`} onClick={() => setOpenFaq(open ? null : i)}>
                      <span>{faq.q}</span>
                      <Plus size={20} className={`faq-icon ${open ? 'is-open' : ''}`} />
                    </button>
                  </h3>
                  <div id={`faq-${i}`} className="faq-answer" hidden={!open}>
                    <p>{faq.a}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <a href={pathFor('docs')} onClick={go('docs')} className="text-link mt-8 inline-flex items-center gap-1.5">
            Read the full documentation <ChevronRight size={16} />
          </a>
        </div>
      </section>

      {/* Open source card */}
      <section className="card-wide card-cta">
        <span className="tool-tile is-xl mx-auto"><ShieldCheck size={46} strokeWidth={1.5} /></span>
        <h2 className="title-3">{siteText('home.oss.title', 'Free and open source')}</h2>
        <p className="text-[var(--muted)] text-lg">{siteText('home.oss.intro', 'Star the repository to follow releases, or tell us what to build next.')}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href="https://github.com/poorvith-mp/aiscrubber" target="_blank" rel="noreferrer" className="pill pill-ink pill-lg">
            <GithubIcon className="w-4 h-4" /> Star on GitHub{starCount ? ` (${starCount.toLocaleString()})` : ''}
          </a>
          <button type="button" onClick={onFeedback} className="pill pill-soft pill-lg">Send feedback</button>
        </div>
      </section>
    </div>
  );
}
