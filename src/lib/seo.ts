// Search and link-preview data for each page: social card, keywords and the FAQ that is both
// shown on the page and published as FAQPage structured data. One source, so the two never drift.
import type { ToolView } from './navigation';
import { HOME_FAQS } from './landing';

export const ORIGIN = 'https://aiscrubber.poorvithmp.com';

export type Faq = { q: string; a: string };

export type PageSeo = {
  /** File name in public/social/og and public/social/x. */
  card: string;
  cardAlt: string;
  keywords: string[];
  /** Shown on the page and published as FAQPage data. Empty when the page has no FAQ. */
  faqs: Faq[];
};

export const TOOL_FAQS: Record<'scrub' | 'watermark' | 'images', Faq[]> = {
  scrub: [
    {
      q: 'Is it safe to paste API keys or logs into ChatGPT, Claude or Gemini?',
      a: 'Treat anything you paste into an AI chat as shared with that provider. Run the text through the Text Scrubber first: API keys, tokens, emails, IPs and card numbers become tokens like [SECRET_1], and the real values never leave your tab.',
    },
    {
      q: 'What does the Text Scrubber find?',
      a: 'API keys, bearer tokens, private key blocks, emails, IP addresses, card numbers (Luhn checked) and customer, user and order IDs. Rule packs add DevOps, healthcare and Indian ID formats, and you can add your own words and patterns.',
    },
    {
      q: 'Can I put my real values back into the AI answer?',
      a: 'Yes. Open Restore a reply, paste the AI answer and the tokens turn back into your original values. The key that makes this possible stays in your browser unless you download it.',
    },
    {
      q: 'Can I scrub several files at once?',
      a: 'Yes. Clean files takes up to 20 text, log, Markdown, JSON or CSV files, 5 MB each, and gives you a ZIP of cleaned copies. For bigger files use the CLI: npx aiscrubber scrub app.log.',
    },
  ],
  watermark: [
    {
      q: 'Why does text copied from ChatGPT break my code or formatting?',
      a: 'AI chat text can carry zero-width spaces, non-breaking spaces and look-alike letters you cannot see. They break code, search and diffs. The Watermark Cleaner shows each one and removes it.',
    },
    {
      q: 'What hidden characters does it remove?',
      a: 'Zero-width spaces and joiners, Unicode tag characters, variation selectors, unusual spaces such as no-break and narrow spaces, and look-alike letters from other alphabets. You choose the profile: everything, prose, code or hidden characters only.',
    },
    {
      q: 'Does removing them make text undetectable as AI-written?',
      a: 'No. The cleaner only removes characters. It does not change wording, and finding hidden characters does not prove which model or person wrote a text.',
    },
  ],
  images: [
    {
      q: 'How do I remove GPS location from a photo before sharing it?',
      a: 'Drop the photo into the Image Cleaner. It shows the location and camera details stored inside, and Download clean image saves a copy without them. The photo is processed in your browser and never uploaded.',
    },
    {
      q: 'Which formats and metadata does it handle?',
      a: 'JPEG, PNG and WebP. It removes EXIF data such as GPS, camera model and editing software, PNG text chunks and C2PA content credential markers. It does not verify C2PA signatures.',
    },
    {
      q: 'Can I hide faces, names or keys in a screenshot?',
      a: 'Yes. Draw boxes over anything private and choose blur, pixelate or black out. The cover is burned into the saved image, so it cannot be removed afterwards.',
    },
  ],
};

const card = (name: string, alt: string) => ({ card: name, cardAlt: alt });

export const PAGE_SEO: Record<ToolView, PageSeo> = {
  home: {
    ...card('home', 'AIScrubber: scrub secrets before you paste into AI. An email address becomes [EMAIL_1].'),
    keywords: ['remove API keys before ChatGPT', 'redact PII from text', 'scrub secrets from logs', 'remove EXIF metadata', 'remove zero-width characters', 'AI privacy tool', 'data masking for LLM prompts'],
    faqs: HOME_FAQS,
  },
  scrub: {
    ...card('text-scrubber', 'Text Scrubber: hide personal details before you share. An email address becomes [EMAIL_1].'),
    keywords: ['redact API keys', 'mask PII before ChatGPT', 'remove secrets from logs', 'anonymize text for AI', 'hide emails and IP addresses', 'prompt masking'],
    faqs: TOOL_FAQS.scrub,
  },
  watermark: {
    ...card('watermark-cleaner', 'Watermark Cleaner: clean hidden characters. A zero-width space is removed from a word.'),
    keywords: ['remove zero-width characters', 'remove hidden characters from ChatGPT text', 'invisible unicode remover', 'clean AI text formatting', 'remove non-breaking spaces'],
    faqs: TOOL_FAQS.watermark,
  },
  images: {
    ...card('image-cleaner', 'Image Cleaner: remove photo metadata. GPS coordinates are removed from a clean copy.'),
    keywords: ['remove GPS from photo', 'EXIF remover online', 'strip image metadata', 'remove C2PA metadata', 'blur faces in screenshot', 'remove location from picture'],
    faqs: TOOL_FAQS.images,
  },
  docs: {
    ...card('docs', 'How to use AIScrubber: the Text Scrubber in your browser and npx aiscrubber in your terminal.'),
    keywords: ['aiscrubber CLI', 'MCP server for privacy', 'pre-commit secret scanner', 'Claude Code MCP', 'Cursor MCP'],
    faqs: [],
  },
  legal: {
    ...card('privacy', 'What stays on your device: text, prompts, images and files are processed locally.'),
    keywords: ['AIScrubber privacy', 'browser-local processing'],
    faqs: [],
  },
  about: {
    ...card('about', 'Who built AIScrubber: Poorvith M P.'),
    keywords: ['Poorvith M P', 'AIScrubber author'],
    faqs: [],
  },
};

export const cardUrl = (kind: 'og' | 'x', name: string) => `${ORIGIN}/social/${kind}/${name}.png`;

export function faqJsonLd(faqs: Faq[], url: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}
