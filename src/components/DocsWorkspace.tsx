import { BookOpen, Bot, Check, ChevronRight, Copy, FileCode2, FileText, Image as ImageIcon, Puzzle, Sparkles, Terminal, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GUIDES, guidePath } from '../lib/guides';
import { pathFor } from '../lib/navigation';
import { siteList, siteText } from '../lib/siteText';

export const DOCS_ROUNDTRIP_STEPS = [
  { title: 'Scrub your prompt', body: 'Paste it into the Text Scrubber. Private values become tokens like [EMAIL_1].' },
  { title: 'Keep the key', body: "The key stays in your tab. Download it from the Download menu if you'll restore later." },
  { title: 'Ask the AI', body: 'Copy the safe text into ChatGPT or Claude. The AI works with the tokens.' },
  { title: 'Restore', body: 'Open Restore a reply and paste the answer. The tokens turn back into your values.' },
];

const SECTIONS = [
  { id: 'tools', label: 'The three tools' },
  { id: 'cli', label: 'Command line' },
  { id: 'pre-commit', label: 'Pre-commit check' },
  { id: 'mcp', label: 'MCP server' },
  { id: 'rules', label: 'Custom rules' },
  { id: 'limits', label: 'What it can miss' },
];

const START: { id: string; Icon: LucideIcon; title: string; body: string }[] = [
  { id: 'tools', Icon: BookOpen, title: 'In the browser', body: 'Three tools, nothing to install. Your text and images stay in the tab.' },
  { id: 'cli', Icon: Terminal, title: 'In your terminal', body: 'The same engine as a CLI. Run it with npx, pipe logs through it, gate commits.' },
  { id: 'mcp', Icon: Bot, title: 'In your AI editor', body: 'An MCP server for Claude Desktop, Claude Code and Cursor. Runs on your machine.' },
];

const DETECTORS = [
  ['Email addresses', '[EMAIL_1]'],
  ['API keys, tokens and private keys', '[SECRET_1]'],
  ['IP addresses', '[IP_1]'],
  ['Card numbers', '[CARD_1]'],
  ['Customer, user and order IDs', '[ID_1]'],
];

const COMMANDS = [
  ['scrub <file | text>', 'Swap private values for numbered tokens.'],
  ['mask <file | prompt> --key <file>', 'Swap values and save a key so you can restore them later.'],
  ['unmask <ai-file> --key <file>', 'Put your real values back into an AI reply.'],
  ['clean-watermarks <file | text>', 'Remove hidden characters, odd spaces and look-alike letters.'],
  ['strip-metadata <files...>', 'Write clean copies of JPEG, PNG and WebP images. Originals are kept.'],
  ['inspect <file | text>', 'List what it finds without changing anything.'],
  ['check [paths...] --staged', 'Fail a commit that contains a secret.'],
  ['mcp', 'Start the MCP server.'],
];

const MCP_TOOLS = [
  ['scrub_text', 'Scrub text before it goes anywhere else.'],
  ['mask_prompt', 'Mask a prompt. Returns the key only with `includeSessionKey: true`.'],
  ['unmask_response', 'Restore values into a reply. Needs `allowSensitiveOutput: true`.'],
  ['clean_ai_watermarks', 'Remove hidden characters and look-alike letters.'],
  ['inspect_content', 'Report findings without changing the text.'],
  ['reload_rules', 'Pick up edits to `.aiscrubrc.json` without a restart.'],
];

const PACKS = [
  ['devops', 'Kubernetes secrets, Docker configs, Vault tokens and Terraform state.'],
  ['india-ids', 'Aadhaar, PAN, Voter ID, passport and driving licence numbers.'],
  ['healthcare', 'US and EU medical record numbers and patient tags.'],
];

const GUIDE_LINKS = GUIDES.map((guide) => [guide.title, guidePath(guide.slug)] as const);

const MCP_CONFIG = `{
  "mcpServers": {
    "aiscrubber": {
      "command": "npx",
      "args": ["-y", "aiscrubber", "mcp"]
    }
  }
}`;

const RC_EXAMPLE = `{
  "version": 1,
  "extends": ["devops", "india-ids"],
  "customRules": [
    {
      "id": "internal-token",
      "label": "Internal service token",
      "token": "SERVICE_TOKEN",
      "patternString": "srv_[a-zA-Z0-9]{32}",
      "isRegex": true,
      "enabled": true
    }
  ],
  "allowlist": [{ "value": "public-sample-key", "isRegex": false }]
}`;

const PRECOMMIT = `{
  "lint-staged": {
    "*": "npx aiscrubber check --staged"
  }
}`;

/** Short descriptions mark code with backticks: `like this`. */
function withCode(text: string) {
  return text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
}

function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Clipboard blocked: the code is still selectable.
    }
  };
  return (
    <figure className="doc-code">
      <figcaption>
        <span>{label}</span>
        <button type="button" onClick={copy} aria-label={`Copy ${label}`}>
          {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      <pre><code>{code}</code></pre>
    </figure>
  );
}

function ToolDoc({ Icon, title, path, children }: { Icon: LucideIcon; title: string; path: string; children: React.ReactNode }) {
  return (
    <article className="doc-tool">
      <span className="tool-tile is-md"><Icon size={28} /></span>
      <div className="doc-tool-body">
        <h3>{title}</h3>
        {children}
        <a href={path} className="text-link inline-flex items-center gap-1">Open the {title} <ChevronRight size={16} /></a>
      </div>
    </article>
  );
}

export function DocsWorkspace() {
  const [active, setActive] = useState(SECTIONS[0].id);

  // Links like /docs#mcp (from the guides) arrive before this page renders, so jump once it has.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  // Highlight the section being read in the contents list.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );
    SECTIONS.forEach(({ id }) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="doc-page">
      <header className="doc-hero">
        <span className="tool-tile is-xl"><BookOpen size={46} strokeWidth={1.75} /></span>
        <h1 className="display-2">{siteText('docs.title', 'Docs')}</h1>
        <p className="lede">{siteText('docs.intro', 'Everything AIScrubber does, in the browser, in your terminal and inside your AI editor. It all runs on your own machine.')}</p>
      </header>

      <nav className="doc-start" aria-label="Where to start">
        {START.map(({ id, Icon, title, body }) => (
          <a key={id} href={`#${id}`} className="doc-start-card">
            <span className="tool-tile is-md"><Icon size={28} /></span>
            <span className="doc-start-title">{title}</span>
            <span className="doc-start-body">{body}</span>
          </a>
        ))}
      </nav>

      <div className="doc-layout">
        <nav className="doc-toc" aria-label="On this page">
          {SECTIONS.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined}>{label}</a>
          ))}
        </nav>

        <div className="doc-body">
          <section id="tools" className="doc-section">
            <h2 className="title-2">The three tools</h2>
            <p>{siteText('docs.tools.intro', "Open one from the Products menu. Nothing you paste or drop leaves the tab, and there's no account.")}</p>

            <ToolDoc Icon={FileCode2} title="Text Scrubber" path={pathFor('scrub')}>
              <p>Paste a log, a prompt or a config file. Each private value becomes a numbered token, and the same value always gets the same token.</p>
              <table className="doc-table">
                <thead><tr><th>What it finds</th><th>Becomes</th></tr></thead>
                <tbody>{DETECTORS.map(([what, token]) => <tr key={token}><td>{what}</td><td><code>{token}</code></td></tr>)}</tbody>
              </table>
              <p>In Settings you can add your own words to hide, or turn on rule packs for Indian IDs, healthcare and DevOps secrets.</p>
              <h4>{siteText('docs.howItWorks.title', 'Get your values back from an AI reply')}</h4>
              <ol className="doc-steps">
                {siteList('docs.howItWorks.steps', DOCS_ROUNDTRIP_STEPS).map((step) => (
                  <li key={step.title}><strong>{step.title}.</strong> {step.body}</li>
                ))}
              </ol>
            </ToolDoc>

            <ToolDoc Icon={Sparkles} title="Watermark Cleaner" path={pathFor('watermark')}>
              <p>Text copied out of an AI chat can carry characters you can't see. This removes them:</p>
              <ul className="doc-list">
                <li>Zero-width characters, like U+200B and U+FEFF</li>
                <li>Unicode tag characters (U+E0000 to U+E007F), which can hide a whole message</li>
                <li>Odd spaces, like non-breaking and thin spaces</li>
                <li>Look-alike letters, such as a Cyrillic "а" posing as a Latin "a"</li>
              </ul>
              <p>It can also swap stock phrases like "delve into" or "plays a crucial role". Those are plain find-and-replace rules you can switch off. None of this tells you who or what wrote the text.</p>
              <p className="doc-note">The cleaning rules started from <a className="text-link" href="https://github.com/guillaumemeyer/watermarks-remover" target="_blank" rel="noreferrer">watermarks-remover</a> by Guillaume Meyer.</p>
            </ToolDoc>

            <ToolDoc Icon={ImageIcon} title="Image Cleaner" path={pathFor('images')}>
              <p>Drop a photo or screenshot to see what's hidden in it: GPS location, camera details, editing software and C2PA content credentials. Then download a copy with all of it removed.</p>
              <ul className="doc-list">
                <li>JPEG and PNG: see, edit and remove metadata</li>
                <li>WebP: remove EXIF and XMP</li>
                <li>Cover areas: draw boxes to black out, blur or pixelate. The result is saved as a new PNG.</li>
              </ul>
              <p>It finds C2PA markers but doesn't check their signatures or tell you who made the image. PDF and audio files aren't supported, because rewriting them byte by byte can break them.</p>
            </ToolDoc>
          </section>

          <section id="cli" className="doc-section">
            <h2 className="title-2">Command line</h2>
            <p>The CLI uses the same engine as the site. Run it with npx, no install needed. Every command has its own help: <code>npx aiscrubber help scrub</code>.</p>
            <CodeBlock label="Terminal" code={'npx aiscrubber scrub ./incident.log --output ./incident.clean.log\ncat app.log | npx aiscrubber scrub'} />
            <dl className="doc-defs">
              {COMMANDS.map(([cmd, what]) => (
                <div key={cmd}><dt><code>{cmd}</code></dt><dd>{what}</dd></div>
              ))}
            </dl>
            <p>Useful flags: <code>-o</code> writes to a file, <code>--json</code> gives structured output, <code>--config</code> points at a rules file, and <code>--no-suppress</code> shows strings that look like hashes too. Files over 64 MiB stream in chunks and need <code>--output</code>.</p>
          </section>

          <section id="pre-commit" className="doc-section">
            <h2 className="title-2">Pre-commit check</h2>
            <p>Stop a secret before it reaches git. <code>check --staged</code> scans what you're about to commit.</p>
            <CodeBlock label="package.json" code={PRECOMMIT} />
            <dl className="doc-defs">
              <div><dt><code>0</code></dt><dd>Nothing found.</dd></div>
              <div><dt><code>1</code></dt><dd>Found something. The commit stops.</dd></div>
              <div><dt><code>2</code></dt><dd>The scan couldn't finish, for example an unreadable file.</dd></div>
            </dl>
            <p>Using the pre-commit framework instead? Add a local hook with <code>entry: npx aiscrubber check --staged</code> and <code>pass_filenames: false</code>.</p>
          </section>

          <section id="mcp" className="doc-section">
            <h2 className="title-2">MCP server</h2>
            <p>Let your AI editor scrub text itself before it sends anything on. Add this to the config of Claude Desktop, Claude Code or Cursor:</p>
            <CodeBlock label="MCP config" code={MCP_CONFIG} />
            <dl className="doc-defs">
              {MCP_TOOLS.map(([name, what]) => (
                <div key={name}><dt><code>{name}</code></dt><dd>{withCode(what)}</dd></div>
              ))}
            </dl>
            <p className="doc-note"><TriangleAlert size={16} /> A restore key holds your real values. Don't paste it into an AI chat.</p>
          </section>

          <section id="rules" className="doc-section">
            <h2 className="title-2">Custom rules</h2>
            <p>Put a <code>.aiscrubrc.json</code> in your project root. The CLI and MCP server read it; in the browser, add rules from the Text Scrubber's Settings.</p>
            <CodeBlock label=".aiscrubrc.json" code={RC_EXAMPLE} />
            <div className="doc-packs">
              {PACKS.map(([name, what]) => (
                <div key={name} className="doc-pack">
                  <span className="tool-tile is-sm"><Puzzle size={22} /></span>
                  <div><code>{name}</code><p>{what}</p></div>
                </div>
              ))}
            </div>
          </section>

          <section id="limits" className="doc-section">
            <h2 className="title-2">What it can miss</h2>
            <p>{siteText('docs.limits.intro', "AIScrubber matches patterns. It doesn't read for meaning, so check the result before you share it.")}</p>
            <ul className="doc-list">
              <li>A name inside a sentence, or a password with no label around it, can slip through.</li>
              <li>Strings that look random may be skipped as hashes. <code>inspect --no-suppress</code> shows them.</li>
              <li>Keep downloaded keys (<code>.aiscrub.json</code>) private. They hold your original values.</li>
              <li>Keep the original image until you've checked the clean copy.</li>
            </ul>
            <div className="doc-guides">
              <h3>Step-by-step guides</h3>
              {GUIDE_LINKS.map(([title, href]) => (
                <a key={href} href={href} className="doc-guide">
                  <span className="tool-tile is-sm"><FileText size={20} /></span>
                  {title}
                  <ChevronRight size={16} className="ml-auto" />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
