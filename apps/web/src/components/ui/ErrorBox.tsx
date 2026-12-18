import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { shakeError } from '../../motion/tokens';

export interface ErrorBoxProps {
  error?: {
    code?: string;
    ruleId?: string | null;
    message?: string;
  } | null | string;
  className?: string;
}

export const ErrorBox: React.FC<ErrorBoxProps> = ({ error, className = '' }) => {
  if (!error) return null;

  const message = typeof error === 'string' ? error : error.message || 'Something went wrong.';
  const ruleId = typeof error === 'object' ? error.ruleId : null;
  const code = typeof error === 'object' ? error.code : null;

  return (
    <AnimatePresence>
      <motion.div
        variants={shakeError}
        animate="shake"
        className={`bg-red-50 border border-red-200 text-red-900 rounded-2xl p-4 flex items-start gap-3 text-sm shadow-sm ${className}`}
      >
        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            {ruleId && (
              <span className="px-2 py-0.5 bg-red-200 text-red-800 text-[10px] font-black rounded-md tracking-wider">
                {ruleId}
              </span>
            )}
            {code && <span className="text-xs font-bold text-red-700">{code}</span>}
          </div>
          <p className="font-semibold text-xs lg:text-sm leading-relaxed">{message}</p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ErrorBox;
