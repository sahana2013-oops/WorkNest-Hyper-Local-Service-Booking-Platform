import React from 'react';

export interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width,
  height,
  rounded = 'rounded-xl',
}) => {
  return (
    <div
      style={{ width, height }}
      className={`animate-pulse bg-forest/10 ${rounded} ${className}`}
    />
  );
};

export const GigCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-[28px] border border-forest/10 p-6 shadow-soft space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="w-24 h-6 rounded-full" />
        <Skeleton className="w-16 h-6 rounded-full" />
      </div>
      <Skeleton className="w-3/4 h-7" />
      <Skeleton className="w-full h-12" />
      <div className="flex items-center justify-between pt-4 border-t border-forest/10">
        <Skeleton className="w-28 h-6" />
        <Skeleton className="w-20 h-9 rounded-xl" />
      </div>
    </div>
  );
};

export default Skeleton;
