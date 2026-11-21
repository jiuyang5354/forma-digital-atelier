import { useEffect, useState } from 'react';

interface PreloaderProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

export function Preloader({ reducedMotion, onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(reducedMotion ? 100 : 0);
  const [exiting, setExiting] = useState(false);
  const [mounted, setMounted] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setMounted(false);
      onComplete();
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 920;

    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      // Fast start, deliberate architectural deceleration into 100
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        window.setTimeout(() => {
          setMounted(false);
          onComplete();
        }, 880);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, onComplete]);

  if (!mounted) return null;

  return (
    <div
      className={`preloader${exiting ? ' is-exiting' : ''}`}
      role="status"
      aria-label="Loading FORMA Digital Atelier"
    >
      <div className="preloader__top">
        <span className="mono-label">FORMA — DIGITAL ATELIER</span>
        <span className="mono-label">ZURICH / TOKYO · 47.3769° N</span>
      </div>

      <div>
        <div className="preloader__center">
          <span className="preloader__wordmark">FORMA</span>
          <span className="preloader__counter">
            {String(progress).padStart(3, '0')}
          </span>
        </div>
        <div className="preloader__bar-track">
          <div
            className="preloader__bar-fill"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>

      <div className="preloader__bottom">
        <span className="mono-label">INITIALIZING PROCEDURAL MANIFOLD</span>
        <span className="mono-label">EDITION 2026</span>
      </div>
    </div>
  );
}
