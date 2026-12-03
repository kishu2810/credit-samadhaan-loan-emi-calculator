import { LOAN_LIMITS } from '../utils/validateLoanInputs.js';
import { formatCurrency } from '../utils/formatCurrency.js';

function FormField({ id, label, hint, error, prefix, suffix, children, ...inputProps }) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? `${hintId} ${errorId}` : hintId;

  return (
    <div className={`form-field${error ? ' has-error' : ''}`}>
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="input-wrapper">
        {prefix && <span className="input-affix input-prefix" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          name={id}
          className="form-input"
          type="text"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...inputProps}
        />
        {suffix && <span className="input-affix input-suffix" aria-hidden="true">{suffix}</span>}
      </div>
      {children}
      <p id={hintId} className="form-hint">{hint}</p>
      {error && (
        <p id={errorId} className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function LoanForm({ values, errors, onFieldChange, onTenureUnitChange, onSubmit, onReset }) {
  const handleInputChange = (event) => {
    onFieldChange(event.target.name, event.target.value);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  const isYears = values.tenureUnit === 'years';
  const tenureHint = isYears
    ? `Whole years, ${LOAN_LIMITS.minTenureYears} to ${LOAN_LIMITS.maxTenureYears}.`
    : `Whole months, ${LOAN_LIMITS.minTenureMonths} to ${LOAN_LIMITS.maxTenureMonths}.`;

  return (
    <form className="card loan-form" onSubmit={handleSubmit} noValidate aria-labelledby="loan-form-title">
      <h2 id="loan-form-title" className="card-title">Loan details</h2>

      <FormField
        id="loanAmount"
        label="Loan amount"
        prefix="₹"
        inputMode="decimal"
        placeholder="5,00,000"
        value={values.loanAmount}
        onChange={handleInputChange}
        error={errors.loanAmount}
        hint={`Between ${formatCurrency(LOAN_LIMITS.minAmount, { wholeRupees: true })} and ${formatCurrency(LOAN_LIMITS.maxAmount, { wholeRupees: true })}.`}
      />

      <FormField
        id="interestRate"
        label="Annual interest rate"
        suffix="% p.a."
        inputMode="decimal"
        placeholder="10"
        value={values.interestRate}
        onChange={handleInputChange}
        error={errors.interestRate}
        hint={`${LOAN_LIMITS.minRate}% to ${LOAN_LIMITS.maxRate}%. Decimals allowed, e.g. 8.75.`}
      />

      <FormField
        id="tenure"
        label="Loan tenure"
        suffix={isYears ? 'years' : 'months'}
        inputMode="numeric"
        placeholder={isYears ? '5' : '60'}
        value={values.tenure}
        onChange={handleInputChange}
        error={errors.tenure}
        hint={tenureHint}
      >
        <fieldset className="segmented-control">
          <legend className="visually-hidden">Tenure unit</legend>
          {['years', 'months'].map((unit) => (
            <label key={unit} className={`segment${values.tenureUnit === unit ? ' is-active' : ''}`}>
              <input
                type="radio"
                name="tenureUnit"
                value={unit}
                checked={values.tenureUnit === unit}
                onChange={() => onTenureUnitChange(unit)}
              />
              {unit === 'years' ? 'Years' : 'Months'}
            </label>
          ))}
        </fieldset>
      </FormField>

      <div className="form-actions">
        <button type="submit" className="button button-primary">
          Calculate EMI
        </button>
        <button type="button" className="button button-secondary" onClick={onReset}>
          Reset
        </button>
      </div>
    </form>
  );
}

export default LoanForm;
