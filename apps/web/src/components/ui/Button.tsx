import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2, Check } from 'lucide-react';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'marigold';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  success?: boolean;
  icon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      success = false,
      icon,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    // 3.3 Radii hierarchy: controls 10px (rounded-[10px])
    const baseClasses =
      'inline-flex items-center justify-center font-display font-bold squircle-md select-none transition-colors focus:outline-none focus:ring-2 focus:ring-marigold focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';

    const sizeClasses = {
      sm: 'px-3 py-1.5 text-xs gap-1.5',
      md: 'px-5 py-2.5 text-sm gap-2',
      lg: 'px-7 py-3.5 text-base gap-2.5',
    };

    // High-contrast accessible palette in both Light and Dark modes
    const variantClasses = {
      primary: 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:bg-amber-600 shadow-control',
      marigold: 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:bg-amber-600 shadow-control',
      secondary: 'bg-white text-slate-900 dark:bg-[#12271D] dark:text-white border border-slate-300 dark:border-emerald-700/70 hover:bg-slate-50 dark:hover:bg-emerald-900/60 shadow-xs',
      ghost: 'bg-transparent text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-emerald-950/60',
      danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-xs',
    };

    return (
      <motion.button
        ref={ref}
        whileHover={disabled || loading ? {} : { y: -1 }}
        whileTap={disabled || loading ? {} : { scale: 0.97 }}
        disabled={disabled || loading}
        className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
        {...props}
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Working...</span>
          </span>
        ) : success ? (
          <span className="inline-flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            <span>Confirmed</span>
          </span>
        ) : (
          <>
            {icon && <span className="flex-shrink-0">{icon}</span>}
            {children}
          </>
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
