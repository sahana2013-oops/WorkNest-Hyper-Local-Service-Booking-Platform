import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, hint, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full text-left relative pt-1">
        {/* Form slip style border label */}
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-slate-800 dark:text-slate-100 mb-1"
          >
            {label} {props.required && <span className="text-rose-500">*</span>}
          </label>
        )}

        <motion.div
          animate={error ? { x: [-3, 3, -3, 3, 0] } : false}
          transition={{ duration: 0.28 }}
          className={`relative flex items-center bg-white dark:bg-[#07130D] rounded-control border transition-all ${
            error
              ? 'border-rose-500 ring-1 ring-rose-500/40'
              : 'border-slate-300 dark:border-emerald-800/80 hover:border-slate-400 dark:hover:border-emerald-600 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/30'
          }`}
        >
          {icon && (
            <div className="pl-3.5 pr-1 text-slate-500 dark:text-slate-300 flex items-center pointer-events-none">
              {icon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none rounded-control ${
              icon ? 'pl-2' : ''
            } ${className}`}
            {...props}
          />
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -4, height: 0 }}
              className="flex items-center gap-1.5 text-xs text-rose-500 font-semibold mt-1"
            >
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{error}</span>
            </motion.p>
          )}
        </AnimatePresence>

        {!error && hint && <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
