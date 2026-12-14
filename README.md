# Loan EMI calculator

A small React component that calculates the monthly EMI and total interest for a loan.

## Features

- Inputs for loan amount, yearly interest rate and tenure (in years or months)
- Validation with inline error messages (blank, non-numeric, out-of-range, fractional months)
- Outputs monthly EMI, total interest and total payment, plus a principal-vs-interest bar
- Indian number formatting (₹ and lakh/crore grouping)
- Handles a 0% rate; keyboard and screen-reader friendly; responsive

## Formula

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

`P` = principal, `r` = annual rate ÷ 12 ÷ 100, `n` = number of months.
Total interest = EMI × n − P. At 0% interest, EMI = P ÷ n.

## Validation rules

| Field  | Rule                                       |
| ------ | ------------------------------------------ |
| Amount | ₹1,000 – ₹10,00,00,000                     |
| Rate   | 0% – 40% per year                          |
| Tenure | 1 – 360 months, as a whole number of months |

Limits live in `src/emi.js` (`LIMITS`) if you want to change them.

## Run it

```bash
npm install
npm run dev     # local dev server
npm test        # unit tests for the EMI maths and validation
npm run build   # production build in dist/
```

## Use the component

```jsx
import EmiCalculator from "./EmiCalculator.jsx";
import "./styles.css";

<EmiCalculator initialAmount="500000" initialRate="9" initialTenure="3" initialUnit="years" />
```

## Structure

```
src/emi.js            pure functions: parse, validate, calculateEmi
src/emi.test.js       Vitest tests
src/EmiCalculator.jsx the component
src/styles.css        styles
```
