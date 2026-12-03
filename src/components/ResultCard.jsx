function ResultCard({ label, value, variant = 'default' }) {
  return (
    <div className={`result-card result-card--${variant}`}>
      <span className="result-card-label">{label}</span>
      <span className="result-card-value">{value}</span>
    </div>
  );
}

export default ResultCard;
