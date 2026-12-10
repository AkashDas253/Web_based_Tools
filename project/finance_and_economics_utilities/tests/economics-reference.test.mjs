import assert from "node:assert/strict";
import { test } from "node:test";
import { adjustForInflation } from "../js/tools/inflation-adjuster.js";
import { convertRealNominal } from "../js/tools/real-nominal-value-calculator.js";
import { calculatePriceElasticity } from "../js/tools/supply-demand-elasticity-calculator.js";
import { calculateGdpGrowth } from "../js/tools/gdp-growth-rate-calculator.js";
import { convertCurrency } from "../js/tools/exchange-rate-converter.js";

// --- Inflation Adjuster ---
test("inflation adjuster: basic case", () => {
  const r = adjustForInflation({ amount: 100, startIndex: 100, endIndex: 130 });
  assert.equal(r.adjustedAmount, 130);
  assert.ok(Math.abs(r.cumulativeInflationPct - 30) < 0.0001);
});

test("inflation adjuster: zero start index throws", () => {
  assert.throws(() => adjustForInflation({ amount: 100, startIndex: 0, endIndex: 100 }));
});

// --- Real vs Nominal Value Calculator ---
test("real/nominal: nominal to real reduces value with positive inflation", () => {
  const r = convertRealNominal({ mode: "nominalToReal", amount: 1000, inflationRatePct: 5, years: 10 });
  assert.ok(r.result < 1000);
});

test("real/nominal: real to nominal increases value with positive inflation", () => {
  const r = convertRealNominal({ mode: "realToNominal", amount: 1000, inflationRatePct: 5, years: 10 });
  assert.ok(r.result > 1000);
});

test("real/nominal: invalid mode throws", () => {
  assert.throws(() => convertRealNominal({ mode: "sideways", amount: 100, inflationRatePct: 5, years: 1 }));
});

// --- Supply/Demand Elasticity Calculator ---
test("elasticity: basic midpoint-method case", () => {
  const r = calculatePriceElasticity({ initialPrice: 10, newPrice: 12, initialQuantity: 100, newQuantity: 80 });
  assert.ok(r.elasticity < 0); // normal good: price up, quantity down
  assert.equal(r.classification, "elastic");
});

test("elasticity: same price throws", () => {
  assert.throws(() => calculatePriceElasticity({ initialPrice: 10, newPrice: 10, initialQuantity: 100, newQuantity: 90 }));
});

// --- GDP Growth Rate Calculator ---
test("gdp growth: single-period case", () => {
  const r = calculateGdpGrowth({ startGdp: 1000, endGdp: 1050 });
  assert.equal(r.mode, "single-period");
  assert.equal(r.growthRatePct, 5);
});

test("gdp growth: multi-year annualized case", () => {
  const r = calculateGdpGrowth({ startGdp: 1000, endGdp: 1500, years: 5 });
  assert.equal(r.mode, "annualized");
  assert.ok(r.growthRatePct > 0 && r.growthRatePct < 15);
});

test("gdp growth: zero start throws", () => {
  assert.throws(() => calculateGdpGrowth({ startGdp: 0, endGdp: 100 }));
});

// --- Exchange Rate Converter ---
test("exchange rate: basic conversion", () => {
  const r = convertCurrency({ amount: 100, rate: 1.1 });
  assert.ok(Math.abs(r.convertedAmount - 110) < 0.001);
});

test("exchange rate: zero rate throws", () => {
  assert.throws(() => convertCurrency({ amount: 100, rate: 0 }));
});
