import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { SPRING_SNAPPY } from '@/lib/motion';

/** Subtle marker-rose reading hairline pinned to the very top of the viewport. */
export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 340,
    damping: 38,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-coral"
      style={{ scaleX }}
    />
  );
}

/** Smoothly rolling value swap for counters, prices, and indices. */
export function RollingNumber({
  value,
  className,
}: {
  value: string | number;
  className?: string;
}) {
  return (
    <span className={`relative inline-grid overflow-hidden align-baseline ${className ?? ''}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={String(value)}
          initial={{ y: '45%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-45%', opacity: 0 }}
          transition={SPRING_SNAPPY}
          className="col-start-1 row-start-1 inline-block tabular-nums"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
