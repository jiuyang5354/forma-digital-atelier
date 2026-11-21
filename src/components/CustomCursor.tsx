import { useEffect, useRef, useState } from 'react';
import { studioRuntime } from '../state/studioStore';

interface CustomCursorProps {
  reducedMotion: boolean;
}

export function CustomCursor({ reducedMotion }: CustomCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let currX = -100;
    let currY = -100;

    const handleMove = (e: PointerEvent) => {
      if (window.innerWidth <= 1024) {
        setVisible(false);
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      // Update normalized pointer for 3D camera parallax
      studioRuntime.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      studioRuntime.pointerY = (e.clientY / window.innerHeight) * 2 - 1;

      const el = e.target as HTMLElement | null;
      const tagged = el?.closest<HTMLElement>('[data-cursor]');
      setLabel(tagged?.dataset.cursor ?? '');
    };

    const handleLeave = () => {
      setVisible(false);
      studioRuntime.pointerX = 0;
      studioRuntime.pointerY = 0;
    };

    const tick = () => {
      currX += (targetX - currX) * 0.22;
      currY += (targetY - currY) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currX}px, ${currY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      ref={cursorRef}
      className={`arch-cursor${visible ? ' is-visible' : ''}${label ? ' is-active' : ''}`}
      aria-hidden="true"
    >
      <span className="arch-cursor__reticle" />
      {label ? <span className="arch-cursor__label">{label}</span> : null}
    </div>
  );
}
