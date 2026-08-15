import { useState } from 'react';

/**
 * Interactive 1-5 star control.
 * `readOnly` renders the same stars without any interaction,
 * so the average rating and the user's own rating look consistent.
 */
export default function StarRating({ value = 0, onChange, readOnly = false, size = 20 }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="stars" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          className={`star-btn${star <= shown ? ' filled' : ''}`}
          style={{ fontSize: size }}
          onMouseEnter={() => !readOnly && setHover(star)}
          onClick={() => !readOnly && onChange?.(star)}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

/** Small non-interactive star row used inside dense tables. */
export function StaticStars({ value = 0 }) {
  return (
    <span className="star-static">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= Math.round(value) ? 'on' : ''}>★</span>
      ))}
    </span>
  );
}
