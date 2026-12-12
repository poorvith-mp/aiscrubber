import { isPlainClick, pathFor, type ToolView } from '../lib/navigation';
import { siteText } from '../lib/siteText';
import { BrandLogo, GithubIcon } from './Brand';
import { PRODUCT_ICONS, TOOLS } from './SiteHeader';

interface SiteFooterProps {
  onNavigate: (view: ToolView) => void;
  onFeedback: () => void;
}

export function SiteFooter({ onNavigate, onFeedback }: SiteFooterProps) {
  const go = (view: ToolView) => (event: React.MouseEvent) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    onNavigate(view);
  };

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-grid">
          <div>
            <h2 className="footer-heading">Products</h2>
            <ul>
              {TOOLS.map((item) => {
                const Icon = PRODUCT_ICONS[item.id];
                return (
                  <li key={item.id}>
                    <a href={pathFor(item.id)} onClick={go(item.id)} className="footer-link inline-flex items-center gap-2.5">
                      <span className="product-tile product-tile-sm"><Icon size={12} /></span>
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <h2 className="footer-heading">Developers</h2>
            <ul>
              <li><a href={pathFor('docs')} onClick={go('docs')} className="footer-link">Documentation</a></li>
              <li><a href={pathFor('docs')} onClick={go('docs')} className="footer-link">CLI and MCP</a></li>
              <li><a href="https://www.npmjs.com/package/aiscrubber" target="_blank" rel="noreferrer" className="footer-link">npm package</a></li>
              <li><a href="https://github.com/poorvith-mp/aiscrubber" target="_blank" rel="noreferrer" className="footer-link">Source code</a></li>
            </ul>
          </div>
          <div>
            <h2 className="footer-heading">Support</h2>
            <ul>
              <li><button type="button" onClick={onFeedback} className="footer-link">Send feedback</button></li>
              <li><a href="https://github.com/poorvith-mp/aiscrubber/issues" target="_blank" rel="noreferrer" className="footer-link">Report a bug</a></li>
              <li><a href="https://razorpay.me/@poorvithmp" target="_blank" rel="noopener noreferrer" className="footer-link">Sponsor</a></li>
            </ul>
          </div>
          <div>
            <h2 className="footer-heading">About</h2>
            <ul>
              <li><a href={pathFor('about')} onClick={go('about')} className="footer-link">About the project</a></li>
              <li><a href={pathFor('legal')} onClick={go('legal')} className="footer-link">Privacy and terms</a></li>
              <li><a href="https://poorvithmp.com" target="_blank" rel="noreferrer" className="footer-link">Poorvith M P</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <a href={pathFor('home')} onClick={go('home')} className="brand-link brand-link-lg" aria-label="AIScrubber home">
            <BrandLogo className="w-8 h-8" />
            <span>AIScrubber</span>
          </a>
          <div className="flex items-center gap-4 text-[var(--muted)]">
            <a href="https://github.com/poorvith-mp/aiscrubber" target="_blank" rel="noreferrer" aria-label="GitHub" className="footer-icon"><GithubIcon className="w-5 h-5" /></a>
            <a href="https://x.com/poorvith_mp" target="_blank" rel="noreferrer" aria-label="X" className="footer-icon">
              <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </a>
          </div>
        </div>

        <p className="footer-fine">
          {siteText('footer.credit', 'Designed & Built by')} Poorvith M P. MIT licensed. AIScrubber finds common patterns of private data; automatic detection cannot find every secret, so review the output before you share it.
        </p>
      </div>
    </footer>
  );
}
