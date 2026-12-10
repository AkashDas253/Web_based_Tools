import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateCompoundInterest } from "../js/tools/compound-interest-calculator.js";
import { calculateFutureValue, calculatePresentValue } from "../js/tools/future-present-value-calculator.js";
import { calculateCAGR } from "../js/tools/cagr-calculator.js";
import { calculateDividendYield, projectDripGrowth } from "../js/tools/dividend-yield-calculator.js";
import { solveRuleOf72 } from "../js/tools/rule-of-72-calculator.js";
import { simulateDollarCostAveraging } from "../js/tools/dollar-cost-averaging-simulator.js";
import { calculateRebalancing } from "../js/tools/portfolio-allocation-calculator.js";

// --- Compound Interest Calculator ---
test("compound interest: no contribution, published reference value", () => {
  const r = calculateCompoundInterest({ principal: 1000, annualRatePct: 5, compoundsPerYear: 12, years: 10, monthlyContribution: 0 });
  assert.ok(Math.abs(r.finalBalance - 1647.01) < 1);
});

test("compound interest: with monthly contribution grows balance beyond contributions", () => {
  const r = calculateCompoundInterest({ principal: 0, annualRatePct: 6, years: 5, monthlyContribution: 100 });
  assert.ok(r.finalBalance > r.totalContributions);
});

test("compound interest: negative principal throws", () => {
  assert.throws(() => calculateCompoundInterest({ principal: -1, annualRatePct: 5, years: 1 }));
});

// --- Future Value / Present Value ---
test("future value: basic case", () => {
  const fv = calculateFutureValue({ presentValue: 1000, annualRatePct: 7, years: 10 });
  assert.ok(Math.abs(fv - 1967.15) < 1);
});

test("present value: inverse of future value", () => {
  const pv = calculatePresentValue({ futureValue: 1967.15, annualRatePct: 7, years: 10 });
  assert.ok(Math.abs(pv - 1000) < 1);
});

test("future value: zero years throws", () => {
  assert.throws(() => calculateFutureValue({ presentValue: 100, annualRatePct: 5, years: 0 }));
});

// --- CAGR Calculator ---
test("cagr: basic case", () => {
  const r = calculateCAGR({ startValue: 1000, endValue: 2000, years: 10 });
  assert.ok(Math.abs(r.cagrPct - 7.177) < 0.01);
});

test("cagr: zero start value throws", () => {
  assert.throws(() => calculateCAGR({ startValue: 0, endValue: 100, years: 5 }));
});

// --- Dividend Yield ---
test("dividend yield: basic case", () => {
  const r = calculateDividendYield({ pricePerShare: 50, annualDividendPerShare: 2 });
  assert.equal(r.yieldPct, 4);
});

test("dividend yield: zero price throws", () => {
  assert.throws(() => calculateDividendYield({ pricePerShare: 0, annualDividendPerShare: 1 }));
});

test("drip projection: shares grow over time", () => {
  const r = projectDripGrowth({ shares: 100, pricePerShare: 50, annualDividendPerShare: 2, years: 5, dividendGrowthPct: 3, priceGrowthPct: 5 });
  assert.ok(r.finalShares > 100);
  assert.ok(r.finalValue > 100 * 50);
});

test("drip projection: non-integer years throws", () => {
  assert.throws(() => projectDripGrowth({ shares: 10, pricePerShare: 10, annualDividendPerShare: 1, years: 2.5 }));
});

// --- Rule of 72 ---
test("rule of 72: solve years from rate", () => {
  const r = solveRuleOf72({ ratePct: 8 });
  assert.equal(r.mode, "years");
  assert.equal(r.years, 9);
});

test("rule of 72: solve rate from years", () => {
  const r = solveRuleOf72({ years: 12 });
  assert.equal(r.mode, "rate");
  assert.equal(r.ratePct, 6);
});

test("rule of 72: both or neither provided throws", () => {
  assert.throws(() => solveRuleOf72({ ratePct: 8, years: 9 }));
  assert.throws(() => solveRuleOf72({}));
});

// --- Dollar-Cost Averaging ---
test("dca: basic case over three periods", () => {
  const r = simulateDollarCostAveraging({ prices: [10, 20, 10], investmentPerPeriod: 100 });
  assert.ok(Math.abs(r.totalUnits - (10 + 5 + 10)) < 0.001);
  assert.equal(r.totalInvested, 300);
  assert.equal(r.finalValue, r.totalUnits * 10);
});

test("dca: empty prices throws", () => {
  assert.throws(() => simulateDollarCostAveraging({ prices: [], investmentPerPeriod: 100 }));
});

test("dca: non-positive price throws", () => {
  assert.throws(() => simulateDollarCostAveraging({ prices: [10, -5], investmentPerPeriod: 100 }));
});

// --- Portfolio Allocation ---
test("rebalancing: basic two-holding case", () => {
  const r = calculateRebalancing([
    { name: "Stocks", currentValue: 7000, targetPct: 60 },
    { name: "Bonds", currentValue: 3000, targetPct: 40 },
  ]);
  assert.equal(r.totalValue, 10000);
  const stocks = r.rows.find((x) => x.name === "Stocks");
  assert.equal(stocks.targetValue, 6000);
  assert.equal(stocks.adjustment, -1000);
});

test("rebalancing: target percentages not summing to 100 throws", () => {
  assert.throws(() => calculateRebalancing([
    { name: "A", currentValue: 100, targetPct: 50 },
    { name: "B", currentValue: 100, targetPct: 40 },
  ]));
});

test("rebalancing: empty holdings throws", () => {
  assert.throws(() => calculateRebalancing([]));
});
