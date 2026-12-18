import React from 'react';
import { motion } from 'framer-motion';
import { PackageOpen } from 'lucide-react';
import Button from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className={`text-center py-12 px-4 max-w-md mx-auto ${className}`}
    >
      <div className="w-16 h-16 rounded-3xl bg-forest/5 text-forest flex items-center justify-center mx-auto mb-4 shadow-sm border border-forest/10">
        {icon || <PackageOpen className="w-8 h-8 opacity-60" />}
      </div>
      <h3 className="text-xl font-black text-forest mb-2">{title}</h3>
      <p className="text-sm text-forest/70 mb-6 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary" size="md">
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
};

export default EmptyState;
