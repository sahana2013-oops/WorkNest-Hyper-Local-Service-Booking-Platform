import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';

/**
 * Linear / Vercel style cursor-following radial spotlight card.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(16, 185, 129, 0.16)',
  amberAccent = 'rgba(245, 158, 11, 0.12)',
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  amberAccent?: string;
}) {
  const mouseX = useMotionValue(-999);
  const mouseY = useMotionValue(-999);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const bgGradient = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, ${amberAccent} 40%, transparent 78%)`;
  const borderGlow = useMotionTemplate`radial-gradient(240px circle at ${mouseX}px ${mouseY}px, rgba(245, 158, 11, 0.35), rgba(16, 185, 129, 0.25) 45%, transparent 75%)`;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden group ${className}`}
    >
      {/* Dynamic cursor border sheen */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute -inset-px rounded-[inherit] z-0"
        style={{ background: borderGlow }}
      />
      {/* Dynamic cursor surface spotlight */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.28 }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-10 mix-blend-screen dark:mix-blend-lighten"
        style={{ background: bgGradient }}
      />
      <div className="relative z-20 h-full">{children}</div>
    </div>
  );
}

/**
 * Apple / Raycast style magnetic cursor pull wrapper with crisp spring snap-back.
 */
export function MagneticWrap({
  children,
  strength = 0.28,
  className = '',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 240, damping: 16, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 240, damping: 16, mass: 0.45 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x, y }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Keynote-style masked split-word typography reveal.
 */
export function SplitTextReveal({
  text,
  className = '',
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(' ');
  return (
    <span className={`inline-flex flex-wrap justify-center gap-x-[0.28em] ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom pb-[0.06em]">
          <motion.span
            className="inline-block"
            initial={{ y: '108%', opacity: 0.2, rotate: 1.5 }}
            animate={{ y: '0%', opacity: 1, rotate: 0 }}
            transition={{
              duration: 0.55,
              delay: delay + idx * 0.045,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Infinite dual-track velocity marquee for live trade dispatch items.
 */
export function KineticMarquee({
  items,
  reverse = false,
  durationSec = 34,
}: {
  items: { city: string; trade: string; metric: string }[];
  reverse?: boolean;
  durationSec?: number;
}) {
  const loopItems = [...items, ...items];
  return (
    <div
      className="relative w-full overflow-hidden py-1.5 select-none"
      style={{
        maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)',
      }}
    >
      <motion.div
        className="flex w-max gap-3 will-change-transform"
        animate={{ x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{
          repeat: Infinity,
          ease: 'linear',
          duration: durationSec,
        }}
      >
        {loopItems.map((item, i) => (
          <div
            key={`${item.city}-${i}`}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-[14px] bg-white/85 dark:bg-[#0B1B13]/85 backdrop-blur-md border border-slate-200/80 dark:border-emerald-900/70 shadow-2xs text-xs whitespace-nowrap tabular-nums"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="font-bold text-slate-900 dark:text-white">{item.city}</span>
            <span className="text-slate-600 dark:text-slate-300">{item.trade}</span>
            <span className="font-semibold text-amber-600 dark:text-amber-400">{item.metric}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
