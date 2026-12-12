// Step-by-step guides, one per question people search for. `npm run guides` turns this list into
// static pages in public/guides/ (plain HTML, readable without JavaScript) and the sitemap.
import type { Faq } from './seo';

export type GuideTool = 'scrub' | 'watermark' | 'images' | 'docs';

export type Guide = {
  slug: string;
  tool: GuideTool;
  /** File name in public/social/og and public/social/x. */
  card: string;
  /** The page's h1, phrased the way people search. */
  title: string;
  /** Browser title; " | AIScrubber" is added. */
  metaTitle: string;
  description: string;
  updated: string;
  intro: string;
  steps: Array<{ title: string; body: string }>;
  example?: { label: string; before: string; after: string };
  code?: { label: string; text: string };
  sections?: Array<{ title: string; body: string }>;
  limits: string;
  faqs: Faq[];
  cta: { label: string; href: string };
};

export const GUIDES: Guide[] = [
  {
    slug: 'remove-api-keys-before-pasting-into-chatgpt',
    tool: 'scrub',
    card: 'home',
    title: 'How to remove API keys and passwords before pasting into ChatGPT',
    metaTitle: 'Remove API keys and passwords before pasting into ChatGPT',
    description: 'Hide API keys, tokens, passwords and emails in code or logs before you paste them into ChatGPT, Claude or Gemini. Free, runs in your browser.',
    updated: '2026-12-13',
    intro: 'Pasting a stack trace or a config file into an AI chat is the fastest way to get help, and the easiest way to leak a live key. Anything you paste is stored by the provider and may be read by people reviewing chats. Swap the secrets out first, then paste.',
    steps: [
      { title: 'Paste the text into the Text Scrubber', body: 'Code, logs, .env files, error messages. Pick Developer logs for technical text. Nothing is uploaded: detection runs in your browser tab.' },
      { title: 'Check what was found', body: 'API keys, bearer tokens, JWTs, private key blocks, passwords in config lines, emails and IPs are highlighted and swapped for tokens like [SECRET_1]. Add your own words if something was missed.' },
      { title: 'Copy the safe version into the AI chat', body: 'The AI still sees the shape of your problem, just not the secret. If you need the real values in the answer, use Restore a reply afterwards.' },
    ],
    example: { label: 'A config line before and after', before: 'OPENAI_API_KEY=sk-proj-4f9a...redacted-demo\nDB_PASS=hunter2-prod', after: 'OPENAI_API_KEY=[SECRET_1]\nDB_PASS=[SECRET_2]' },
    code: { label: 'Same thing in your terminal', text: 'npx aiscrubber scrub ./error.log --output ./error.clean.log' },
    sections: [
      { title: 'If a key already went into a chat', body: 'Scrubbing afterwards does not help. Rotate the key with the provider (OpenAI, AWS, GitHub, Stripe and so on), then delete the chat. Deleting alone is not enough because the key may already be logged.' },
    ],
    limits: 'Detection is pattern matching. A secret with no recognizable shape, such as a plain word used as a password with no "password=" before it, can slip through. Read the output before you paste it, or add the value as a word to hide.',
    faqs: [
      { q: 'Does ChatGPT store what I paste?', a: 'Chats are stored by the provider and, depending on your settings and plan, may be used for training or reviewed. Assume anything you paste is shared.' },
      { q: 'Does AIScrubber upload my code to check it?', a: 'No. The Text Scrubber runs in your browser tab, and the code is open source, so you can check that nothing you paste is sent anywhere.' },
    ],
    cta: { label: 'Open the Text Scrubber', href: '/text-scrubber?demo=incident-log' },
  },
  {
    slug: 'scrub-logs-before-sharing',
    tool: 'scrub',
    card: 'guide-logs',
    title: 'Scrub logs before sharing',
    metaTitle: 'Scrub logs before sharing them with an AI or a colleague',
    description: 'Remove IP addresses, emails, tokens and customer IDs from log files before you attach them to a ticket, a chat or an AI prompt.',
    updated: '2026-12-13',
    intro: 'Incident logs are full of things that should not travel: internal IPs, customer emails, session tokens and order IDs. Clean a copy before it goes into a ticket, a Slack thread or an AI chat.',
    steps: [
      { title: 'Paste the log or drop the file', body: 'Paste text, or use Clean files to drop up to 20 log, text, JSON or CSV files at once.' },
      { title: 'Review each replacement', body: 'Every value is swapped for a numbered token, so the same IP stays [IP_1] everywhere and the log still makes sense.' },
      { title: 'Copy or download the clean log', body: 'Download one file or a ZIP of all of them. Originals are never changed.' },
    ],
    example: { label: 'A log line before and after', before: 'Host: 192.168.1.44\nContact: ops@example.com', after: 'Host: [IP_1]\nContact: [EMAIL_1]' },
    code: { label: 'For large files, use the CLI', text: 'npx aiscrubber scrub incident.log --output incident.clean.log' },
    limits: 'Detection is pattern-based. Review the result. Names and street addresses may need a custom word rule or manual selection.',
    faqs: [
      { q: 'How big a log can I clean?', a: 'The browser takes files up to 5 MB each, 20 MB in total. The CLI streams files of any size.' },
      { q: 'Will the same IP get the same token everywhere?', a: 'Yes. Each distinct value gets one token for the whole text, so you can still follow a request through the log.' },
    ],
    cta: { label: 'Open the incident-log demo', href: '/text-scrubber?demo=incident-log' },
  },
  {
    slug: 'mask-and-restore-ai-prompts',
    tool: 'scrub',
    card: 'guide-prompts',
    title: 'Mask and restore AI prompts',
    metaTitle: 'Mask a prompt, then restore the real values in the AI reply',
    description: 'Send an AI a prompt with tokens instead of private values, then put your real names, emails and keys back into its answer. Runs in your browser.',
    updated: '2026-12-13',
    intro: 'Sometimes you need the AI to write something that includes the private values: an email to a customer, a fixed config file. Mask the prompt, let the AI work with tokens, then restore the real values locally.',
    steps: [
      { title: 'Mask your prompt', body: 'Paste it into the Text Scrubber. Private values become tokens like [EMAIL_1], and a key that maps each token back is kept in your tab.' },
      { title: 'Send the masked prompt', body: 'The AI writes its answer using the tokens, which it treats like names.' },
      { title: 'Restore the reply', body: 'Paste the answer into Restore a reply. Every token turns back into your original value, exactly.' },
    ],
    example: { label: 'A reply before and after restoring', before: 'Hi [EMAIL_1], your refund is on its way.', after: 'Hi mia@example.com, your refund is on its way.' },
    code: { label: 'The same round trip in the CLI', text: 'npx aiscrubber mask prompt.txt --key session.aiscrub.json\nnpx aiscrubber unmask reply.txt --key session.aiscrub.json' },
    limits: 'The key file contains your original values. Keep it private and never paste it into an AI service. If the AI rewrites a token (for example [EMAIL 1] without the underscore), restore it by hand.',
    faqs: [
      { q: 'Where is the restore key kept?', a: 'In your browser tab, in memory. It is gone when you close the tab unless you download it.' },
    ],
    cta: { label: 'Open the mask and restore demo', href: '/text-scrubber?demo=mask-restore' },
  },
  {
    slug: 'hide-private-details-in-text',
    tool: 'scrub',
    card: 'guide-text',
    title: 'Hide private details in text',
    metaTitle: 'Hide emails, phone numbers and IDs in text before you share it',
    description: 'Hide emails, phone numbers, card numbers and account IDs in a message or document before you share it. Free, private, no upload.',
    updated: '2026-12-13',
    intro: 'Forwarding a customer message, posting a screenshot of a chat, asking an AI to rewrite a complaint: everyday text carries emails, phone numbers and account numbers. Hide them in one paste.',
    steps: [
      { title: 'Paste the message', body: 'Choose Everyday text. Regional checks such as Indian ID formats can be turned on in Settings.' },
      { title: 'Check the highlights', body: 'Emails, phone numbers, card numbers and IDs are swapped for tokens. Add names or anything else under words to hide.' },
      { title: 'Copy the safe text', body: 'Share it, or paste it into an AI to rewrite. Restore the real values later if you need them.' },
    ],
    example: { label: 'A message before and after', before: 'Please refund mia@example.com, card 4111 1111 1111 1111.', after: 'Please refund [EMAIL_1], card [CARD_1].' },
    limits: 'Detection is pattern-based. Names and street addresses are not detected automatically. Add them as words to hide.',
    faqs: [
      { q: 'Does it detect names?', a: 'Not automatically. Add names under words to hide and every occurrence is replaced.' },
    ],
    cta: { label: 'Open the message demo', href: '/text-scrubber?demo=everyday-message' },
  },
  {
    slug: 'is-it-safe-to-paste-code-into-ai',
    tool: 'scrub',
    card: 'text-scrubber',
    title: 'Is it safe to paste code into ChatGPT, Claude or Gemini?',
    metaTitle: 'Is it safe to paste code into ChatGPT, Claude or Gemini?',
    description: 'What actually leaks when you paste code into an AI chat, what your company policy probably cares about, and how to share code without the secrets.',
    updated: '2026-12-13',
    intro: 'Usually the code itself is not the problem. The risk is what rides along with it: keys in config, internal hostnames, customer data in fixtures and logs. Strip those and most code is fine to share, within your company\'s rules.',
    steps: [
      { title: 'Check your company policy first', body: 'Some teams ban pasting proprietary code into consumer AI chats, or allow only enterprise plans that do not train on your data. No tool overrides that.' },
      { title: 'Remove secrets and personal data', body: 'Run the snippet through the Text Scrubber. Keys, tokens, emails, IPs and IDs become tokens before you paste.' },
      { title: 'Share the smallest piece that shows the problem', body: 'A failing function and its error teach the AI as much as the whole repository, and expose far less.' },
    ],
    sections: [
      { title: 'What leaks most often', body: 'API keys in .env and config files, database connection strings, internal URLs and IPs in logs, real customer emails in test fixtures, and JWTs copied from browser dev tools.' },
      { title: 'Inside your editor', body: 'If you use Claude Code, Claude Desktop or Cursor, the AIScrubber MCP server lets the assistant scrub text before it reads it.' },
    ],
    limits: 'Scrubbing removes recognizable secrets, not business logic. If the code itself is confidential, scrubbing does not make it shareable.',
    faqs: [
      { q: 'Do AI chats train on my code?', a: 'It depends on the provider, your plan and your settings. Business and API plans usually do not train on inputs; free consumer plans often can unless you opt out.' },
    ],
    cta: { label: 'Scrub a snippet', href: '/text-scrubber' },
  },
  {
    slug: 'remove-gps-location-from-photos',
    tool: 'images',
    card: 'image-cleaner',
    title: 'How to remove GPS location and EXIF data from a photo',
    metaTitle: 'Remove GPS location and EXIF data from a photo for free',
    description: 'See the location, camera and software data hidden in a photo, then save a clean copy without it. JPEG, PNG and WebP. Nothing is uploaded.',
    updated: '2026-12-13',
    intro: 'Phone photos usually record where they were taken, down to a few meters, plus the camera model and the time. Many apps keep that data when you send the original file. Remove it before you share.',
    steps: [
      { title: 'Drop the photo into the Image Cleaner', body: 'JPEG, PNG or WebP. One photo or a whole folder. The file is opened in your browser and never uploaded.' },
      { title: 'See what is inside', body: 'Location (with a map link), camera make and model, editing software and content credential markers are listed.' },
      { title: 'Download the clean copy', body: 'The copy has the metadata removed. Your original file is left as it was.' },
    ],
    code: { label: 'Many photos at once from the terminal', text: 'npx aiscrubber strip-metadata ./photo.jpg ./screenshot.png' },
    limits: 'Removing metadata does not remove what is visible in the picture. A street sign or a window view can still give away a location. Cover those areas too.',
    faqs: [
      { q: 'Do WhatsApp and Instagram remove location data?', a: 'Most social apps strip location from the copy they publish, but sending a photo as a file or document often keeps it. Cleaning it yourself removes the doubt.' },
      { q: 'Does it remove C2PA content credentials?', a: 'It detects C2PA markers in JPEG and PNG files and removes them with the rest of the metadata. It does not verify signatures.' },
    ],
    cta: { label: 'Open the Image Cleaner', href: '/image-cleaner' },
  },
  {
    slug: 'blur-private-details-in-screenshots',
    tool: 'images',
    card: 'image-cleaner',
    title: 'How to blur faces, names and keys in a screenshot',
    metaTitle: 'Blur or black out faces, names and keys in a screenshot',
    description: 'Cover faces, names, emails and API keys in a screenshot with blur, pixelation or a black box that cannot be undone. Free, in your browser.',
    updated: '2026-12-13',
    intro: 'Screenshots of dashboards, chats and terminals end up in bug reports and AI prompts. A quick marker scribble can often be reversed. Cover private areas with an edit that is burned into the image.',
    steps: [
      { title: 'Drop the screenshot into the Image Cleaner', body: 'Open the Cover areas tab.' },
      { title: 'Draw over anything private', body: 'Faces, names, emails, keys, addresses. Choose blur, pixelate or black out.' },
      { title: 'Download the covered image', body: 'The covers are burned into the pixels and the metadata is removed in the same step.' },
    ],
    limits: 'Light blur or pixelation on short text can sometimes be guessed. For keys and passwords, use black out.',
    faqs: [
      { q: 'Can someone undo the blur?', a: 'The covered pixels are replaced in the saved file, so there is no layer to remove. Weak pixelation of short text can sometimes be guessed, which is why black out is the safe choice for secrets.' },
    ],
    cta: { label: 'Open the Image Cleaner', href: '/image-cleaner' },
  },
  {
    slug: 'remove-hidden-characters-from-chatgpt-text',
    tool: 'watermark',
    card: 'watermark-cleaner',
    title: 'How to remove hidden characters from ChatGPT text',
    metaTitle: 'Remove hidden and zero-width characters from ChatGPT text',
    description: 'Find and remove zero-width spaces, non-breaking spaces and look-alike letters in text copied from ChatGPT, Claude or Gemini. Free, in your browser.',
    updated: '2026-12-13',
    intro: 'Text copied out of an AI chat can carry characters you cannot see: zero-width spaces, no-break spaces, Unicode tag characters and letters from other alphabets that look like Latin ones. They break code, search and diffs.',
    steps: [
      { title: 'Paste the text into the Watermark Cleaner', body: 'Pick a profile: Everything, Prose, Code, or Hidden characters only if you want the wording left alone.' },
      { title: 'See what was found', body: 'Each hidden character is marked and counted by type.' },
      { title: 'Copy the cleaned text', body: 'Or download it as a file. Settings let you keep characters you actually need.' },
    ],
    example: { label: 'A word with a zero-width space', before: 'hel\\u200Blo', after: 'hello' },
    code: { label: 'Clean a file in the terminal', text: 'npx aiscrubber clean-watermarks ./draft.md --output ./draft.clean.md' },
    limits: 'Finding hidden characters does not prove the text was written by AI, and removing them does not change the wording or make text undetectable.',
    faqs: [
      { q: 'Why does my code fail after copying it from ChatGPT?', a: 'A no-break space or zero-width character inside an identifier or an indent looks right but is a different character to the compiler. Cleaning the text fixes it.' },
    ],
    cta: { label: 'Open the Watermark Cleaner', href: '/watermark-cleaner' },
  },
  {
    slug: 'block-secrets-with-a-pre-commit-hook',
    tool: 'docs',
    card: 'docs',
    title: 'How to block API keys from being committed with a pre-commit hook',
    metaTitle: 'Block API keys and secrets at commit time with a Git hook',
    description: 'Stop keys, tokens and passwords from reaching Git history. Set up npx aiscrubber check --staged with Husky, lint-staged or pre-commit.',
    updated: '2026-12-13',
    intro: 'A secret in Git history is public the moment the repository is, even after you delete it in a later commit. Check staged changes before each commit and fail if a key is about to go in.',
    steps: [
      { title: 'Try the check once', body: 'Stage a change and run the command below. It exits 0 when clean, 1 when it finds something and 2 when it could not scan.' },
      { title: 'Run it on every commit', body: 'Add it to Husky or lint-staged, or to a pre-commit framework config.' },
      { title: 'Fix, do not bypass', body: 'Move the value into an environment variable or a secrets manager, then commit again.' },
    ],
    code: { label: 'Check what is staged', text: 'npx aiscrubber check --staged' },
    sections: [
      { title: 'lint-staged', body: 'In package.json: "lint-staged": { "*": "npx aiscrubber check --staged" }' },
      { title: 'pre-commit framework', body: 'Add a local hook with entry "npx aiscrubber check --staged", language system and pass_filenames false.' },
    ],
    limits: 'Binary files, symlinks and submodules are skipped and listed. A secret that was already committed stays in history: rotate it.',
    faqs: [
      { q: 'I already committed a key. What now?', a: 'Rotate the key first, since it may already be copied. Then remove it from history with a tool such as git filter-repo and force-push, after warning your team.' },
    ],
    cta: { label: 'Read the CLI docs', href: '/docs#pre-commit' },
  },
  {
    slug: 'add-a-privacy-scrubber-to-claude-code-and-cursor',
    tool: 'docs',
    card: 'docs',
    title: 'How to add a privacy scrubber to Claude Code, Claude Desktop and Cursor',
    metaTitle: 'Add a privacy scrubber MCP server to Claude Code and Cursor',
    description: 'Connect the AIScrubber MCP server so Claude Code, Claude Desktop or Cursor can scrub secrets and personal data from text before it reads it.',
    updated: '2026-12-13',
    intro: 'AI editors read files, logs and terminal output on your behalf. The AIScrubber MCP server gives them tools to scrub that text, mask a prompt and restore values, running locally over stdio.',
    steps: [
      { title: 'Add the server', body: 'Claude Code: run the command below. Claude Desktop and Cursor: add the JSON to their MCP settings file.' },
      { title: 'Ask the assistant to use it', body: 'For example: "scrub this log with aiscrubber before reading it". Tools include scrub_text, mask_prompt, unmask_response and clean_ai_watermarks.' },
      { title: 'Bring your own rules', body: 'Rules in .aiscrubrc.json are picked up, and reload_rules applies edits without a restart.' },
    ],
    code: { label: 'Claude Code', text: 'claude mcp add aiscrubber -- npx -y aiscrubber mcp' },
    sections: [
      { title: 'Claude Desktop and Cursor', body: '{ "mcpServers": { "aiscrubber": { "command": "npx", "args": ["-y", "aiscrubber", "mcp"] } } }' },
    ],
    limits: 'The assistant decides when to call a tool. Text it reads without calling the scrubber is not scrubbed. Restore keys contain your original values: never send them to an AI.',
    faqs: [
      { q: 'Does the MCP server send anything online?', a: 'No. It runs on your machine over stdio and processes text locally.' },
    ],
    cta: { label: 'Read the MCP docs', href: '/docs#mcp' },
  },
];

export const guidePath = (slug: string) => `/guides/${slug}/`;

export const guidesForTool = (tool: GuideTool) => GUIDES.filter((guide) => guide.tool === tool);
