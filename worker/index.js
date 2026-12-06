// AI Scrubber Worker: the shared site kit in front of the static assets.
// `site-kit.js` is a verbatim copy of the admin repo's `site-kit/site-kit.js`. Never edit it here.
//
// CSP: the app only talks to these origins, and none of them ever receives user content.
//   fonts.googleapis.com  Google Fonts stylesheet (index.html)
//   fonts.gstatic.com     Google Fonts files
//   api.github.com        public star count (App.tsx)
// Everything else (the text worker, canvas, blob downloads) is 'self', data: or blob:,
// which the kit already allows. No eval, no wasm, no inline scripts.
import { createSiteKit } from './site-kit.js';

const kit = createSiteKit({
  siteId: 'aiscrubber',
  siteName: 'AI Scrubber',
  csp: {
    style: ['https://fonts.googleapis.com'],
    font: ['https://fonts.gstatic.com'],
    connect: ['https://api.github.com'],
  },
});

export default {
  fetch: (req, env, ctx) => kit.handle(req, env, ctx, () => env.ASSETS.fetch(req)),
};
