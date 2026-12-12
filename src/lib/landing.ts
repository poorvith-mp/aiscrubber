// Landing page content and routing. Kept out of the component so tests can check
// that every link lands on a real workspace and that the hero sample really is clean.
import type { ToolView } from './navigation';
import { scrubBuiltIns } from './scrubCore.js';

export const HOME_HERO_CTA: { primary: ToolView; secondary: ToolView } = {
  primary: 'scrub',
  secondary: 'docs',
};

export interface HomeTask {
  view: ToolView;
  /** What the person has in hand, in their words. */
  have: string;
  /** What the tool does to it. */
  does: string;
}

export const HOME_TASKS: HomeTask[] = [
  {
    view: 'scrub',
    have: 'A log, a prompt or a config file',
    does: 'Replaces emails, IPs, card numbers and API keys with tokens like [EMAIL_1]. Paste the AI\'s reply back in and your real values return.',
  },
  {
    view: 'watermark',
    have: 'Text you copied from an AI chat',
    does: 'Removes zero-width characters, odd spaces and look-alike letters hidden in the copy.',
  },
  {
    view: 'images',
    have: 'A photo or screenshot',
    does: 'Shows GPS location, camera details and C2PA markers, covers the areas you draw, and saves a copy with the metadata removed.',
  },
];

export const HERO_SAMPLE = `2026-12-04 09:14:52 ERROR checkout: card declined
customer=ana.souza@example.com ip=203.0.113.42
card=4111 1111 1111 1111
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vLXVzZXIifQ.c2lnbmVkLWZvci10aGUtZGVtbw
aws_access_key_id=AKIA4QX7RZ2MPL9TBN3D`;

/** The raw values in HERO_SAMPLE that must never appear in the scrubbed version. */
export const HERO_SAMPLE_SECRETS = [
  'ana.souza@example.com',
  '203.0.113.42',
  '4111 1111 1111 1111',
  'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vLXVzZXIifQ.c2lnbmVkLWZvci10aGUtZGVtbw',
  'AKIA4QX7RZ2MPL9TBN3D',
];

export function heroSampleScrubbed(): string {
  return scrubBuiltIns(HERO_SAMPLE).text;
}

export interface Segment {
  text: string;
  marked: boolean;
}

/** Split text into plain and marked runs. `needles` are the values to mark. */
export function markSegments(text: string, needles: string[]): Segment[] {
  const found = needles.filter(Boolean);
  if (found.length === 0) return [{ text, marked: false }];
  const escaped = found.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escaped.join('|')})`, 'g');
  return text
    .split(pattern)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, marked: found.includes(part) }));
}

/** The tokens the engine wrote into the scrubbed sample, for highlighting. */
export function sampleTokens(scrubbed: string): string[] {
  return [...new Set(scrubbed.match(/\[[A-Z_]+_\d+\]/g) || [])];
}

/** Shown on the page as "N detectors". Checked against detectorDefinitions in tests. */
export const HOME_DETECTOR_COUNT = 10;

export interface HomePack {
  name: string;
  title: string;
  body: string;
  /** Tokens the pack writes, in file order. Checked against packs/*.json in tests. */
  tokens: string[];
}

export const HOME_PACKS: HomePack[] = [
  {
    name: 'devops',
    title: 'DevOps',
    body: 'Private key blocks, JWTs and database connection strings, passwords included.',
    tokens: ['PEM', 'JWT', 'DATABASE_URL'],
  },
  {
    name: 'healthcare',
    title: 'Healthcare',
    body: 'Provider and patient identifiers that show up in exports and support tickets.',
    tokens: ['NPI', 'MRN'],
  },
  {
    name: 'india-ids',
    title: 'India IDs',
    body: 'PAN, Aadhaar, IFSC and UPI formats for Indian identity and payment data.',
    tokens: ['PAN', 'AADHAAR', 'IFSC', 'UPI'],
  },
];

export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'What is AIScrubber?',
    a: 'A set of small tools that take private details out of text and images before you share them with an AI, a colleague or an issue tracker. It runs in your browser, in your terminal and inside AI editors through MCP.',
  },
  {
    q: 'Is anything I paste uploaded?',
    a: 'No. Text, prompts and images are processed in the browser tab. The only outside requests are the public GitHub star count and an anonymous visit count, and neither carries your content.',
  },
  {
    q: 'How do I remove API keys and passwords before pasting into ChatGPT?',
    a: 'Paste the text into the Text Scrubber. Keys, tokens, passwords in config lines, emails and IPs are swapped for tokens like [SECRET_1] before you copy it. Paste the safe version into ChatGPT, Claude or Gemini.',
  },
  {
    q: 'Does it use AI to find secrets?',
    a: 'No. Detection is pattern matching, checksums such as Luhn and Verhoeff, and file parsing. The same input always gives the same output, in the browser, the CLI and the MCP server.',
  },
  {
    q: 'Can I get the original values back?',
    a: 'Yes. The Text Scrubber keeps a private key in your tab, and you can download it. Paste the AI answer into Restore a reply and the tokens turn back into the originals exactly.',
  },
  {
    q: 'Does the Watermark Cleaner prove a text was written by AI?',
    a: 'No. It finds and removes hidden characters such as zero-width spaces and tag characters. Finding them does not prove which model or person wrote the text.',
  },
  {
    q: 'Will it catch every secret?',
    a: 'No automatic tool can. AIScrubber shows every change for review, lets you add your own words and patterns, and offers rule packs for common formats. Read the output before you share it.',
  },
  {
    q: 'Can I use it in my terminal or inside Claude Code and Cursor?',
    a: 'Yes. Run npx aiscrubber scrub app.log in a terminal, block secrets at commit time with npx aiscrubber check --staged, or add the MCP server so Claude Code, Claude Desktop or Cursor can scrub text for you.',
  },
  {
    q: 'Is AIScrubber free?',
    a: 'Yes. The website, the CLI and the MCP server are free and open source under the MIT license. There is no account and no paid tier.',
  },
];
