import { useMemo, useState } from 'react';
import LoanForm from './components/LoanForm.jsx';
import EmiResults from './components/EmiResults.jsx';
import { calculateEMI } from './utils/calculateEMI.js';
import { validateLoanInputs } from './utils/validateLoanInputs.js';
import { convertTenure } from './utils/convertTenure.js';

const DEFAULT_FORM_VALUES = {
  loanAmount: '500000',
  interestRate: '10',
  tenure: '5',
  tenureUnit: 'years',
};

const FIELD_ORDER = ['loanAmount', 'interestRate', 'tenure'];

const DEFAULT_LOAN = validateLoanInputs(DEFAULT_FORM_VALUES).loan;

function isSameLoan(first, second) {
  return (
    Boolean(first && second) &&
    first.principal === second.principal &&
    first.annualInterestRate === second.annualInterestRate &&
    first.tenureMonths === second.tenureMonths
  );
}

function App() {
  const [formValues, setFormValues] = useState(DEFAULT_FORM_VALUES);
  const [errors, setErrors] = useState({});
  const [calculatedLoan, setCalculatedLoan] = useState(DEFAULT_LOAN);

  const results = useMemo(() => (calculatedLoan ? calculateEMI(calculatedLoan) : null), [calculatedLoan]);

  // Results are outdated when the form no longer describes the loan they were calculated for.
  const isOutdated = Boolean(results) && !isSameLoan(validateLoanInputs(formValues).loan, calculatedLoan);

  const handleFieldChange = (field, value) => {
    setFormValues((current) => ({ ...current, [field]: value }));
    // Clear the field's error as soon as the user starts correcting it.
    setErrors((current) => {
      if (!current[field]) return current;
      const { [field]: _removed, ...remaining } = current;
      return remaining;
    });
  };

  const handleTenureUnitChange = (nextUnit) => {
    if (nextUnit === formValues.tenureUnit) return;
    setFormValues((current) => ({
      ...current,
      tenureUnit: nextUnit,
      tenure: convertTenure(current.tenure, nextUnit),
    }));
    setErrors(({ tenure: _removed, ...remaining }) => remaining);
  };

  const handleCalculate = () => {
    const { errors: validationErrors, loan } = validateLoanInputs(formValues);
    setErrors(validationErrors);
    setCalculatedLoan(loan);

    if (!loan) {
      const firstInvalidField = FIELD_ORDER.find((field) => validationErrors[field]);
      document.getElementById(firstInvalidField)?.focus();
    }
  };

  const handleReset = () => {
    setFormValues(DEFAULT_FORM_VALUES);
    setErrors({});
    setCalculatedLoan(DEFAULT_LOAN);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">₹</span>
          <span className="brand-name">Credit Samadhaan</span>
        </div>
        <h1 className="app-title">Loan EMI Calculator</h1>
        <p className="app-subtitle">Calculate your monthly loan repayments</p>
      </header>

      <main className="app-main">
        <LoanForm
          values={formValues}
          errors={errors}
          onFieldChange={handleFieldChange}
          onTenureUnitChange={handleTenureUnitChange}
          onSubmit={handleCalculate}
          onReset={handleReset}
        />
        <EmiResults results={results} loan={calculatedLoan} isOutdated={isOutdated} />
      </main>

      <footer className="app-footer">
        <p>
          EMIs are calculated using the reducing-balance method. Actual EMIs may vary with lender fees and charges.
        </p>
      </footer>
    </div>
  );
}

export default App;
