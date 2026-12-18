import { Variants, Transition } from 'framer-motion';

// ==========================================
// 6.1 MOTION TOKENS (The Notice Board)
// ==========================================

export const DURATION = {
  instant: 0.12,
  quick: 0.2,
  base: 0.32,
  slow: 0.55,
  scene: 0.9,
} as const;

export const EASING = {
  settle: [0.22, 1, 0.36, 1], // default out
  snap: [0.3, 0, 0, 1],       // rulers, toggles
  standard: [0.22, 1, 0.36, 1],
} as const;

export const SPRING: Record<string, Transition> = {
  paper: { type: 'spring', stiffness: 320, damping: 26, mass: 0.8 },
  weighty: { type: 'spring', stiffness: 180, damping: 22 },
  default: { type: 'spring', stiffness: 320, damping: 26, mass: 0.8 },
  gentle: { type: 'spring', stiffness: 160, damping: 22 },
};

export const STAGGER = {
  lists: 0.045,
  dots: 0.03,
  notices: 0.06,
} as const;

// ==========================================
// 6.2 THE PHYSICAL MOTION VERBS
// ==========================================

/**
 * 1. PIN: Notice drops 24px with slight rotation (-1.5deg to 1deg),
 * overshoots slightly with paper spring, and settles.
 */
export const pinNotice = (rotateDeg = -1): Variants => ({
  initial: { opacity: 0, y: -24, rotate: rotateDeg * 2.5, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    rotate: rotateDeg,
    scale: 1,
    transition: { ...SPRING.paper },
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.96,
    transition: { duration: DURATION.quick, ease: EASING.settle },
  },
});

/**
 * 2. STAMP: Scale 1.6 -> 1 with -4deg rotation, impact squash.
 */
export const stampImpact: Variants = {
  initial: { opacity: 0, scale: 1.6, rotate: -12 },
  animate: {
    opacity: 1,
    scale: 1,
    rotate: -4,
    transition: { ...SPRING.weighty },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: { duration: DURATION.quick },
  },
};

/**
 * 3. SETTLE: Layout reordering with paper spring.
 */
export const settleItem: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { ...SPRING.paper },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: DURATION.instant, ease: EASING.settle },
  },
};

/**
 * 4. PRINT: Receipt line print animation.
 */
export const printLine: Variants = {
  initial: { opacity: 0, x: -10 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: DURATION.quick, ease: EASING.settle },
  },
};

/**
 * 5. INK-FILL: Factor bar segment expansion.
 */
export const inkFill = (targetWidthPercent: number): Variants => ({
  initial: { width: 0, opacity: 0.6 },
  animate: {
    width: `${targetWidthPercent}%`,
    opacity: 1,
    transition: { duration: DURATION.slow, ease: EASING.settle },
  },
});

export const staggerNotices = (staggerDelay = STAGGER.lists): Variants => ({
  initial: {},
  animate: {
    transition: {
      staggerChildren: staggerDelay,
    },
  },
});

// ==========================================
// REUSABLE MOTION UTILITIES FOR UI COMPONENTS
// ==========================================

export const fade: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: DURATION.quick } },
  exit: { opacity: 0, transition: { duration: DURATION.instant } },
};

export const fadeUp: Variants = {
  initial: { opacity: 0, y: 18 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASING.settle },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: DURATION.quick, ease: EASING.settle },
  },
};

export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.94 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { ...SPRING.paper },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: DURATION.quick },
  },
};

export const slideInRight: Variants = {
  initial: { x: '100%', opacity: 0 },
  animate: {
    x: 0,
    opacity: 1,
    transition: { ...SPRING.paper },
  },
  exit: {
    x: '100%',
    opacity: 0,
    transition: { duration: DURATION.quick, ease: EASING.settle },
  },
};

export const shakeError: Variants = {
  initial: { x: 0 },
  shake: {
    x: [-3, 3, -3, 3, 0],
    transition: { duration: 0.3 },
  },
};

export const staggerChildren = (staggerDelay = 0.05): Variants => ({
  initial: {},
  animate: {
    transition: {
      staggerChildren: staggerDelay,
    },
  },
});

export const pressable = {
  whileHover: { y: -1 },
  whileTap: { scale: 0.97 },
};
