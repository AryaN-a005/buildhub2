import React, { useState } from 'react';

interface RatingProps {
  initialRating?: number;
  totalRatings?: number;
  onRate?: (rating: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showCount?: boolean;
}

const StarIcon = ({ className, filled }: { className?: string, filled: boolean }) => (
  <svg 
    viewBox="0 0 24 24" 
    className={className}
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="2"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
  </svg>
);

export const Rating: React.FC<RatingProps> = ({
  initialRating = 0,
  totalRatings = 0,
  onRate,
  readonly = false,
  size = 'md',
  showCount = true
}) => {
  const [hoverRating, setHoverRating] = useState(0);
  
  const sizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-6 h-6'
  };

  const handleClick = (rating: number) => {
    if (!readonly && onRate) {
      onRate(rating);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={readonly}
            className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform active:scale-90`}
            onMouseEnter={() => !readonly && setHoverRating(star)}
            onMouseLeave={() => !readonly && setHoverRating(0)}
            onClick={() => handleClick(star)}
          >
            <StarIcon
              filled={(hoverRating || initialRating) >= star}
              className={`${sizes[size]} ${
                (hoverRating || initialRating) >= star
                  ? 'text-yellow-400'
                  : 'text-gh'
              } transition-colors`}
            />
          </button>
        ))}
      </div>
      {showCount && (
        <span className="text-xs text-muted-text font-medium">
          {initialRating > 0 ? initialRating.toFixed(1) : 'No ratings'} 
          {totalRatings > 0 && ` (${totalRatings})`}
        </span>
      )}
    </div>
  );
};
