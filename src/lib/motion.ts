import type { Transition } from 'framer-motion';

/**
 * Centralized physical motion system for Meru Art Studio.
 * Tuned for crisp, tactile paper-and-ink feel — never rubbery or bouncy slop.
 */

/** Primary expo-out curve for calm editorial entrances and exits. */
export const EASE_INK = [0.22, 1, 0.36, 1] as const;

/** Snappy shared-element spring (nav pills, filter tabs, segmented controls). */
export const SPRING_INDICATOR: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 36,
  mass: 0.85,
};

/** Tactile button/chip detent spring (press & release feedback). */
export const SPRING_TACTILE: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 30,
  mass: 0.65,
};

/** Calm surface spring for drawers, modals, and popovers. */
export const SPRING_SHEET: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 34,
  mass: 0.9,
};

/** Gentle layout reflow spring for gallery masonry & expanding sections. */
export const SPRING_LAYOUT: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 32,
  mass: 0.9,
};

/** Snappy micro-interaction spring for icons, toggles, and tooltips. */
export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 500,
  damping: 34,
  mass: 0.7,
};

/** Default tap & hover feedback presets. */
export const TAP_DETENT = { scale: 0.975, y: 1 } as const;
export const TAP_ICON = { scale: 0.9 } as const;
export const HOVER_LIFT = { y: -2 } as const;
