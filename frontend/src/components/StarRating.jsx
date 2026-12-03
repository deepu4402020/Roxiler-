export default function StarRating({ value = 0, onChange, readonly = false }) {
  const rounded = Math.round(Number(value) || 0);

  return (
    <span className="stars" aria-label={`Rating ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          className={`star-btn ${star <= rounded ? 'filled' : ''} ${readonly ? 'readonly' : ''}`}
          onClick={() => !readonly && onChange?.(star)}
          title={readonly ? `${value} / 5` : `Rate ${star} star${star > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}
