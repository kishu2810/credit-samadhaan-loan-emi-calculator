import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateEMI } from './calculateEMI.js';

const roundToPaise = (amount) => Math.round(amount * 100) / 100;

describe('calculateEMI', () => {
  it('calculates ₹5,00,000 at 10% for 60 months', () => {
    const result = calculateEMI({ principal: 500000, annualInterestRate: 10, tenureMonths: 60 });

    assert.equal(roundToPaise(result.monthlyEmi), 10623.52);
    assert.equal(roundToPaise(result.totalRepayment), 637411.34);
    assert.equal(roundToPaise(result.totalInterest), 137411.34);
    assert.equal(result.principal, 500000);
  });

  it('keeps totals consistent with the unrounded EMI', () => {
    const result = calculateEMI({ principal: 500000, annualInterestRate: 10, tenureMonths: 60 });

    assert.equal(result.totalRepayment, result.monthlyEmi * 60);
    assert.ok(Math.abs(result.totalInterest - (result.totalRepayment - result.principal)) < 1e-6);
  });

  it('divides the principal evenly at 0% interest', () => {
    const result = calculateEMI({ principal: 120000, annualInterestRate: 0, tenureMonths: 12 });

    assert.equal(result.monthlyEmi, 10000);
    assert.equal(result.totalInterest, 0);
    assert.equal(result.totalRepayment, 120000);
  });

  it('charges one month of interest for a one-month tenure', () => {
    const result = calculateEMI({ principal: 12000, annualInterestRate: 12, tenureMonths: 1 });

    assert.equal(roundToPaise(result.monthlyEmi), 12120);
    assert.equal(roundToPaise(result.totalInterest), 120);
  });

  it('supports decimal interest rates', () => {
    const result = calculateEMI({ principal: 500000, annualInterestRate: 8.75, tenureMonths: 60 });

    assert.equal(roundToPaise(result.monthlyEmi), 10318.62);
  });

  it('handles the minimum loan amount', () => {
    const result = calculateEMI({ principal: 1000, annualInterestRate: 10, tenureMonths: 12 });

    assert.equal(roundToPaise(result.monthlyEmi), 87.92);
  });

  it('stays finite at the maximum amount, rate and tenure', () => {
    const result = calculateEMI({ principal: 10000000, annualInterestRate: 36, tenureMonths: 360 });

    assert.equal(roundToPaise(result.monthlyEmi), 300007.17);
    assert.ok(Object.values(result).every(Number.isFinite));
  });

  it('returns null for non-finite or invalid inputs instead of NaN or Infinity', () => {
    const invalidLoans = [
      { principal: NaN, annualInterestRate: 10, tenureMonths: 60 },
      { principal: Infinity, annualInterestRate: 10, tenureMonths: 60 },
      { principal: 500000, annualInterestRate: NaN, tenureMonths: 60 },
      { principal: 500000, annualInterestRate: 10, tenureMonths: Infinity },
      { principal: 500000, annualInterestRate: 10, tenureMonths: 0 },
      { principal: 0, annualInterestRate: 10, tenureMonths: 60 },
      { principal: -500000, annualInterestRate: 10, tenureMonths: 60 },
      { principal: 500000, annualInterestRate: -1, tenureMonths: 60 },
      { principal: undefined, annualInterestRate: 10, tenureMonths: 60 },
    ];

    for (const loan of invalidLoans) {
      assert.equal(calculateEMI(loan), null, JSON.stringify(loan));
    }
  });
});
