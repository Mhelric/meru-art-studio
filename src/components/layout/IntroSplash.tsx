import { motion, useReducedMotion, type Transition } from 'framer-motion';
import { useEffect } from 'react';
import { lockScroll } from '@/lib/smoothScroll';
import { EASE_INK } from '@/lib/motion';

/**
 * Crisp, tactile opening mark played once per session (click anywhere to skip).
 * Uses damped ink-and-paper springs rather than bouncy cartoon overshoot.
 */
const ROSE = '#D9426F';
const MUSTARD = '#F0A62E';
const INK = '#1E1A3A';

const settle: Transition = { type: 'spring', stiffness: 360, damping: 32, mass: 0.8 };
const markSpring: Transition = { type: 'spring', stiffness: 420, damping: 28, mass: 0.7 };

export function IntroSplash({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const t = (s: number) => (reduce ? 0 : s);

  useEffect(() => {
    lockScroll(true);
    const id = window.setTimeout(onDone, reduce ? 400 : 1400);
    return () => {
      window.clearTimeout(id);
      lockScroll(false);
    };
  }, [onDone, reduce]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] grid cursor-pointer place-items-center overflow-hidden bg-canvas"
      onClick={onDone}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 1.03 }}
      transition={{ duration: 0.4, ease: EASE_INK }}
      role="img"
      aria-label="Meru Art — tap to enter"
    >
      <div className="relative flex flex-col items-center">
        <motion.svg
          viewBox="0 0 96 96"
          className="relative size-24 overflow-visible sm:size-28"
          aria-hidden
          initial={{ y: reduce ? 0 : 18, scale: reduce ? 1 : 0.92, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={settle}
        >
          <defs>
            <filter id="brush" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
              <feDisplacementMap in="SourceGraphic" scale="1.4" />
            </filter>
            <clipPath id="tile">
              <rect width="96" height="96" rx="24" />
            </clipPath>
          </defs>

          <rect width="96" height="96" rx="24" fill={INK} />

          <g clipPath="url(#tile)" filter="url(#brush)">
            <motion.path
              d="M15 64.5 Q16 57 24 56.5 L76 53 Q83 52.8 82 60.5 L81 64 Q80 70 73 70.5 L22 73.5 Q14 74 15 64.5Z"
              fill={ROSE}
              style={{ transformOrigin: '15px 64px' }}
              initial={{ scaleX: reduce ? 1 : 0 }}
              animate={{ scaleX: 1 }}
              transition={reduce ? { duration: 0 } : { duration: 0.45, delay: 0.2, ease: EASE_INK }}
            />
          </g>

          <motion.path
            d="M25 67 L30.5 29 L48 55 L65.5 29 L71 67"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="10.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#brush)"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: t(0.55), delay: t(0.35), ease: EASE_INK }}
          />

          <motion.path
            d="M78 13 Q79.6 20.4 87 22 Q79.6 23.6 78 31 Q76.4 23.6 69 22 Q76.4 20.4 78 13Z"
            fill={MUSTARD}
            style={{ transformOrigin: '78px 22px' }}
            initial={{ scale: 0, rotate: reduce ? 0 : -60 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={reduce ? { duration: 0 } : { ...markSpring, delay: 0.72 }}
          />
        </motion.svg>

        <motion.p
          className="mt-5 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl"
          initial={{ opacity: 0, y: reduce ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.42, delay: 0.78, ease: EASE_INK }}
        >
          Meru Art
        </motion.p>
      </div>
    </motion.div>
  );
}
