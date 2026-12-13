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
import { DemoLoop } from './DemoLoop';
import { FaqList } from './FaqList';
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

/* Hero devices: the Text Scrubber demo plays on the laptop; the phone shows the real Image Cleaner,
   captured from the app by scripts/hero-screens.mjs (re-run it when that tool changes).
   Only the current theme's files are loaded. */
function HeroDevices({ light }: { light: boolean }) {
  const theme = light ? 'light' : 'dark';
  return (
    <div className="devices">
      <div className="laptop">
        <div className="laptop-lid">
          <span className="laptop-cam" />
          <div className="laptop-screen">
            <div className="browser-bar">
              <span className="dots"><i /><i /><i /></span>
              <span className="browser-url">aiscrubber.poorvithmp.com/text-scrubber</span>
            </div>
            <DemoLoop demo="01-hero" theme={theme} layout="desktop" eager className="laptop-demo"
              alt="AIScrubber replaces an email address and IP address with tokens before the text is copied." />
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
          <img src={`/hero/phone-${theme}.webp`} alt="" aria-hidden="true" width={780} height={1574} decoding="async" />
        </div>
      </div>
    </div>
  );
}

/* Page --------------------------------------------------------------- */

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
        <DemoLoop demo="02-before-after" theme={light ? 'light' : 'dark'} className="paste-demo" alt="The scrubbed checkout log retains ticket 214 and hides two contact identifiers." />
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

        <DemoLoop demo="03-cli" theme="black" className="night-demo" alt="The CLI inspects app.log and replaces an email and IP address with tokens." />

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
        <DemoLoop demo="04-custom-rules" theme={light ? 'light' : 'dark'} className="rules-demo" alt="A custom ticket rule replaces OPS-2048 with [TICKET_1]." />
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

      <FaqList faqs={HOME_FAQS}>
        <a href={pathFor('docs')} onClick={go('docs')} className="text-link mt-8 inline-flex items-center gap-1.5">
          Read the full documentation <ChevronRight size={16} />
        </a>
        <a href="/guides/" className="text-link mt-3 inline-flex items-center gap-1.5">
          Browse step-by-step guides <ChevronRight size={16} />
        </a>
      </FaqList>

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
