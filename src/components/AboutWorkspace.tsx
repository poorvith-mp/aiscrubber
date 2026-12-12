import { Bug, Code2, Lock, Repeat } from 'lucide-react';
import { siteText } from '../lib/siteText';
import { GithubIcon } from './Brand';

const REPO = 'https://github.com/poorvith-mp/aiscrubber';

function XIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}


export function AboutWorkspace() {
  const RULES = [
    { icon: Lock, title: siteText('about.rule1.title', 'Nothing leaves your tab'), body: siteText('about.rule1.body', 'Your text and images are processed on your device. The site has no backend that receives them.') },
    { icon: Repeat, title: siteText('about.rule2.title', 'Same input, same output'), body: siteText('about.rule2.body', 'Detection is deterministic. Run it twice and you get the same tokens in the same places.') },
    { icon: Code2, title: siteText('about.rule3.title', 'Open source'), body: siteText('about.rule3.body', 'MIT licensed. Every detector is in the repo with its tests, so you can check exactly what it looks for.') },
  ];
  return (
    <div className="about">
      <section className="about-hero">
        <img className="about-portrait" src="/poorvith_profile.jpg" alt="Poorvith M P" width={240} height={240} />
        <div className="about-intro">
          <div className="flex flex-wrap gap-2">
            <span className="pill pill-white">{siteText('about.badge', 'B.Tech CSE student')}</span>
            <span className="pill pill-white">{siteText('about.location', 'Bengaluru, India')}</span>
          </div>
          <h1 className="display-2">{siteText('about.name', 'Poorvith M P')}</h1>
          <p className="lede">{siteText('about.bio', 'I build tools that catch small problems before they get expensive. AIScrubber is one of them.')}</p>
          <div className="about-links">
            <a href="https://poorvithmp.com" target="_blank" rel="noreferrer" className="pill pill-ink">
              <img src="/pm-mark.svg" alt="" width={20} height={20} className="rounded-[6px]" /> poorvithmp.com
            </a>
            <a href="https://github.com/poorvith-mp" target="_blank" rel="noreferrer" className="pill pill-outline"><GithubIcon /> GitHub</a>
            <a href="https://x.com/poorvith_mp" target="_blank" rel="noreferrer" className="pill pill-outline"><XIcon /> @poorvith_mp</a>
            <a href="https://linkedin.com/in/poorvithmp" target="_blank" rel="noreferrer" className="pill pill-outline"><LinkedinIcon /> LinkedIn</a>
          </div>
        </div>
      </section>

      <section className="about-story">
        <h2 className="title-1">{siteText('about.story.title', 'Why I built this')}</h2>
        <p>{siteText('about.story.p1', 'I paste logs into AI chats all the time. Stack traces, failing requests, config dumps. More than once I spotted an API key or a customer\'s email in the middle of one after I\'d already hit enter.')}</p>
        <p>{siteText('about.story.p2', 'Most redaction tools want you to upload the file to their server first. That\'s the same leak with an extra step. So AIScrubber runs inside your browser tab, and the same engine runs in the CLI and the MCP server. Detection is plain pattern matching. No AI model reads your text.')}</p>
        <p>{siteText('about.story.p3', 'It won\'t catch everything. A name inside a sentence or a password with no label around it can slip through. Read the result before you share it. That\'s what the review step is for.')}</p>
      </section>

      <section>
        <h2 className="title-1 mb-6">{siteText('about.rules.title', 'The rules it follows')}</h2>
        <div className="about-rules">
          {RULES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="about-rule">
              <span className="tool-tile"><Icon size={34} strokeWidth={1.75} /></span>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-cta">
        <span className="tool-tile"><Bug size={34} strokeWidth={1.75} /></span>
        <div className="flex-1 min-w-[240px]">
          <h2 className="title-2">{siteText('about.cta.title', 'Found something it missed?')}</h2>
          <p>{siteText('about.cta.body', 'Open an issue with a made-up example of the pattern. Please don\'t paste the real secret.')}</p>
        </div>
        <a href={`${REPO}/issues/new`} target="_blank" rel="noreferrer" className="pill pill-ink pill-lg">Open an issue</a>
      </section>
    </div>
  );
}
