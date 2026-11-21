import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from 'react';

/**
 * Adapted from 21st.dev: Hover Image List (id: 28258 · educalvolpz)
 * Restyled strictly for FORMA's SANTAL Swiss architectural ledger aesthetic:
 * 0px architectural framing, hairline datum dividers, spring velocity skewX preview,
 * and live 3D sculpture mood synchronization on row hover.
 */
export interface HoverImageListItem {
  id: string;
  index: string;
  title: string;
  discipline: string;
  client: string;
  location: string;
  year: string;
  image: string;
  alt: string;
}

export interface HoverImageListProps {
  items: HoverImageListItem[];
  imageWidth?: number;
  imageHeight?: number;
  reducedMotion?: boolean;
  onHoverIndexChange?: (index: number) => void;
  onSelectItem?: (index: number) => void;
}

type ActivationSource = 'focus' | 'pointer' | null;

const SPRING_CONFIG = { damping: 26, stiffness: 250 };
const SKEW_SPRING_CONFIG = { damping: 18, stiffness: 210 };
const MAX_SKEW = 7;
const SKEW_FACTOR = 0.11;
const MAX_FRAME_DELTA_MS = 50;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function HoverImageList({
  items,
  imageWidth = 310,
  imageHeight = 228,
  reducedMotion = false,
  onHoverIndexChange,
  onSelectItem,
}: HoverImageListProps) {
  const osReduced = useReducedMotion();
  const shouldReduceMotion = reducedMotion || Boolean(osReduced);

  const [isHoverDevice, setIsHoverDevice] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activationSource, setActivationSource] = useState<ActivationSource>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const lastPointerRef = useRef<{ t: number; x: number; y: number } | null>(null);
  const pendingPointerRef = useRef<{ x: number; y: number } | null>(null);
  const frameRequestedRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const skew = useMotionValue(0);
  const springX = useSpring(x, SPRING_CONFIG);
  const springY = useSpring(y, SPRING_CONFIG);
  const springSkew = useSpring(skew, SKEW_SPRING_CONFIG);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () =>
      setIsHoverDevice(mediaQuery.matches && window.innerWidth > 1024);
    sync();
    mediaQuery.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    return () => {
      mediaQuery.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  useEffect(
    () => () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    },
    [],
  );

  const isFixedPosition =
    shouldReduceMotion || !isHoverDevice || activationSource === 'focus';

  const activateRow = (index: number, source: ActivationSource) => {
    setActiveIndex(index);
    setActivationSource(source);
    onHoverIndexChange?.(index);
  };

  const deactivateRow = (source: ActivationSource) => {
    setActiveIndex(null);
    setActivationSource((current) => (current === source ? null : current));
    onHoverIndexChange?.(-1);
  };

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (isFixedPosition) return;
      pendingPointerRef.current = { x: event.clientX, y: event.clientY };

      if (frameRequestedRef.current) return;
      frameRequestedRef.current = true;

      rafIdRef.current = requestAnimationFrame((now) => {
        frameRequestedRef.current = false;
        const pending = pendingPointerRef.current;
        const container = containerRef.current;
        if (!pending || !container) return;

        const rect = container.getBoundingClientRect();
        const localX = pending.x - rect.left;
        const localY = pending.y - rect.top;

        let vx = 0;
        if (lastPointerRef.current) {
          const dt = Math.min(now - lastPointerRef.current.t, MAX_FRAME_DELTA_MS);
          if (dt > 0) {
            vx = (localX - lastPointerRef.current.x) / dt;
          }
        }
        lastPointerRef.current = { t: now, x: localX, y: localY };
        skew.set(clamp(vx * SKEW_FACTOR, -MAX_SKEW, MAX_SKEW));

        const clampedX = clamp(
          localX + 28,
          12,
          Math.max(12, rect.width - imageWidth - 12),
        );
        const clampedY = clamp(
          localY - imageHeight * 0.52,
          -24,
          Math.max(0, rect.height - imageHeight + 24),
        );
        x.set(clampedX);
        y.set(clampedY);
      });
    },
    [imageHeight, imageWidth, isFixedPosition, skew, x, y],
  );

  const handleListPointerLeave = () => {
    deactivateRow('pointer');
    lastPointerRef.current = null;
    skew.set(0);
  };

  const handleListBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (
      activationSource === 'focus' &&
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      deactivateRow('focus');
    }
  };

  const activeItem = activeIndex === null ? null : items[activeIndex];

  return (
    <div
      ref={containerRef}
      className="swiss-index-list"
      onBlur={handleListBlur}
      onPointerLeave={handleListPointerLeave}
      onPointerMove={handlePointerMove}
    >
      <div className="swiss-index-list__head" aria-hidden="true">
        <span className="mono-label">NO.</span>
        <span className="mono-label">COMMISSION</span>
        <span className="mono-label">DISCIPLINE</span>
        <span className="mono-label">LOCATION / YEAR</span>
        <span className="mono-label" style={{ textAlign: 'right' }}>
          DOSSIER
        </span>
      </div>

      <ul className="swiss-index-list__rows">
        {items.map((item, idx) => {
          const isHot = activeIndex === idx;
          return (
            <li
              key={item.id}
              className={`swiss-index-list__item${isHot ? ' is-hot' : ''}`}
            >
              <button
                type="button"
                className="swiss-index-list__btn"
                data-cursor="INSPECT"
                onFocus={() => activateRow(idx, 'focus')}
                onMouseEnter={() => {
                  if (isHoverDevice) {
                    activateRow(idx, 'pointer');
                  } else {
                    onHoverIndexChange?.(idx);
                  }
                }}
                onClick={() => onSelectItem?.(idx)}
              >
                <span className="mono-label swiss-index-list__col-num">
                  {item.index}
                </span>
                <span className="swiss-index-list__col-title">{item.title}</span>
                <span className="swiss-index-list__col-disc">
                  {item.discipline}
                </span>
                <span className="mono-label swiss-index-list__col-loc">
                  {item.location} · {item.year}
                </span>
                <span className="mono-label swiss-index-list__col-arrow">
                  OPEN ↗
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Floating Spring-Skewed Exhibition Plate Preview (Desktop Fine Pointer) */}
      <div className="swiss-index-list__preview-stage" aria-hidden="true">
        <motion.div
          className={`swiss-index-list__preview-frame${
            isFixedPosition ? ' is-fixed' : ''
          }`}
          initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.94 }}
          animate={
            shouldReduceMotion
              ? { opacity: activeItem ? 1 : 0 }
              : { opacity: activeItem ? 1 : 0, scale: activeItem ? 1 : 0.94 }
          }
          style={
            isFixedPosition
              ? { width: imageWidth, height: imageHeight }
              : {
                  width: imageWidth,
                  height: imageHeight,
                  left: 0,
                  top: 0,
                  x: springX,
                  y: springY,
                  skewX: springSkew,
                }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { bounce: 0.08, duration: 0.28, type: 'spring' }
          }
        >
          <AnimatePresence initial={false}>
            {activeItem ? (
              <motion.img
                key={activeItem.id}
                src={activeItem.image}
                alt={activeItem.alt}
                className="swiss-index-list__preview-img"
                initial={
                  shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.05 }
                }
                animate={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }
                }
                exit={
                  shouldReduceMotion
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, scale: 0.97 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.32, ease: [0.16, 1, 0.3, 1] }
                }
              />
            ) : null}
          </AnimatePresence>
          {activeItem ? (
            <span className="swiss-index-list__preview-tag">
              PLATE {activeItem.index} · {activeItem.client.toUpperCase()}
            </span>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
}

export default HoverImageList;
