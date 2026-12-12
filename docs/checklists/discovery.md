# Discovery checklist: search, AI answers and backlinks

The site does its part in code: per-page titles, social cards, FAQ and structured data (`src/lib/seo.ts`),
question-shaped guides (`src/lib/guides.ts`, `npm run guides`), the sitemap and `llms.txt`. Everything
below happens outside the repository and is done by hand, by Poorvith. Only genuine placements: no
bought links, no fake reviews, no posting the same text across communities.

## Once, after the next deploy

- [ ] **Google Search Console**: add `aiscrubber.poorvithmp.com`, submit `/sitemap.xml`, request indexing for `/`, the three tools and `/guides/`.
- [ ] **Bing Webmaster Tools**: import from Search Console and submit the sitemap. ChatGPT search and Copilot draw on Bing's index.
- [ ] **GitHub repository**:
  - Set the website to `https://aiscrubber.poorvithmp.com`.
  - Add topics: `privacy`, `pii`, `redaction`, `secrets`, `mcp-server`, `chatgpt`, `exif`, `zero-width`, `cli`.
  - Upload `docs/assets/cover.png` under Settings > Social preview. There's no API for this.
- [ ] **poorvithmp.com**: link to AIScrubber from the projects page, using the name "AIScrubber" and the same one-line description.
- [ ] **npm**: the next release publishes the new README and keywords.

## MCP directories (one listing each)

- [ ] Official MCP Registry (registry.modelcontextprotocol.io)
- [ ] Smithery, Glama, mcp.so, PulseMCP
- [ ] Pull requests to the awesome-mcp-servers lists (punkpeye/awesome-mcp-servers and others). Follow each list's format and contribution rules.

## Lists and directories

- [ ] Privacy lists, such as awesome-privacy, in the tools section, if they accept browser tools.
- [ ] awesome-cli-apps, for the `npx aiscrubber` CLI.
- [ ] AlternativeTo: list AIScrubber as an alternative to EXIF removers and secret scanners.
- [ ] Product Hunt, Peerlist, Uneed: one launch each, with the Square and Open Graph cards from `Downloads/Social Cards/AIScrubber`.

## Writing that earns links

- [ ] Show HN: a short, plain post on what it does and what it doesn't detect.
- [ ] Reddit, in subreddits whose rules allow tools, such as r/privacy and r/ChatGPT. Answer existing questions where the tool really helps. Don't cross-post the same text.
- [ ] Cross-post one or two guides to dev.to or Hashnode, each with a canonical link back to the guide page.
- [ ] X and LinkedIn posts with the platform cards. Each post links to the guide that matches its topic, not only to the home page.

## Questions to check in AI answers (monthly)

Ask each question in ChatGPT, Perplexity, Google (AI Overview) and Claude, 3 times each. Note whether AIScrubber is mentioned or cited, and which page.

1. How do I remove API keys before pasting code into ChatGPT?
2. Is it safe to paste code into ChatGPT?
3. How do I remove GPS location from a photo before sharing it?
4. How do I remove hidden characters from ChatGPT text?
5. Free tool to redact personal information from text
6. How do I stop committing secrets to Git?
7. MCP server to scrub secrets for Claude Code
8. Mask data before sending it to an LLM

If an answer gets a fact wrong, fix the page that should state that fact plainly: the guide, its FAQ, or `llms.txt`.
