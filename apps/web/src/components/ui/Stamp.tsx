import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

export interface StampProps {
  text: 'Booked' | 'Paid' | 'Posted' | 'Completed' | 'Rated' | string;
  tone?: 'marigold' | 'ink' | 'peacock' | 'completed';
  size?: 'sm' | 'md' | 'lg';
  rotation?: number;
  className?: string;
  animate?: boolean;
}

export const Stamp: React.FC<StampProps> = ({
  text,
  tone = 'marigold',
  size = 'md',
  rotation = 0,
  className = '',
  animate = true,
}) => {
  useEffect(() => {
    if (animate && typeof window !== 'undefined' && 'navigator' in window && navigator.vibrate) {
      try {
        navigator.vibrate(10);
      } catch {
        // Guarded against browser restriction
      }
    }
  }, [animate]);

  const toneConfig = {
    marigold: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    ink: 'bg-slate-900/10 text-slate-900 dark:bg-white/10 dark:text-white border-slate-900/20 dark:border-white/20',
    peacock: 'bg-blue-500/10 text-blue-600 dark:text-cyan-400 border-blue-500/30',
    completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  }[tone] || 'bg-blue-500/10 text-blue-600 border-blue-500/30';

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5 border rounded-full',
    md: 'text-sm px-4 py-1.5 border rounded-full font-bold',
    lg: 'text-base px-5 py-2 border rounded-full font-extrabold tracking-wide',
  }[size];

  return (
    <motion.div
      initial={animate ? { scale: 0.8, opacity: 0 } : false}
      animate={animate ? { scale: 1, opacity: 1 } : false}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      style={{ rotate: `${rotation}deg` }}
      className={`inline-flex items-center gap-1.5 select-none font-display uppercase tracking-wider backdrop-blur-md shadow-sm ${toneConfig} ${sizeClasses} ${className}`}
    >
      <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
      <span>{text}</span>
    </motion.div>
  );
};
