const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats a number as Indian Rupees, e.g. 500000 → "₹5,00,000.00".
 * Pass { wholeRupees: true } to drop the paise, e.g. "₹5,00,000".
 */
export function formatCurrency(amount, { wholeRupees = false } = {}) {
  if (!Number.isFinite(amount)) {
    return '—';
  }
  return (wholeRupees ? inrWholeFormatter : inrFormatter).format(amount);
}
