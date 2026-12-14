export const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0, max: 40 },
  months: { min: 1, max: 360 },
};

/** Parse "10,00,000" or "8.5" into a number. Returns NaN for blank or invalid text. */
export function parseNumber(text) {
  const cleaned = String(text ?? "").replace(/,/g, "").trim();
  if (cleaned === "") return NaN;
  return Number(cleaned);
}

/** Convert the tenure field into whole months, or NaN if it isn't a whole number of months. */
export function toMonths(tenure, unit) {
  const value = parseNumber(tenure);
  if (!Number.isFinite(value)) return NaN;
  const months = unit === "years" ? value * 12 : value;
  const rounded = Math.round(months);
  return Math.abs(months - rounded) < 1e-9 ? rounded : NaN;
}

/** Returns an object of error messages keyed by field. Empty object means valid. */
export function validate({ amount, rate, tenure, unit }) {
  const errors = {};

  const a = parseNumber(amount);
  if (amount.trim() === "") errors.amount = "Enter the loan amount.";
  else if (!Number.isFinite(a)) errors.amount = "Use numbers only.";
  else if (a < LIMITS.amount.min || a > LIMITS.amount.max)
    errors.amount = `Enter an amount between ${LIMITS.amount.min.toLocaleString("en-IN")} and ${LIMITS.amount.max.toLocaleString("en-IN")}.`;

  const r = parseNumber(rate);
  if (rate.trim() === "") errors.rate = "Enter the yearly interest rate.";
  else if (!Number.isFinite(r)) errors.rate = "Use numbers only.";
  else if (r < LIMITS.rate.min || r > LIMITS.rate.max)
    errors.rate = `Enter a rate between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%.`;

  const t = parseNumber(tenure);
  if (tenure.trim() === "") errors.tenure = "Enter the loan tenure.";
  else if (!Number.isFinite(t)) errors.tenure = "Use numbers only.";
  else {
    const months = toMonths(tenure, unit);
    if (Number.isNaN(months)) errors.tenure = "Tenure must be a whole number of months.";
    else if (months < LIMITS.months.min || months > LIMITS.months.max)
      errors.tenure = `Enter a tenure between 1 month and 30 years (${LIMITS.months.max} months).`;
  }

  return errors;
}

/** Standard reducing-balance EMI: P·r·(1+r)^n / ((1+r)^n − 1), with r the monthly rate. */
export function calculateEmi(principal, annualRatePercent, months) {
  const r = annualRatePercent / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}
