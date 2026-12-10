import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateBudget } from "../js/tools/budget-planner.js";
import { solveSavingsGoal } from "../js/tools/savings-goal-calculator.js";
import { calculateEmergencyFund } from "../js/tools/emergency-fund-calculator.js";
import { calculateNetWorth, addSnapshot } from "../js/tools/net-worth-tracker.js";
import { splitBudget } from "../js/tools/fifty-thirty-twenty-rule-calculator.js";

// --- Budget Planner ---
test("budget planner: normal case", () => {
  const r = calculateBudget([
    { name: "Salary", type: "income", amount: 5000 },
    { name: "Rent", type: "expense", amount: 1500 },
    { name: "Food", type: "expense", amount: 500 },
  ]);
  assert.equal(r.income, 5000);
  assert.equal(r.expenses, 2000);
  assert.equal(r.balance, 3000);
});

test("budget planner: empty array", () => {
  const r = calculateBudget([]);
  assert.equal(r.income, 0);
  assert.equal(r.balance, 0);
});

test("budget planner: invalid type throws", () => {
  assert.throws(() => calculateBudget([{ name: "X", type: "bogus", amount: 1 }]));
});

test("budget planner: non-numeric amount throws", () => {
  assert.throws(() => calculateBudget([{ name: "X", type: "income", amount: "a" }]));
});

// --- Savings Goal Calculator ---
test("savings goal: solve contribution, no interest", () => {
  const r = solveSavingsGoal({ targetAmount: 1200, currentSavings: 0, months: 12 });
  assert.equal(r.mode, "contribution");
  assert.equal(r.requiredContribution, 100);
});

test("savings goal: already met", () => {
  const r = solveSavingsGoal({ targetAmount: 100, currentSavings: 200, months: 12 });
  assert.equal(r.alreadyMet, true);
});

test("savings goal: solve months, no interest", () => {
  const r = solveSavingsGoal({ targetAmount: 1200, currentSavings: 0, monthlyContribution: 100 });
  assert.equal(r.mode, "months");
  assert.equal(r.monthsNeeded, 12);
});

test("savings goal: solve contribution with interest (published-style sanity check)", () => {
  const r = solveSavingsGoal({ targetAmount: 10000, currentSavings: 0, months: 24, annualRatePct: 6 });
  assert.equal(r.mode, "contribution");
  assert.ok(r.requiredContribution > 0 && r.requiredContribution < 10000 / 24);
});

test("savings goal: negative target throws", () => {
  assert.throws(() => solveSavingsGoal({ targetAmount: -10, months: 12 }));
});

test("savings goal: neither months nor contribution throws", () => {
  assert.throws(() => solveSavingsGoal({ targetAmount: 100 }));
});

// --- Emergency Fund Calculator ---
test("emergency fund: basic case", () => {
  const r = calculateEmergencyFund({ monthlyExpenses: 2000, monthsTarget: 6, currentSavings: 3000 });
  assert.equal(r.targetAmount, 12000);
  assert.equal(r.gap, 9000);
  assert.equal(r.monthsCovered, 1.5);
});

test("emergency fund: gap is zero when already met", () => {
  const r = calculateEmergencyFund({ monthlyExpenses: 1000, monthsTarget: 3, currentSavings: 5000 });
  assert.equal(r.gap, 0);
});

test("emergency fund: negative expenses throws", () => {
  assert.throws(() => calculateEmergencyFund({ monthlyExpenses: -1 }));
});

// --- Net Worth Tracker ---
test("net worth: basic calculation", () => {
  const r = calculateNetWorth([
    { name: "Cash", type: "asset", amount: 1000 },
    { name: "Car loan", type: "liability", amount: 400 },
  ]);
  assert.equal(r.assets, 1000);
  assert.equal(r.liabilities, 400);
  assert.equal(r.netWorth, 600);
});

test("net worth: invalid type throws", () => {
  assert.throws(() => calculateNetWorth([{ name: "X", type: "bogus", amount: 1 }]));
});

test("net worth: addSnapshot sorts by date", () => {
  const h = addSnapshot([{ date: "2026-01-01", netWorth: 100 }], { date: "2025-12-01", netWorth: 50 });
  assert.equal(h[0].date, "2025-12-01");
  assert.equal(h.length, 2);
});

test("net worth: addSnapshot rejects malformed snapshot", () => {
  assert.throws(() => addSnapshot([], { date: "2026-01-01" }));
});

// --- 50/30/20 Rule Calculator ---
test("50/30/20: default ratios", () => {
  const r = splitBudget(1000);
  assert.equal(r.needs, 500);
  assert.equal(r.wants, 300);
  assert.equal(r.savings, 200);
});

test("50/30/20: custom ratios must sum to 1", () => {
  assert.throws(() => splitBudget(1000, { needs: 0.5, wants: 0.3, savings: 0.3 }));
});

test("50/30/20: negative income throws", () => {
  assert.throws(() => splitBudget(-100));
});
