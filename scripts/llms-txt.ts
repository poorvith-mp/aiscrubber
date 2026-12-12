// public/llms.txt: a plain-text summary for AI assistants and agents (llmstxt.org). Written by `npm run guides`.
import { GUIDES, guidePath } from '../src/lib/guides';
import { ROUTES } from '../src/lib/navigation';
import { ORIGIN, PAGE_SEO, TOOL_FAQS } from '../src/lib/seo';

export function renderLlmsTxt(): string {
  const faqs = [...PAGE_SEO.home.faqs, ...TOOL_FAQS.scrub, ...TOOL_FAQS.watermark, ...TOOL_FAQS.images];
  const seen = new Set<string>();
  return `# AIScrubber

> AIScrubber is a free, open-source (MIT) set of privacy tools that remove secrets and personal data from text and images before you share them with an AI or another person. It runs in the browser, as a CLI (npx aiscrubber) and as an MCP server for Claude Code, Claude Desktop and Cursor. Nothing you paste or drop is uploaded. Built by Poorvith M P (https://poorvithmp.com).

## Tools
- [Text Scrubber](${ORIGIN}${ROUTES.scrub.path}): replaces API keys, tokens, passwords in config lines, private key blocks, emails, phone numbers, IP addresses, card numbers (Luhn checked) and account IDs with numbered tokens such as [EMAIL_1] and [SECRET_1]. "Restore a reply" puts the real values back into an AI answer using a key kept in the browser.
- [Watermark Cleaner](${ORIGIN}${ROUTES.watermark.path}): removes zero-width characters, Unicode tag characters, variation selectors, unusual spaces and look-alike letters from text copied out of AI chats. It does not prove who or what wrote a text.
- [Image Cleaner](${ORIGIN}${ROUTES.images.path}): shows and removes GPS, EXIF, PNG text and C2PA metadata from JPEG, PNG and WebP images, and burns blur, pixelation or black boxes into screenshots. It does not verify C2PA signatures.

## Command line and AI editors
- Scrub a file: \`npx aiscrubber scrub app.log --output app.clean.log\`
- Mask and restore: \`npx aiscrubber mask prompt.txt --key session.aiscrub.json\`, then \`npx aiscrubber unmask reply.txt --key session.aiscrub.json\`
- Block secrets at commit time: \`npx aiscrubber check --staged\` (exit 0 clean, 1 findings, 2 incomplete)
- Remove image metadata: \`npx aiscrubber strip-metadata photo.jpg\`
- MCP server: \`npx -y aiscrubber mcp\` (Claude Code: \`claude mcp add aiscrubber -- npx -y aiscrubber mcp\`)
- [Documentation](${ORIGIN}/docs)

## Guides
${GUIDES.map((guide) => `- [${guide.title}](${ORIGIN}${guidePath(guide.slug)}): ${guide.description}`).join('\n')}

## Facts
- Price: free. No account and no paid tier.
- Privacy: text and images are processed in the browser tab or on the local machine. The website's only outside requests are a public GitHub star count and an anonymous visit count. Details: ${ORIGIN}/privacy
- Detection is deterministic pattern matching and checksums, not an AI model. It can miss secrets with no recognizable shape, so output should be reviewed.
- Source: https://github.com/poorvith-mp/aiscrubber. Package: https://www.npmjs.com/package/aiscrubber

## Questions
${faqs.filter(({ q }) => !seen.has(q) && seen.add(q)).map(({ q, a }) => `### ${q}\n${a}`).join('\n\n')}
`;
}
