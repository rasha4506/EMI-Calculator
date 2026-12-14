import { useMemo, useState } from "react";
import { calculateEmi, parseNumber, toMonths, validate } from "./emi.js";

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

function Field({ id, label, hint, error, suffix, children }) {
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="control">
        {children}
        {suffix}
      </div>
      <p id={`${id}-msg`} className={error ? "msg error" : "msg"} role={error ? "alert" : undefined}>
        {error || hint}
      </p>
    </div>
  );
}

/**
 * Loan EMI calculator. Self-contained: drop <EmiCalculator /> anywhere.
 * Optional props set the starting values.
 */
export default function EmiCalculator({
  initialAmount = "1000000",
  initialRate = "8.5",
  initialTenure = "5",
  initialUnit = "years",
}) {
  const [amount, setAmount] = useState(initialAmount);
  const [rate, setRate] = useState(initialRate);
  const [tenure, setTenure] = useState(initialTenure);
  const [unit, setUnit] = useState(initialUnit);
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => validate({ amount, rate, tenure, unit }), [amount, rate, tenure, unit]);
  const valid = Object.keys(errors).length === 0;

  const result = useMemo(() => {
    if (!valid) return null;
    const principal = parseNumber(amount);
    return { principal, ...calculateEmi(principal, parseNumber(rate), toMonths(tenure, unit)) };
  }, [valid, amount, rate, tenure, unit]);

  const touch = (name) => () => setTouched((t) => ({ ...t, [name]: true }));
  const shown = (name) => (touched[name] ? errors[name] : undefined);

  const inputProps = (name, value, setter) => ({
    id: name,
    value,
    inputMode: "decimal",
    autoComplete: "off",
    onChange: (e) => setter(e.target.value),
    onBlur: touch(name),
    "aria-invalid": Boolean(shown(name)),
    "aria-describedby": `${name}-msg`,
  });

  const interestShare = result ? (result.totalInterest / result.totalPayment) * 100 : 0;

  return (
    <section className="emi" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI calculator</h1>

      <div className="emi-grid">
        <form className="inputs" onSubmit={(e) => e.preventDefault()} noValidate>
          <Field
            id="amount"
            label="Loan amount"
            hint="Between ₹1,000 and ₹10,00,00,000"
            error={shown("amount")}
            suffix={null}
          >
            <span className="prefix" aria-hidden="true">₹</span>
            <input {...inputProps("amount", amount, setAmount)} className="with-prefix" />
          </Field>

          <Field
            id="rate"
            label="Interest rate (per year)"
            hint="Between 0% and 40%"
            error={shown("rate")}
            suffix={<span className="suffix" aria-hidden="true">%</span>}
          >
            <input {...inputProps("rate", rate, setRate)} />
          </Field>

          <Field
            id="tenure"
            label="Tenure"
            hint="Up to 30 years (360 months)"
            error={shown("tenure")}
            suffix={
              <select
                aria-label="Tenure unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="unit"
              >
                <option value="years">years</option>
                <option value="months">months</option>
              </select>
            }
          >
            <input {...inputProps("tenure", tenure, setTenure)} />
          </Field>
        </form>

        <div className="output" aria-live="polite">
          {result ? (
            <>
              <p className="label">Monthly EMI</p>
              <p className="emi-figure">{money(result.emi)}</p>

              <div
                className="split"
                role="img"
                aria-label={`Principal ${(100 - interestShare).toFixed(0)} percent, interest ${interestShare.toFixed(0)} percent of total payment`}
              >
                <span className="split-principal" style={{ width: `${100 - interestShare}%` }} />
                <span className="split-interest" style={{ width: `${interestShare}%` }} />
              </div>

              <dl>
                <div>
                  <dt><i className="dot principal" />Principal</dt>
                  <dd>{money(result.principal)}</dd>
                </div>
                <div>
                  <dt><i className="dot interest" />Total interest</dt>
                  <dd>{money(result.totalInterest)}</dd>
                </div>
                <div className="total">
                  <dt>Total payment</dt>
                  <dd>{money(result.totalPayment)}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="empty">Fix the highlighted fields to see your monthly EMI.</p>
          )}
        </div>
      </div>
    </section>
  );
}
