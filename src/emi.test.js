import { describe, it, expect } from "vitest";
import { calculateEmi, validate, toMonths, parseNumber } from "./emi.js";

describe("calculateEmi", () => {
  it("matches a known value (10 lakh, 8.5%, 5 years)", () => {
    const { emi, totalInterest } = calculateEmi(1000000, 8.5, 60);
    expect(emi).toBeCloseTo(20516.53, 1);
    expect(totalInterest).toBeCloseTo(emi * 60 - 1000000, 6);
  });

  it("handles a 0% rate without dividing by zero", () => {
    const { emi, totalInterest } = calculateEmi(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });
});

describe("parsing", () => {
  it("parses comma-separated numbers", () => {
    expect(parseNumber("10,00,000")).toBe(1000000);
    expect(parseNumber("")).toBeNaN();
  });
  it("converts tenure to months", () => {
    expect(toMonths("5", "years")).toBe(60);
    expect(toMonths("18", "months")).toBe(18);
    expect(toMonths("2.5", "years")).toBe(30);
    expect(toMonths("1.3", "months")).toBeNaN();
  });
});

describe("validate", () => {
  const ok = { amount: "500000", rate: "9", tenure: "3", unit: "years" };
  it("accepts valid input", () => expect(validate(ok)).toEqual({}));
  it("rejects blanks, text and out-of-range values", () => {
    expect(validate({ ...ok, amount: "" }).amount).toBeTruthy();
    expect(validate({ ...ok, amount: "abc" }).amount).toBeTruthy();
    expect(validate({ ...ok, amount: "10" }).amount).toBeTruthy();
    expect(validate({ ...ok, rate: "-1" }).rate).toBeTruthy();
    expect(validate({ ...ok, rate: "41" }).rate).toBeTruthy();
    expect(validate({ ...ok, tenure: "31" }).tenure).toBeTruthy();
    expect(validate({ ...ok, tenure: "0", unit: "months" }).tenure).toBeTruthy();
  });
});
