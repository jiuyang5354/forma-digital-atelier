import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * Adapted from 21st.dev: Text Roll (id: 19782 · cnippet-dev)
 * Mechanical per-character 3D perspective roll triggered smoothly on hover
 * while preserving razor-crisp resting typography and full reduced-motion support.
 */
export interface TextRollProps {
  children: string;
  duration?: number;
  stagger?: number;
  className?: string;
  active?: boolean;
  disabled?: boolean;
}

export function TextRoll({
  children,
  duration = 0.28,
  stagger = 0.018,
  className = '',
  active,
  disabled = false,
}: TextRollProps) {
  const osReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  if (disabled || osReduced) {
    return <span className={className}>{children}</span>;
  }

  const isRolled = active !== undefined ? active : hovered;
  const letters = children.split('');

  return (
    <span
      className={`text-roll-root ${className}`.trim()}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {letters.map((letter, i) => {
        const glyph = letter === ' ' ? '\u00A0' : letter;
        return (
          <span
            key={`${i}-${letter}`}
            aria-hidden="true"
            className="text-roll-glyph"
          >
            <motion.span
              className="text-roll-face text-roll-face--front"
              animate={{
                rotateX: isRolled ? 90 : 0,
                opacity: isRolled ? 0 : 1,
              }}
              initial={false}
              transition={{
                duration,
                delay: i * stagger,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {glyph}
            </motion.span>
            <motion.span
              className="text-roll-face text-roll-face--back"
              animate={{
                rotateX: isRolled ? 0 : -90,
                opacity: isRolled ? 1 : 0,
              }}
              initial={false}
              transition={{
                duration,
                delay: i * stagger + 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {glyph}
            </motion.span>
            <span className="text-roll-spacer">{glyph}</span>
          </span>
        );
      })}
      <span className="sr-only">{children}</span>
    </span>
  );
}

export default TextRoll;
