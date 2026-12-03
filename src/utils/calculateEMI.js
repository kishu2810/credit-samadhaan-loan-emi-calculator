/**
 * Calculates the EMI for a loan using the reducing-balance method.
 *
 * EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 *   P = principal, r = monthly interest rate (annual / 12 / 100), n = tenure in months
 *
 * For a 0% interest rate the formula is undefined, so EMI = P / n.
 *
 * @param {{ principal: number, annualInterestRate: number, tenureMonths: number }} loan
 * @returns {{ monthlyEmi: number, principal: number, totalInterest: number, totalRepayment: number } | null}
 *   The repayment summary, or null when the inputs cannot produce a finite result.
 */
export function calculateEMI({ principal, annualInterestRate, tenureMonths }) {
  const inputsAreUsable =
    Number.isFinite(principal) &&
    Number.isFinite(annualInterestRate) &&
    Number.isFinite(tenureMonths) &&
    principal > 0 &&
    annualInterestRate >= 0 &&
    tenureMonths > 0;

  if (!inputsAreUsable) {
    return null;
  }

  const monthlyRate = annualInterestRate / 12 / 100;

  let monthlyEmi;
  if (monthlyRate === 0) {
    monthlyEmi = principal / tenureMonths;
  } else {
    const growthFactor = Math.pow(1 + monthlyRate, tenureMonths);
    monthlyEmi = (principal * monthlyRate * growthFactor) / (growthFactor - 1);
  }

  const totalRepayment = monthlyEmi * tenureMonths;
  // Guard against tiny negative values caused by floating-point rounding.
  const totalInterest = Math.max(0, totalRepayment - principal);

  if (![monthlyEmi, totalRepayment, totalInterest].every(Number.isFinite)) {
    return null;
  }

  return { monthlyEmi, principal, totalInterest, totalRepayment };
}
