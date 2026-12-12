import { BarChart3, Cloud, FileText, HardDrive, Star, Image as ImageIcon, KeyRound, Scale, ShieldCheck, SlidersHorizontal, TriangleAlert, Type, type LucideIcon } from 'lucide-react';
import { siteText } from '../lib/siteText';

const UPDATED = '12 December 2026';
const ISSUES_URL = 'https://github.com/poorvith-mp/aiscrubber/issues';

const STAYS: { Icon: LucideIcon; text: string }[] = [
  { Icon: FileText, text: 'Text, logs and files you paste or drop' },
  { Icon: ImageIcon, text: 'Images and the areas you cover' },
  { Icon: KeyRound, text: 'Restore keys, unless you download one' },
  { Icon: SlidersHorizontal, text: 'Your custom rules and words to hide' },
];

const LEAVES: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Type, title: 'Fonts', text: 'The page loads its fonts from Google Fonts.' },
  { Icon: Star, title: 'Star count', text: 'It asks GitHub how many stars the repo has.' },
  { Icon: BarChart3, title: 'Visit counts', text: 'Which pages get read, and roughly how. Details below.' },
];

const STORED = [
  ['theme', 'Light or dark mode.'],
  ['aiscrubber.rules.v1', 'Words and patterns you saved in the Text Scrubber.'],
  ['pm_notrack', "Set only if you opt out of visit counts."],
];

export function LegalWorkspace() {
  return (
    <div className="legal-page">
      <header className="doc-hero">
        <span className="tool-tile is-xl"><ShieldCheck size={46} strokeWidth={1.75} /></span>
        <h1 className="display-2">{siteText('legal.title', 'Privacy and terms')}</h1>
        <p className="lede">{siteText('legal.intro', "The short version: what you paste, drop or type into the tools never leaves your device. Here's the long version.")}</p>
        <p className="legal-updated">Updated {UPDATED}</p>
      </header>

      <section className="legal-split" aria-label="What stays and what leaves">
        <div className="legal-card legal-stays">
          <span className="tool-tile is-md"><HardDrive size={28} /></span>
          <h2>{siteText('legal.stays.title', 'Stays on your device')}</h2>
          <ul>
            {STAYS.map(({ Icon, text }) => <li key={text}><Icon size={20} /> {text}</li>)}
          </ul>
        </div>
        <div className="legal-card">
          <span className="tool-tile is-md"><Cloud size={28} /></span>
          <h2>{siteText('legal.leaves.title', 'Leaves your browser')}</h2>
          <ul>
            {LEAVES.map(({ Icon, title, text }) => <li key={title}><Icon size={20} /> <span><strong>{title}.</strong> {text}</span></li>)}
          </ul>
          <p>{siteText('legal.leaves.note', 'None of these requests carries anything you put into the tools.')}</p>
        </div>
      </section>

      <div className="legal-body">
        <section id="privacy" className="doc-section">
          <h2 className="title-2">How the tools work</h2>
          <p>{siteText('legal.privacy.1.body', 'The Text Scrubber, Watermark Cleaner and Image Cleaner all run inside your browser tab. There is no server doing the work and no upload step.')}</p>
          <p>{siteText('legal.privacy.ai.body', "Once you copy the scrubbed text into ChatGPT, Claude or anything else, that service's own privacy policy applies. That's why the tokens exist: the AI only sees [EMAIL_1], not your email.")}</p>
        </section>

        <section id="feedback" className="doc-section">
          <h2 className="title-2">Feedback</h2>
          <p>{siteText('legal.feedback.body', "The Send feedback form doesn't send anything itself. It opens your own email app with a message to contact@poorvithmp.com, and you choose whether to send it. The page you were on and your browser name are added to help me reproduce bugs.")}</p>
        </section>

        <section id="visits" className="doc-section">
          <h2 className="title-2">Visit counts</h2>
          <p>{siteText('legal.visits.body', "I want to know which pages people use, so the site runs a small counter from my own server (edge.poorvithmp.com). It doesn't use cookies, and it never sends keystrokes, text, form values or what's on your screen.")}</p>
          <dl className="doc-defs">
            <div><dt>What it sends</dt><dd>The page address without its query, the site you came from, how long you read and how far you scrolled, links you followed to other sites, and how many clicks landed in each area of the page.</dd></div>
            <div><dt>When it stays off</dt><dd>Do Not Track or Global Privacy Control is on, or the page is opened by a bot or test browser.</dd></div>
            <div><dt>Turn it off yourself</dt><dd>Open any page with <code>?__notrack=1</code> at the end of the address. <code>?__notrack=0</code> turns it back on.</dd></div>
          </dl>
        </section>

        <section id="storage" className="doc-section">
          <h2 className="title-2">Saved in your browser</h2>
          <p>A few things are kept in your browser's local storage so they're still there next time. Clearing your site data removes them.</p>
          <dl className="doc-defs">
            {STORED.map(([key, what]) => <div key={key}><dt><code>{key}</code></dt><dd>{what}</dd></div>)}
          </dl>
        </section>

        <section id="terms" className="doc-section">
          <h2 className="title-2">Terms</h2>
          <div className="legal-terms">
            <div>
              <span className="tool-tile is-sm"><Scale size={22} /></span>
              <h3>{siteText('legal.terms.1.title', 'Open source, MIT license')}</h3>
              <p>{siteText('legal.terms.1.body', 'AIScrubber is free. You can use, copy, change and share it, for personal or commercial work, under the MIT license.')}</p>
            </div>
            <div>
              <span className="tool-tile is-sm"><ShieldCheck size={22} /></span>
              <h3>{siteText('legal.terms.2.title', 'Check before you share')}</h3>
              <p>{siteText('legal.terms.2.body', "It matches patterns and doesn't understand context. You're responsible for reading the result before you send or publish it.")}</p>
            </div>
            <div>
              <span className="tool-tile is-sm"><TriangleAlert size={22} /></span>
              <h3>{siteText('legal.terms.3.title', 'No warranty')}</h3>
              <p>{siteText('legal.terms.3.body', "It's provided as is. If it misses something or a file comes out wrong, the authors aren't liable for the damage.")}</p>
            </div>
            <div>
              <span className="tool-tile is-sm"><FileText size={22} /></span>
              <h3>{siteText('legal.terms.4.title', 'Use it lawfully')}</h3>
              <p>{siteText('legal.terms.4.body', 'Follow the privacy and data laws that apply to you, such as GDPR, HIPAA or the DPDP Act.')}</p>
            </div>
          </div>
        </section>

        <section className="about-cta">
          <div className="flex-1 min-w-[240px]">
            <h2 className="title-2">{siteText('legal.contact.title', 'Questions about your data?')}</h2>
            <p>{siteText('legal.contact.body', "Open an issue on GitHub and I'll answer there.")}</p>
          </div>
          <a href={ISSUES_URL} target="_blank" rel="noreferrer" className="pill pill-ink pill-lg">Open an issue</a>
        </section>
      </div>
    </div>
  );
}
