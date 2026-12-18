import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

export interface WarningItem {
  ruleId?: string;
  message: string;
}

export interface WarningsProps {
  warnings?: WarningItem[];
  className?: string;
}

export const Warnings: React.FC<WarningsProps> = ({ warnings, className = '' }) => {
  if (!warnings || warnings.length === 0) return null;

  return (
    <AnimatePresence>
      <div className={`space-y-2 ${className}`}>
        {warnings.map((w, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3.5 flex items-start gap-3 text-xs lg:text-sm shadow-sm"
          >
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              {w.ruleId && (
                <span className="inline-block mr-2 px-1.5 py-0.2 bg-amber-200 text-amber-800 text-[10px] font-black rounded tracking-wide">
                  {w.ruleId}
                </span>
              )}
              <span className="font-semibold text-amber-900">{w.message}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </AnimatePresence>
  );
};

export default Warnings;
