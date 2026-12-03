export const MONTHS_PER_YEAR = 12;

/**
 * Converts the tenure input when the unit toggle changes, so the loan period is preserved.
 * Years → months is always exact. Months that are not a whole number of years are rounded
 * to the nearest year (minimum 1); the changed value stays visible in the input.
 * Values that are not positive whole numbers are returned unchanged for validation to report.
 *
 * @param {string} rawTenure
 * @param {'months' | 'years'} nextUnit
 * @returns {string}
 */
export function convertTenure(rawTenure, nextUnit) {
  const trimmed = String(rawTenure ?? '').trim();
  const tenure = Number(trimmed);
  if (trimmed === '' || !Number.isInteger(tenure) || tenure <= 0) {
    return rawTenure;
  }

  if (nextUnit === 'months') {
    return String(tenure * MONTHS_PER_YEAR);
  }
  return String(Math.max(1, Math.round(tenure / MONTHS_PER_YEAR)));
}
