import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateLoanInputs } from './validateLoanInputs.js';

const VALID_INPUT = { loanAmount: '500000', interestRate: '10', tenure: '5', tenureUnit: 'years' };

const validate = (overrides) => validateLoanInputs({ ...VALID_INPUT, ...overrides });

describe('validateLoanInputs', () => {
  it('returns a parsed loan with tenure converted to months', () => {
    assert.deepEqual(validate({}), {
      errors: {},
      loan: { principal: 500000, annualInterestRate: 10, tenureMonths: 60 },
    });
  });

  it('accepts months as the tenure unit', () => {
    assert.equal(validate({ tenure: '60', tenureUnit: 'months' }).loan.tenureMonths, 60);
  });

  it('accepts Indian-style commas and surrounding spaces in the loan amount', () => {
    assert.equal(validate({ loanAmount: ' 5,00,000 ' }).loan.principal, 500000);
  });

  it('accepts the loan amount boundaries and rejects values just outside them', () => {
    assert.equal(validate({ loanAmount: '1000' }).loan.principal, 1000);
    assert.equal(validate({ loanAmount: '10000000' }).loan.principal, 10000000);
    assert.match(validate({ loanAmount: '999.99' }).errors.loanAmount, /between ₹1,000 and ₹1,00,00,000/);
    assert.match(validate({ loanAmount: '10000001' }).errors.loanAmount, /between/);
    assert.match(validate({ loanAmount: '0' }).errors.loanAmount, /between/);
  });

  it('accepts 0%, 36% and decimal interest rates', () => {
    assert.equal(validate({ interestRate: '0' }).loan.annualInterestRate, 0);
    assert.equal(validate({ interestRate: '36' }).loan.annualInterestRate, 36);
    assert.equal(validate({ interestRate: '8.75' }).loan.annualInterestRate, 8.75);
    assert.equal(validate({ interestRate: '.5' }).loan.annualInterestRate, 0.5);
  });

  it('rejects interest rates outside 0% to 36%', () => {
    assert.equal(validate({ interestRate: '36.01' }).errors.interestRate, 'Interest rate must be between 0% and 36%.');
  });

  it('accepts the tenure boundaries and rejects values outside them', () => {
    assert.equal(validate({ tenure: '1', tenureUnit: 'months' }).loan.tenureMonths, 1);
    assert.equal(validate({ tenure: '360', tenureUnit: 'months' }).loan.tenureMonths, 360);
    assert.equal(validate({ tenure: '30', tenureUnit: 'years' }).loan.tenureMonths, 360);
    assert.match(validate({ tenure: '0', tenureUnit: 'months' }).errors.tenure, /between 1 and 360 months/);
    assert.match(validate({ tenure: '361', tenureUnit: 'months' }).errors.tenure, /between 1 and 360 months/);
    assert.match(validate({ tenure: '31', tenureUnit: 'years' }).errors.tenure, /between 1 and 30 years/);
  });

  it('rejects fractional tenure', () => {
    assert.equal(validate({ tenure: '2.5' }).errors.tenure, 'Loan tenure must be a whole number.');
  });

  it('reports required fields when inputs are empty or blank', () => {
    const { errors, loan } = validateLoanInputs({ loanAmount: '', interestRate: '   ', tenure: undefined, tenureUnit: 'years' });

    assert.equal(loan, null);
    assert.deepEqual(errors, {
      loanAmount: 'Loan amount is required.',
      interestRate: 'Interest rate is required.',
      tenure: 'Loan tenure is required.',
    });
  });

  it('rejects negative values, including negative zero', () => {
    const { errors, loan } = validate({ loanAmount: '-500000', interestRate: '-0', tenure: '-5' });

    assert.equal(loan, null);
    assert.equal(errors.loanAmount, 'Loan amount cannot be negative.');
    assert.equal(errors.interestRate, 'Interest rate cannot be negative.');
    assert.equal(errors.tenure, 'Loan tenure cannot be negative.');
  });

  it('rejects non-numeric and non-finite text', () => {
    const nonNumericValues = ['abc', '12abc', '1e5', 'Infinity', 'NaN', '0x10', '1.2.3', '.', '₹500'];

    for (const value of nonNumericValues) {
      assert.match(validate({ loanAmount: value }).errors.loanAmount ?? '', /must be a number/, `loanAmount "${value}"`);
      assert.match(validate({ interestRate: value }).errors.interestRate ?? '', /must be a number/, `interestRate "${value}"`);
    }
  });

  it('rejects numbers too large to represent as finite values', () => {
    assert.match(validate({ loanAmount: '9'.repeat(400) }).errors.loanAmount, /must be a valid number/);
  });

  it('never returns a loan when any field is invalid', () => {
    const { errors, loan } = validate({ interestRate: '50' });

    assert.equal(loan, null);
    assert.deepEqual(Object.keys(errors), ['interestRate']);
  });
});
