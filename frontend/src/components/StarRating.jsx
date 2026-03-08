const StarRating = ({ rating, max = 5, size = 16, interactive = false, onChange }) => {
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  return (
    <span className="star-rating" style={{ fontSize: size }}>
      {stars.map((star) => (
        <span
          key={star}
          className={`star ${star <= Math.round(rating) ? 'filled' : 'empty'}`}
          onClick={interactive && onChange ? () => onChange(star) : undefined}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
        >
          {star <= Math.round(rating) ? '★' : '☆'}
        </span>
      ))}
    </span>
  );
};

export default StarRating;
