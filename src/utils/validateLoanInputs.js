import { formatCurrency } from './formatCurrency.js';
import { MONTHS_PER_YEAR } from './convertTenure.js';

export const LOAN_LIMITS = {
  minAmount: 1_000,
  maxAmount: 1_00_00_000,
  minRate: 0,
  maxRate: 36,
  minTenureMonths: 1,
  maxTenureMonths: 360,
  minTenureYears: 1,
  maxTenureYears: 30,
};

// Allows an optional leading minus so negative input gets a specific message instead of "must be a number".
const NUMERIC_PATTERN = /^-?(\d+\.?\d*|\.\d+)$/;

const isWithin = (value, min, max) => value >= min && value <= max;

/**
 * Parses a raw input string. Returns { value } on success or { error } describing the problem.
 */
function parseNumber(rawValue, fieldLabel, { allowCommas = false, wholeNumber = false } = {}) {
  const trimmed = String(rawValue ?? '').trim();
  const normalised = allowCommas ? trimmed.replace(/,/g, '') : trimmed;

  if (normalised === '') {
    return { error: `${fieldLabel} is required.` };
  }
  if (!NUMERIC_PATTERN.test(normalised)) {
    return { error: `${fieldLabel} must be a number.` };
  }
  // Checked on the text so that "-0" is rejected too.
  if (normalised.startsWith('-')) {
    return { error: `${fieldLabel} cannot be negative.` };
  }

  const value = Number(normalised);
  if (!Number.isFinite(value)) {
    return { error: `${fieldLabel} must be a valid number.` };
  }
  if (wholeNumber && !Number.isInteger(value)) {
    return { error: `${fieldLabel} must be a whole number.` };
  }
  return { value };
}

function validateLoanAmount(rawAmount) {
  const { value, error } = parseNumber(rawAmount, 'Loan amount', { allowCommas: true });
  if (error) return { error };
  if (!isWithin(value, LOAN_LIMITS.minAmount, LOAN_LIMITS.maxAmount)) {
    const min = formatCurrency(LOAN_LIMITS.minAmount, { wholeRupees: true });
    const max = formatCurrency(LOAN_LIMITS.maxAmount, { wholeRupees: true });
    return { error: `Loan amount must be between ${min} and ${max}.` };
  }
  return { value };
}

function validateInterestRate(rawRate) {
  const { value, error } = parseNumber(rawRate, 'Interest rate');
  if (error) return { error };
  if (!isWithin(value, LOAN_LIMITS.minRate, LOAN_LIMITS.maxRate)) {
    return { error: `Interest rate must be between ${LOAN_LIMITS.minRate}% and ${LOAN_LIMITS.maxRate}%.` };
  }
  return { value };
}

/** Returns the tenure converted to months, the unit the EMI formula uses. */
function validateTenure(rawTenure, tenureUnit) {
  const { value, error } = parseNumber(rawTenure, 'Loan tenure', { wholeNumber: true });
  if (error) return { error };

  if (tenureUnit === 'years') {
    if (!isWithin(value, LOAN_LIMITS.minTenureYears, LOAN_LIMITS.maxTenureYears)) {
      return { error: `Loan tenure must be between ${LOAN_LIMITS.minTenureYears} and ${LOAN_LIMITS.maxTenureYears} years.` };
    }
    return { value: value * MONTHS_PER_YEAR };
  }

  if (!isWithin(value, LOAN_LIMITS.minTenureMonths, LOAN_LIMITS.maxTenureMonths)) {
    return { error: `Loan tenure must be between ${LOAN_LIMITS.minTenureMonths} and ${LOAN_LIMITS.maxTenureMonths} months.` };
  }
  return { value };
}

/**
 * Validates the raw form values.
 *
 * @param {{ loanAmount: string, interestRate: string, tenure: string, tenureUnit: 'months' | 'years' }} formValues
 * @returns {{ errors: Record<string, string>, loan: { principal: number, annualInterestRate: number, tenureMonths: number } | null }}
 *   `loan` is only populated when every field is valid.
 */
export function validateLoanInputs({ loanAmount, interestRate, tenure, tenureUnit }) {
  const amount = validateLoanAmount(loanAmount);
  const rate = validateInterestRate(interestRate);
  const tenureMonths = validateTenure(tenure, tenureUnit);

  const errors = {};
  if (amount.error) errors.loanAmount = amount.error;
  if (rate.error) errors.interestRate = rate.error;
  if (tenureMonths.error) errors.tenure = tenureMonths.error;

  if (Object.keys(errors).length > 0) {
    return { errors, loan: null };
  }

  return {
    errors,
    loan: {
      principal: amount.value,
      annualInterestRate: rate.value,
      tenureMonths: tenureMonths.value,
    },
  };
}
