import ResultCard from './ResultCard.jsx';
import LoanBreakdown from './LoanBreakdown.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { MONTHS_PER_YEAR } from '../utils/convertTenure.js';

function formatTenure(tenureMonths) {
  const years = Math.floor(tenureMonths / MONTHS_PER_YEAR);
  const months = tenureMonths % MONTHS_PER_YEAR;
  const parts = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
  return parts.join(' ');
}

function EmiResults({ results, loan, isOutdated }) {
  const hasResults = Boolean(results && loan);

  // One persistent live region, so screen readers announce updated results reliably.
  return (
    <section className="card results" aria-labelledby="results-title" aria-live="polite">
      <h2 id="results-title" className="card-title">Your EMI summary</h2>

      {!hasResults && (
        <p className="empty-state">
          Please correct the highlighted fields and select <strong>Calculate EMI</strong> to see your repayment summary.
        </p>
      )}

      {hasResults && isOutdated && (
        <p className="results-notice">
          You have changed the loan details. Select <strong>Calculate EMI</strong> to update these results.
        </p>
      )}

      {hasResults && (
        <>
          <div className="emi-highlight">
            <span className="emi-highlight-label">Monthly EMI</span>
            <span className="emi-highlight-value">{formatCurrency(results.monthlyEmi)}</span>
            <span className="emi-highlight-meta">
              for {formatTenure(loan.tenureMonths)} ({loan.tenureMonths} {loan.tenureMonths === 1 ? 'payment' : 'payments'}) at{' '}
              {loan.annualInterestRate}% p.a.
            </span>
          </div>

          <div className="result-grid">
            <ResultCard label="Principal amount" value={formatCurrency(results.principal)} />
            <ResultCard label="Total interest" value={formatCurrency(results.totalInterest)} variant="interest" />
            <ResultCard label="Total repayment" value={formatCurrency(results.totalRepayment)} variant="total" />
          </div>

          <LoanBreakdown principal={results.principal} totalInterest={results.totalInterest} />
        </>
      )}
    </section>
  );
}

export default EmiResults;
