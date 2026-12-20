import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { EASE_INK } from '@/lib/motion';

/** Shared easing — calm, confident "expo out" used across the site. */
export const EASE = EASE_INK;

interface RevealProps extends HTMLMotionProps<'div'> {
  delay?: number;
  y?: number;
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean;
}

/** Crisp fade + rise + subtle scale settle. No heavy blur stalls. */
export function Reveal({ delay = 0, y = 18, immediate = false, children, ...rest }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div {...(rest as any)}>{children}</div>;
  }

  const target = { opacity: 1, y: 0, scale: 1 };
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.99 }}
      {...(immediate
        ? { animate: target }
        : { whileInView: target, viewport: { once: true, margin: '-60px' } })}
      transition={{ duration: 0.65, delay, ease: EASE_INK }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Splits a string into words that rise in one after another, respecting reduced motion. */
export function WordReveal({
  text,
  className,
  delay = 0,
  stagger = 0.045,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.1em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.65, delay: delay + i * stagger, ease: EASE_INK }}
          >
            {word}
            {'\u00A0'}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
