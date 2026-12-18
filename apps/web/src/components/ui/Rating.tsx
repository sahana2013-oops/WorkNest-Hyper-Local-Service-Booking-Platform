import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

export interface RatingProps {
  value: number;
  onChange?: (val: number) => void;
  readOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  maxStars?: number;
}

export const Rating: React.FC<RatingProps> = ({
  value,
  onChange,
  readOnly = false,
  size = 'md',
  maxStars = 5,
}) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const starSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
  };

  const activeValue = hoverValue !== null ? hoverValue : value;

  return (
    <div className="inline-flex items-center gap-1 select-none">
      {Array.from({ length: maxStars }).map((_, i) => {
        const starNumber = i + 1;
        const isFilled = starNumber <= activeValue;

        return (
          <motion.button
            key={i}
            type="button"
            disabled={readOnly}
            onClick={() => !readOnly && onChange?.(starNumber)}
            onMouseEnter={() => !readOnly && setHoverValue(starNumber)}
            onMouseLeave={() => !readOnly && setHoverValue(null)}
            whileHover={!readOnly ? { scale: 1.25 } : undefined}
            whileTap={!readOnly ? { scale: 0.9 } : undefined}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className={`p-0.5 rounded focus:outline-none ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
            aria-label={`${starNumber} stars`}
          >
            <Star
              className={`${starSizes[size]} transition-colors ${
                isFilled ? 'fill-gold text-gold' : 'text-forest/20 fill-transparent'
              }`}
            />
          </motion.button>
        );
      })}
    </div>
  );
};

export default Rating;
