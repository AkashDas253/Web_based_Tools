import assert from "node:assert/strict";
import { test } from "node:test";
import { projectRetirementSavings } from "../js/tools/retirement-savings-projector.js";
import { calculateRetirementContribution } from "../js/tools/retirement-contribution-calculator.js";
import { solveWithdrawalRate } from "../js/tools/withdrawal-rate-calculator.js";
import { estimateBendPointBenefit } from "../js/tools/social-security-estimator.js";

// --- Retirement Savings Projector ---
test("retirement projector: grows with contributions and rate", () => {
  const r = projectRetirementSavings({ currentAge: 30, retirementAge: 65, currentSavings: 10000, monthlyContribution: 200, annualRatePct: 6 });
  assert.equal(r.yearsToRetirement, 35);
  assert.ok(r.finalBalance > r.totalContributions);
});

test("retirement projector: retirement age before current age throws", () => {
  assert.throws(() => projectRetirementSavings({ currentAge: 40, retirementAge: 30, annualRatePct: 5 }));
});

test("retirement projector: zero rate still accumulates principal", () => {
  const r = projectRetirementSavings({ currentAge: 20, retirementAge: 21, currentSavings: 0, monthlyContribution: 100, annualRatePct: 0 });
  assert.ok(Math.abs(r.finalBalance - 1200) < 0.01);
});

// --- 401(k)/IRA Contribution Calculator ---
test("retirement contribution: basic case with employer match", () => {
  const r = calculateRetirementContribution({ annualIncome: 100000, contributionPct: 10, employerMatchPct: 50, employerMatchCapPct: 6 });
  assert.equal(r.employeeContribution, 10000);
  assert.equal(r.employerMatch, 3000); // 50% of the first 6% of income ($6000)
  assert.equal(r.cappedByLimit, false);
});

test("retirement contribution: capped by annual limit", () => {
  const r = calculateRetirementContribution({ annualIncome: 300000, contributionPct: 20, annualContributionLimit: 24500 });
  assert.equal(r.employeeContribution, 24500);
  assert.equal(r.cappedByLimit, true);
});

test("retirement contribution: negative income throws", () => {
  assert.throws(() => calculateRetirementContribution({ annualIncome: -1, contributionPct: 5 }));
});

// --- Withdrawal Rate Calculator ---
test("withdrawal rate: solve annual withdrawal from savings", () => {
  const r = solveWithdrawalRate({ savings: 1000000, withdrawalRatePct: 4 });
  assert.equal(r.mode, "withdrawal");
  assert.equal(r.annualWithdrawal, 40000);
});

test("withdrawal rate: solve required savings from desired income", () => {
  const r = solveWithdrawalRate({ desiredAnnualIncome: 40000, withdrawalRatePct: 4 });
  assert.equal(r.mode, "savings");
  assert.equal(r.requiredSavings, 1000000);
});

test("withdrawal rate: both or neither provided throws", () => {
  assert.throws(() => solveWithdrawalRate({ savings: 100, desiredAnnualIncome: 100 }));
  assert.throws(() => solveWithdrawalRate({}));
});

// --- Social Security / Pension Benefit Estimator ---
test("bend-point benefit: basic three-tier case", () => {
  const r = estimateBendPointBenefit({ averageMonthlyEarnings: 5000, bend1: 1226, bend2: 7391 });
  // tier1: 1226*0.9=1103.4, tier2: (5000-1226)*0.32=1207.68
  assert.ok(Math.abs(r.monthlyBenefit - (1103.4 + 1207.68)) < 0.01);
});

test("bend-point benefit: earnings above both bend points uses all three tiers", () => {
  const r = estimateBendPointBenefit({ averageMonthlyEarnings: 10000, bend1: 1000, bend2: 5000 });
  const expected = 1000 * 0.9 + 4000 * 0.32 + 5000 * 0.15;
  assert.ok(Math.abs(r.monthlyBenefit - expected) < 0.01);
});

test("bend-point benefit: bend2 less than bend1 throws", () => {
  assert.throws(() => estimateBendPointBenefit({ averageMonthlyEarnings: 1000, bend1: 5000, bend2: 1000 }));
});
