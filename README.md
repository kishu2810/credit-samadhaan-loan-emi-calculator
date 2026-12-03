# Credit Samadhaan – Loan EMI Calculator

A responsive web app that calculates monthly loan repayments (EMI) with the standard reducing-balance method. Built with React and Vite for the Credit Samadhaan technical assessment.

## Features

- Inputs for loan amount (₹), annual interest rate (%) and tenure, with a Years/Months toggle
- Calculates Monthly EMI, Principal Amount, Total Interest and Total Repayment
- Handles 0% interest loans separately
- Inline validation with clear error messages. Invalid values are never calculated, and focus moves to the first invalid field.
- Visual principal-versus-interest breakdown bar
- Indian currency formatting (`₹5,00,000.00`) using `Intl.NumberFormat`
- Notice when inputs change after a calculation, so results never silently mismatch the form
- Reset to default values
- Accessible: labelled inputs, hints and errors linked with `aria-describedby`, keyboard-friendly controls
- Responsive layout for desktop and mobile

## Technology Stack

- React 19 (functional components and hooks)
- Vite
- Node's built-in test runner (`node:test`)
- JavaScript (ES modules)
- Plain CSS (no UI libraries)

No runtime dependencies beyond React, and no build or test tools beyond Vite and Node.

## EMI Formula

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

| Symbol | Meaning |
| ------ | ------- |
| P | Principal loan amount |
| r | Monthly interest rate = annual rate / 12 / 100 |
| n | Loan tenure in months |

When the interest rate is 0%: `EMI = P / n`

- Total Repayment = EMI × n
- Total Interest = Total Repayment − P

### Calculation Assumptions

- Interest is compounded monthly on the reducing balance; every EMI is the same amount.
- Tenure in years is converted to months (× 12) before calculating.
- All calculations use unrounded values. Rounding to paise happens only when amounts are displayed, so the displayed Total Repayment can differ from the displayed EMI × n by a few paise.
- Processing fees, taxes and other lender charges are not included.
- Switching the tenure unit keeps the loan period: years convert exactly to months. Months that are not a whole number of years round to the nearest year, and the results panel marks itself as out of date until you recalculate.

## Validation Rules

| Field | Rule |
| ----- | ---- |
| Loan amount | Required, numeric, ₹1,000 to ₹1,00,00,000 (commas such as `5,00,000` are accepted) |
| Interest rate | Required, numeric, 0% to 36%, decimals allowed |
| Tenure | Required, whole number: 1 to 360 months, or 1 to 30 years |

Negative (including `-0`), non-numeric (including `1e5`, `Infinity`, `NaN`), empty and out-of-range values show an inline error next to the field and are not calculated. The calculation function also returns `null` for any input that would produce `NaN` or `Infinity`.

## Installation

Requires Node.js 20.19+ or 22.12+.

```bash
git clone <repository-url>
cd credit-samadhaan-loan-emi-calculator
npm install
```

## Development

```bash
npm run dev       # start the development server at http://localhost:5173
npm run build     # create a production build in dist/
npm run preview   # serve the production build locally
```

## Testing

```bash
npm test
```

Unit tests cover the calculation, validation, tenure conversion and currency formatting utilities. They use Node's built-in test runner (`node:test`), so no test dependencies are needed. They cover the reference case, 0% interest, one-month tenure, decimal rates, amount/rate/tenure boundaries, and invalid and non-finite input.

## Sample Calculation

Loan of ₹5,00,000 at 10% annual interest for 5 years (60 months):

- r = 10 / 12 / 100 = 0.0083333
- n = 60

| Result | Value |
| ------ | ----- |
| Monthly EMI | ₹10,623.52 |
| Principal Amount | ₹5,00,000.00 |
| Total Interest | ₹1,37,411.34 |
| Total Repayment | ₹6,37,411.34 |

## Project Structure

```
src/
├── components/
│   ├── LoanForm.jsx        # Controlled input form, tenure unit toggle, actions
│   ├── EmiResults.jsx      # Results panel with highlighted monthly EMI
│   ├── ResultCard.jsx      # Reusable label/value summary card
│   └── LoanBreakdown.jsx   # Principal vs interest progress bar and legend
├── utils/
│   ├── calculateEMI.js         # Pure EMI calculation
│   ├── convertTenure.js        # Years ↔ months conversion for the unit toggle
│   ├── formatCurrency.js       # INR formatting with Intl.NumberFormat
│   ├── validateLoanInputs.js   # Input parsing, limits and error messages
│   └── *.test.js               # Unit tests (node:test)
├── App.jsx                 # State management and composition
├── App.css                 # Styles and responsive layout
└── main.jsx                # Application entry point
```

Business logic lives in `src/utils` as pure functions, separate from the UI components.
