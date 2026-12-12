import { ChevronRight, MapPinOff } from 'lucide-react';
import { HOME_TASKS } from '../lib/landing';
import { isPlainClick, NAV_ITEMS, pathFor, type ToolView } from '../lib/navigation';
import { PRODUCT_ICONS } from './SiteHeader';

// Any address that isn't a page. The server sends it with a 404 status (worker/index.js).
export function NotFoundPage({ onNavigate }: { onNavigate: (view: ToolView) => void }) {
  const go = (view: ToolView) => (event: React.MouseEvent) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    onNavigate(view);
  };
  const label = (view: ToolView) => NAV_ITEMS.find((item) => item.id === view)?.label ?? view;

  return (
    <div className="not-found">
      <div className="hero-copy">
        <span className="tool-tile is-xl"><MapPinOff size={46} strokeWidth={1.75} /></span>
        <h1 className="display-2">Page not found</h1>
        <p className="lede">
          Nothing lives at <code>{window.location.pathname}</code>. The link may be old or mistyped. These are the three tools:
        </p>
      </div>
      <div className="picker">
        {HOME_TASKS.map((task) => {
          const Icon = PRODUCT_ICONS[task.view];
          return (
            <a key={task.view} href={pathFor(task.view)} onClick={go(task.view)} className="picker-row">
              <span className="tool-tile is-md"><Icon size={28} /></span>
              <span className="picker-text">
                <span className="picker-have">{task.have}</span>
                <span className="picker-does">{task.does}</span>
              </span>
              <span className="picker-open">{label(task.view)} <ChevronRight size={16} /></span>
            </a>
          );
        })}
      </div>
      <a href="/" onClick={go('home')} className="pill pill-dark pill-lg not-found-home">Back to the home page</a>
    </div>
  );
}
