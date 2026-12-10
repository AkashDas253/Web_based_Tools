import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateROI } from "../js/tools/roi-calculator.js";
import { calculateNPV, calculateIRR } from "../js/tools/npv-irr-calculator.js";

// --- ROI Calculator ---
test("roi: basic gain, no years", () => {
  const r = calculateROI({ initialInvestment: 1000, finalValue: 1250 });
  assert.equal(r.totalGainLoss, 250);
  assert.equal(r.roiPct, 25);
  assert.equal(r.annualizedRoiPct, undefined);
});

test("roi: basic loss", () => {
  const r = calculateROI({ initialInvestment: 1000, finalValue: 800 });
  assert.equal(r.totalGainLoss, -200);
  assert.equal(r.roiPct, -20);
});

test("roi: annualized over multiple years", () => {
  const r = calculateROI({ initialInvestment: 1000, finalValue: 2000, years: 10 });
  assert.ok(Math.abs(r.annualizedRoiPct - 7.177) < 0.01);
});

test("roi: zero initial investment throws", () => {
  assert.throws(() => calculateROI({ initialInvestment: 0, finalValue: 100 }));
});

test("roi: negative final value throws", () => {
  assert.throws(() => calculateROI({ initialInvestment: 100, finalValue: -1 }));
});

// --- NPV Calculator ---
test("npv: basic case, positive NPV", () => {
  const r = calculateNPV({ initialInvestment: 1000, cashFlows: [500, 500, 500], discountRatePct: 10 });
  const expected = -1000 + 500 / 1.1 + 500 / 1.1 ** 2 + 500 / 1.1 ** 3;
  assert.ok(Math.abs(r.npv - expected) < 0.01);
});

test("npv: zero discount rate sums cash flows minus investment", () => {
  const r = calculateNPV({ initialInvestment: 1000, cashFlows: [400, 400, 400], discountRatePct: 0 });
  assert.equal(r.npv, 200);
});

test("npv: empty cash flows throws", () => {
  assert.throws(() => calculateNPV({ initialInvestment: 100, cashFlows: [], discountRatePct: 5 }));
});

test("npv: non-numeric cash flow throws", () => {
  assert.throws(() => calculateNPV({ initialInvestment: 100, cashFlows: [50, "x"], discountRatePct: 5 }));
});

// --- IRR Calculator ---
test("irr: basic case matches a known reference rate", () => {
  // $1000 outlay, $500/yr for 3 years has an IRR of about 23.4%
  const r = calculateIRR({ initialInvestment: 1000, cashFlows: [500, 500, 500] });
  assert.ok(Math.abs(r.irrPct - 23.38) < 0.5);
});

test("irr: verifies against NPV at the solved rate", () => {
  const initialInvestment = 2000;
  const cashFlows = [600, 700, 800, 900];
  const r = calculateIRR({ initialInvestment, cashFlows });
  const npvAtIrr = calculateNPV({ initialInvestment, cashFlows, discountRatePct: r.irrPct });
  assert.ok(Math.abs(npvAtIrr.npv) < 0.1);
});

test("irr: all-positive cash flows (no sign change) throws", () => {
  assert.throws(() => calculateIRR({ initialInvestment: 0, cashFlows: [100, 100] }));
});
