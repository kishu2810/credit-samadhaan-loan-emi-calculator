import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatCurrency } from './formatCurrency.js';

describe('formatCurrency', () => {
  it('formats INR with Indian digit grouping and paise', () => {
    assert.equal(formatCurrency(500000), '₹5,00,000.00');
    assert.equal(formatCurrency(10623.5244), '₹10,623.52');
  });

  it('omits paise when whole rupees are requested', () => {
    assert.equal(formatCurrency(10000000, { wholeRupees: true }), '₹1,00,00,000');
  });

  it('shows a placeholder instead of NaN or Infinity', () => {
    assert.equal(formatCurrency(NaN), '—');
    assert.equal(formatCurrency(Infinity), '—');
  });
});
