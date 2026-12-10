import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateBracketTax } from "../js/tools/income-tax-bracket-calculator.js";
import { compareEffectiveAndMarginal } from "../js/tools/effective-marginal-rate-calculator.js";
import { calculateCapitalGainsTax } from "../js/tools/capital-gains-tax-calculator.js";
import { calculatePaycheck } from "../js/tools/payroll-paycheck-calculator.js";

const US_2026 = [
  { upTo: 12400, rate: 10 },
  { upTo: 50400, rate: 12 },
  { upTo: 105700, rate: 22 },
  { upTo: 201775, rate: 24 },
  { upTo: 256225, rate: 32 },
  { upTo: 640600, rate: 35 },
  { upTo: null, rate: 37 },
];

// --- Income Tax Bracket Calculator ---
test("bracket tax: income within first bracket", () => {
  const r = calculateBracketTax({ income: 10000, brackets: US_2026 });
  assert.equal(r.taxOwed, 1000);
  assert.equal(r.marginalRatePct, 10);
});

test("bracket tax: income spanning multiple brackets", () => {
  const r = calculateBracketTax({ income: 60000, brackets: US_2026 });
  const expected = 12400 * 0.1 + (50400 - 12400) * 0.12 + (60000 - 50400) * 0.22;
  assert.ok(Math.abs(r.taxOwed - expected) < 0.01);
  assert.equal(r.marginalRatePct, 22);
});

test("bracket tax: top open-ended bracket applies above highest cap", () => {
  const r = calculateBracketTax({ income: 1000000, brackets: US_2026 });
  assert.equal(r.marginalRatePct, 37);
});

test("bracket tax: missing open-ended final bracket throws", () => {
  assert.throws(() => calculateBracketTax({ income: 1000, brackets: [{ upTo: 1000, rate: 10 }] }));
});

test("bracket tax: out-of-order brackets throw", () => {
  assert.throws(() => calculateBracketTax({ income: 1000, brackets: [{ upTo: 5000, rate: 10 }, { upTo: 1000, rate: 20 }, { upTo: null, rate: 30 }] }));
});

test("bracket tax: zero income has zero effective rate", () => {
  const r = calculateBracketTax({ income: 0, brackets: US_2026 });
  assert.equal(r.taxOwed, 0);
  assert.equal(r.effectiveRatePct, 0);
});

// --- Effective vs Marginal Rate Calculator ---
test("effective vs marginal: marginal exceeds effective for progressive brackets", () => {
  const r = compareEffectiveAndMarginal({ income: 60000, brackets: US_2026 });
  assert.ok(r.marginalRatePct > r.effectiveRatePct);
  assert.ok(Math.abs(r.gapPct - (r.marginalRatePct - r.effectiveRatePct)) < 0.0001);
});

test("effective vs marginal: missing open-ended bracket throws", () => {
  assert.throws(() => compareEffectiveAndMarginal({ income: 1000, brackets: [{ upTo: 500, rate: 10 }] }));
});

// --- Capital Gains Tax Estimator ---
test("capital gains: short-term uses short-term rate", () => {
  const r = calculateCapitalGainsTax({ gainAmount: 10000, holdingPeriod: "short", shortTermRatePct: 24, longTermRatePct: 15 });
  assert.equal(r.taxOwed, 2400);
  assert.equal(r.rateUsedPct, 24);
});

test("capital gains: long-term uses long-term rate", () => {
  const r = calculateCapitalGainsTax({ gainAmount: 10000, holdingPeriod: "long", shortTermRatePct: 24, longTermRatePct: 15 });
  assert.equal(r.taxOwed, 1500);
});

test("capital gains: invalid holding period throws", () => {
  assert.throws(() => calculateCapitalGainsTax({ gainAmount: 100, holdingPeriod: "medium", shortTermRatePct: 10, longTermRatePct: 10 }));
});

// --- Payroll/Paycheck Calculator ---
test("paycheck: basic monthly calculation", () => {
  const r = calculatePaycheck({ grossPay: 5000, payFrequency: "monthly", taxWithholdingPct: 15, retirementContributionPct: 5, healthInsurancePerPeriod: 200, otherDeductionsPerPeriod: 50 });
  assert.equal(r.taxWithheld, 750);
  assert.equal(r.retirementContribution, 250);
  assert.equal(r.totalDeductions, 1250);
  assert.equal(r.netPay, 3750);
  assert.equal(r.annualNetPay, 45000);
});

test("paycheck: invalid pay frequency throws", () => {
  assert.throws(() => calculatePaycheck({ grossPay: 1000, payFrequency: "daily" }));
});

test("paycheck: negative gross pay throws", () => {
  assert.throws(() => calculatePaycheck({ grossPay: -1, payFrequency: "monthly" }));
});
