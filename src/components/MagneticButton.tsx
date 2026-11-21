import {
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  motion,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from 'motion/react';
import { TextRoll } from './twentyfirst/TextRoll';

/**
 * Upgraded with 21st.dev Magnetic Button (id: 26725 · mohammadshehadeh)
 * spring physics + 21st.dev Text Roll (id: 19782 · cnippet-dev) tactile glyph flip.
 */
const SPRING = { stiffness: 200, damping: 15, mass: 0.1 };

interface MagneticButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  label: string;
  variant?: 'default' | 'accent';
  arrow?: string;
  cursorTag?: string;
  reducedMotion?: boolean;
  strength?: number;
}

export function MagneticButton({
  label,
  variant = 'default',
  arrow = '↗',
  cursorTag = 'SELECT',
  reducedMotion = false,
  strength = 0.28,
  className = '',
  type = 'button',
  ...rest
}: MagneticButtonProps) {
  const osReduced = useReducedMotion();
  const isReduced = reducedMotion || Boolean(osReduced);
  const [hovered, setHovered] = useState(false);

  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  const handleMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (isReduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handleLeave = () => {
    setHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      type={type}
      aria-label={rest['aria-label'] ?? label}
      className={`mag-btn${variant === 'accent' ? ' mag-btn--accent' : ''} ${className}`.trim()}
      style={isReduced ? undefined : { x, y }}
      onPointerMove={handleMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={handleLeave}
      data-cursor={cursorTag}
      {...rest}
    >
      <span className="mag-btn__label">
        <TextRoll
          active={hovered}
          disabled={isReduced}
          duration={0.24}
          stagger={0.012}
        >
          {label}
        </TextRoll>
      </span>
      <span className="mag-btn__arrow" aria-hidden="true">
        {arrow}
      </span>
    </motion.button>
  );
}
