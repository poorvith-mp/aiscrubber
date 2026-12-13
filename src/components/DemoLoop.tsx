import { useEffect, useState, useSyncExternalStore } from 'react';
import { Pause, Play } from 'lucide-react';
import { checkPageSpeed, fallBackToStill, getDemoTier, subscribeDemoTier } from '../lib/demoMedia';

const PHONE = '(max-width: 767px)';
const STALL_MS = 30000;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

interface DemoLoopProps {
  demo: string;
  alt: string;
  theme: 'light' | 'dark' | 'black';
  /** `desktop` keeps the 16:9 cut on every screen (the hero laptop); `responsive` switches to the mobile cut at 767px. */
  layout?: 'responsive' | 'desktop';
  eager?: boolean;
  className?: string;
}

// A product demo: the still (public/media) shows at once; the 60 fps loop (also public/media)
// fades in over it once the still has loaded. Slow connections, reduced motion and the pause button keep the still.
export function DemoLoop({ demo, alt, theme, layout = 'responsive', eager = false, className = '' }: DemoLoopProps) {
  const tier = useSyncExternalStore(subscribeDemoTier, getDemoTier, getDemoTier);
  const [paused, setPaused] = useState(reducedMotion);
  const [stillDone, setStillDone] = useState(false);
  const [ready, setReady] = useState(false);
  const file = (cut: string, kind: string) => `/media/${demo}/${cut}/${theme}-${kind}.webp`;
  const responsive = layout === 'responsive';
  const canLoop = tier === 'loop';
  const playing = canLoop && !paused && stillDone;

  useEffect(() => { setReady(false); }, [theme]);
  useEffect(() => {
    if (!playing || ready) return undefined;
    const timer = setTimeout(fallBackToStill, STALL_MS);
    return () => clearTimeout(timer);
  }, [playing, ready]);

  return (
    <figure className={`demo-loop ${className}`} data-ready={(playing && ready) || undefined}>
      <picture>
        {responsive && <source media={PHONE} srcSet={file('mobile', 'static')} width={780} height={1040} />}
        <img src={file('desktop', 'static')} alt={alt} width={1440} height={810} decoding="async"
          loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'}
          onLoad={() => { checkPageSpeed(); setStillDone(true); }} />
      </picture>
      {playing && (
        <picture key={theme}>
          {responsive && <source media={PHONE} srcSet={file('mobile', '60fps')} width={780} height={1040} />}
          <img className="demo-loop-motion" src={file('desktop', '60fps')} alt="" width={1440} height={810} decoding="async"
            onLoad={() => setReady(true)} onError={fallBackToStill} />
        </picture>
      )}
      {canLoop && (
        <button type="button" className="demo-loop-toggle" aria-label={paused ? 'Play demo' : 'Pause demo'} title={paused ? 'Play demo' : 'Pause demo'} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>
      )}
    </figure>
  );
}
