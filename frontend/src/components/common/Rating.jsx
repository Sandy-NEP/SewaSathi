import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '../../utils/helpers.js';

export const Rating = ({
  value = 0,
  max = 5,
  onChange,
  size = 'md', // sm, md, lg
  showValue = false,
  reviewCount = null,
  interactive = false,
  className,
}) => {
  const sizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-6 h-6',
  };

  const ratingValue = parseFloat(value || 0);

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      <div className="flex items-center">
        {Array.from({ length: max }).map((_, index) => {
          const starValue = index + 1;
          const isFilled = starValue <= Math.round(ratingValue);

          return (
            <button
              key={index}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(starValue)}
              className={cn(
                'focus:outline-none transition-colors p-0.5',
                interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'
              )}
            >
              <Star
                className={cn(
                  sizes[size],
                  isFilled
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-200 fill-slate-100'
                )}
              />
            </button>
          );
        })}
      </div>

      {showValue && (
        <span className="text-xs font-semibold text-slate-700 ml-1">
          {ratingValue.toFixed(1)}
        </span>
      )}

      {reviewCount !== null && (
        <span className="text-xs text-slate-400 ml-0.5">
          ({reviewCount})
        </span>
      )}
    </div>
  );
};
