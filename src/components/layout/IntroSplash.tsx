import { motion, useReducedMotion, type Transition } from 'framer-motion';
import { useEffect } from 'react';
import { lockScroll } from '@/lib/smoothScroll';

/**
 * Opening animation built from the site icon (public/favicon.svg), played on every load.
 * Paint-studio beats, all spring-driven so it feels bouncy rather than mechanical:
 *  1. ink tile drops in and squashes/settles
 *  2. rose marker swipe is brushed across, leaving a couple of drips
 *  3. the "M" is painted as one brush stroke
 *  4. paint splatters fly out of the tile and the mustard sparkle springs in
 *  5. the wordmark bounces up, then the whole splash melts away
 */

const ROSE = '#D9426F';
const MUSTARD = '#F0A62E';
const VIOLET = '#7A5AD8';
const TEAL = '#0D8A82';
const INK = '#1E1A3A';

// Paint splatters thrown out of the tile (angle in deg, distance in px, size, colour, delay)
const SPLATTERS: { a: number; dist: number; r: number; c: string; dl: number }[] = [
  { a: -150, dist: 120, r: 9, c: ROSE, dl: 0 },
  { a: -115, dist: 150, r: 5, c: MUSTARD, dl: 0.04 },
  { a: -60, dist: 135, r: 7, c: VIOLET, dl: 0.02 },
  { a: -20, dist: 160, r: 4, c: ROSE, dl: 0.07 },
  { a: 15, dist: 125, r: 8, c: TEAL, dl: 0.03 },
  { a: 55, dist: 150, r: 5, c: MUSTARD, dl: 0.06 },
  { a: 120, dist: 130, r: 7, c: ROSE, dl: 0.01 },
  { a: 160, dist: 150, r: 4, c: VIOLET, dl: 0.05 },
  { a: 195, dist: 115, r: 6, c: TEAL, dl: 0.08 },
];

const bouncy: Transition = { type: 'spring', stiffness: 260, damping: 13, mass: 0.9 };
const springy: Transition = { type: 'spring', stiffness: 420, damping: 16 };

export function IntroSplash({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const t = (s: number) => (reduce ? 0 : s);

  useEffect(() => {
    lockScroll(true);
    const id = window.setTimeout(onDone, reduce ? 600 : 2300);
    return () => {
      window.clearTimeout(id);
      lockScroll(false);
    };
  }, [onDone, reduce]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-canvas"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 1.06, filter: reduce ? 'none' : 'blur(6px)' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      role="img"
      aria-label="Meru Art"
    >
      {/* Soft paint bloom behind the logo */}
      {!reduce && (
        <motion.div
          aria-hidden
          className="absolute size-[340px] rounded-full sm:size-[460px]"
          style={{ background: `radial-gradient(circle, ${ROSE}1f 0%, ${VIOLET}14 45%, transparent 70%)` }}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      )}

      <div className="relative flex flex-col items-center">
        <div className="relative">
          {/* Paint splatters */}
          {!reduce &&
            SPLATTERS.map((s, i) => {
              const rad = (s.a * Math.PI) / 180;
              const x = Math.cos(rad) * s.dist;
              const y = Math.sin(rad) * s.dist;
              return (
                <motion.span
                  key={i}
                  aria-hidden
                  className="absolute top-1/2 left-1/2 rounded-full"
                  style={{ width: s.r * 2, height: s.r * 2, marginLeft: -s.r, marginTop: -s.r, background: s.c }}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                  animate={{
                    x: [0, x * 1.08, x],
                    y: [0, y * 1.08, y + 10],
                    scale: [0, 1.3, 0.9],
                    opacity: [0, 1, 0],
                  }}
                  transition={{ duration: 1.05, delay: 1.15 + s.dl, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] }}
                />
              );
            })}

          <motion.svg
            viewBox="0 0 96 96"
            className="relative size-28 overflow-visible sm:size-36"
            aria-hidden
            initial={{ y: reduce ? 0 : -70, scaleX: 1, scaleY: 1, opacity: 0 }}
            animate={
              reduce
                ? { opacity: 1 }
                : { y: [-70, 0, 0, 0], scaleX: [0.9, 1.14, 0.95, 1], scaleY: [1.1, 0.84, 1.05, 1], opacity: [0, 1, 1, 1] }
            }
            transition={{ duration: t(0.75), times: [0, 0.45, 0.72, 1], ease: 'easeOut' }}
            style={{ transformOrigin: '50% 100%' }}
          >
            <defs>
              {/* Slight bristle roughness on the painted strokes */}
              <filter id="brush" x="-10%" y="-10%" width="120%" height="120%">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
                <feDisplacementMap in="SourceGraphic" scale="1.6" />
              </filter>
              <clipPath id="tile">
                <rect width="96" height="96" rx="24" />
              </clipPath>
            </defs>

            <rect width="96" height="96" rx="24" fill={INK} />

            <g clipPath="url(#tile)" filter="url(#brush)">
              {/* Rose swipe brushed in left → right */}
              <motion.path
                d="M15 64.5 Q16 57 24 56.5 L76 53 Q83 52.8 82 60.5 L81 64 Q80 70 73 70.5 L22 73.5 Q14 74 15 64.5Z"
                fill={ROSE}
                style={{ transformOrigin: '15px 64px' }}
                initial={{ scaleX: reduce ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 15, delay: 0.55 }}
              />
              {/* Paint drips running down from the swipe */}
              {!reduce &&
                [
                  { x: 31, h: 11, w: 3.2, dl: 0.95 },
                  { x: 58, h: 15, w: 3.8, dl: 1.05 },
                  { x: 71, h: 8, w: 2.8, dl: 1.15 },
                ].map((dr) => (
                  <motion.rect
                    key={dr.x}
                    x={dr.x - dr.w / 2}
                    y={68}
                    width={dr.w}
                    rx={dr.w / 2}
                    fill={ROSE}
                    initial={{ height: 0 }}
                    animate={{ height: dr.h }}
                    transition={{ duration: 0.7, delay: dr.dl, ease: [0.45, 0, 0.2, 1] }}
                  />
                ))}
            </g>

            {/* The M — painted as a single continuous stroke */}
            <motion.path
              d="M25 67 L30.5 29 L48 55 L65.5 29 L71 67"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="10.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#brush)"
              initial={{ pathLength: reduce ? 1 : 0, opacity: reduce ? 0 : 1 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: t(0.7), delay: t(0.75), ease: [0.6, 0, 0.25, 1] }}
            />

            {/* Mustard sparkle springs in with a spin */}
            <motion.path
              d="M78 13 Q79.6 20.4 87 22 Q79.6 23.6 78 31 Q76.4 23.6 69 22 Q76.4 20.4 78 13Z"
              fill={MUSTARD}
              style={{ transformOrigin: '78px 22px' }}
              initial={{ scale: 0, rotate: reduce ? 0 : -140 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={reduce ? { duration: 0 } : { ...springy, delay: 1.3 }}
            />
          </motion.svg>
        </div>

        <motion.p
          className="mt-6 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          initial={{ opacity: 0, y: reduce ? 0 : 18, scale: reduce ? 1 : 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={reduce ? { duration: 0 } : { ...bouncy, delay: 1.45 }}
        >
          Meru Art
        </motion.p>
      </div>
    </motion.div>
  );
}
