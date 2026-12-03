import { formatCurrency } from '../utils/formatCurrency.js';

function LoanBreakdown({ principal, totalInterest }) {
  const total = principal + totalInterest;
  const principalShare = total > 0 ? (principal / total) * 100 : 0;
  const interestShare = total > 0 ? 100 - principalShare : 0;

  const formatShare = (share) => `${share.toFixed(1)}%`;

  return (
    <section className="breakdown" aria-labelledby="breakdown-title">
      <h3 id="breakdown-title" className="breakdown-title">Principal vs interest</h3>

      <div
        className="breakdown-bar"
        role="img"
        aria-label={`Principal ${formatShare(principalShare)}, interest ${formatShare(interestShare)} of total repayment`}
      >
        <div className="breakdown-bar-segment breakdown-bar-principal" style={{ width: `${principalShare}%` }} />
        <div className="breakdown-bar-segment breakdown-bar-interest" style={{ width: `${interestShare}%` }} />
      </div>

      <ul className="breakdown-legend">
        <li>
          <span className="legend-swatch legend-swatch-principal" aria-hidden="true" />
          <span className="legend-label">Principal</span>
          <span className="legend-value">
            {formatCurrency(principal)} <span className="legend-share">({formatShare(principalShare)})</span>
          </span>
        </li>
        <li>
          <span className="legend-swatch legend-swatch-interest" aria-hidden="true" />
          <span className="legend-label">Interest</span>
          <span className="legend-value">
            {formatCurrency(totalInterest)} <span className="legend-share">({formatShare(interestShare)})</span>
          </span>
        </li>
      </ul>
    </section>
  );
}

export default LoanBreakdown;
