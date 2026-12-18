import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'forest' | 'gold' | 'deep' | 'amber' | 'green' | 'grey' | 'danger';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'forest',
  size = 'md',
  icon,
  className = '',
}) => {
  const sizeClasses = {
    sm: 'px-2.5 py-0.5 text-[11px] font-bold gap-1 squircle-sm',
    md: 'px-3 py-1 text-xs font-bold gap-1.5 rounded-full',
  };

  const variantClasses = {
    forest: 'bg-forest/10 text-forest border border-forest/20',
    gold: 'bg-gold/15 text-[#916016] border border-gold/30',
    deep: 'bg-deep/10 text-deep border border-deep/20',
    amber: 'bg-amber-100 text-amber-800 border border-amber-300',
    green: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
    grey: 'bg-grey/15 text-forest/70 border border-grey/25',
    danger: 'bg-red-100 text-red-800 border border-red-200',
  };

  return (
    <span className={`inline-flex items-center tracking-wide ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
