import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateBondYield } from "../js/tools/bond-yield-calculator.js";
import { calculatePaybackPeriod } from "../js/tools/payback-period-calculator.js";
import { calculateSalesTax } from "../js/tools/sales-tax-calculator.js";
import { calculatePercentage } from "../js/tools/percentage-calculator.js";

// --- Bond Yield Calculator ---
test("bond yield: basic case", () => {
  const r = calculateBondYield({ faceValue: 1000, couponRatePct: 5, currentPrice: 950, yearsToMaturity: 10 });
  assert.equal(r.annualCoupon, 50);
  assert.ok(Math.abs(r.currentYieldPct - 5.263) < 0.01);
  assert.ok(r.approxYtmPct > r.currentYieldPct); // trading below par, so YTM > current yield
});

test("bond yield: zero price throws", () => {
  assert.throws(() => calculateBondYield({ faceValue: 1000, couponRatePct: 5, currentPrice: 0, yearsToMaturity: 10 }));
});

// --- Payback Period Calculator ---
test("payback period: simple, exact recovery mid-stream", () => {
  const r = calculatePaybackPeriod({ initialInvestment: 1000, cashFlows: [500, 500, 500] });
  assert.equal(r.paybackYears, 2);
  assert.equal(r.discounted, false);
});

test("payback period: fractional year interpolation", () => {
  const r = calculatePaybackPeriod({ initialInvestment: 900, cashFlows: [500, 500, 500] });
  assert.ok(Math.abs(r.paybackYears - 1.8) < 0.001);
});

test("payback period: discounted mode takes longer than simple", () => {
  const simple = calculatePaybackPeriod({ initialInvestment: 1000, cashFlows: [400, 400, 400, 400] });
  const discounted = calculatePaybackPeriod({ initialInvestment: 1000, cashFlows: [400, 400, 400, 400], discountRatePct: 10 });
  assert.ok(discounted.paybackYears > simple.paybackYears);
});

test("payback period: never recovered throws", () => {
  assert.throws(() => calculatePaybackPeriod({ initialInvestment: 10000, cashFlows: [100, 100] }));
});

// --- Sales Tax / VAT Calculator ---
test("sales tax: pre-tax amount, add tax", () => {
  const r = calculateSalesTax({ amount: 100, taxRatePct: 8 });
  assert.equal(r.taxAmount, 8);
  assert.equal(r.totalAmount, 108);
});

test("sales tax: tax-inclusive amount, back out tax", () => {
  const r = calculateSalesTax({ amount: 108, taxRatePct: 8, amountIncludesTax: true });
  assert.ok(Math.abs(r.preTaxAmount - 100) < 0.001);
  assert.ok(Math.abs(r.taxAmount - 8) < 0.001);
});

test("sales tax: negative rate throws", () => {
  assert.throws(() => calculateSalesTax({ amount: 100, taxRatePct: -1 }));
});

// --- Percentage Calculator ---
test("percentage: percentOf mode", () => {
  const r = calculatePercentage({ mode: "percentOf", percent: 20, baseValue: 150 });
  assert.equal(r.result, 30);
});

test("percentage: percentChange mode", () => {
  const r = calculatePercentage({ mode: "percentChange", baseValue: 50, newValue: 65 });
  assert.equal(r.result, 30);
});

test("percentage: findBase mode", () => {
  const r = calculatePercentage({ mode: "findBase", percent: 20, newValue: 30 });
  assert.equal(r.result, 150);
});

test("percentage: invalid mode throws", () => {
  assert.throws(() => calculatePercentage({ mode: "bogus", percent: 10, baseValue: 10 }));
});

test("percentage: percentChange with zero base throws", () => {
  assert.throws(() => calculatePercentage({ mode: "percentChange", baseValue: 0, newValue: 10 }));
});
