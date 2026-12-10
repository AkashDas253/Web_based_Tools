import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateAmortization } from "../js/tools/loan-amortization-calculator.js";
import { calculateMortgagePayment } from "../js/tools/mortgage-calculator.js";
import { compareDebtPayoffStrategies } from "../js/tools/debt-payoff-planner.js";
import { simulateCreditCardPayoff } from "../js/tools/credit-card-interest-calculator.js";
import { calculateRefinanceBreakEven } from "../js/tools/refinance-break-even-calculator.js";

// --- Loan/Amortization Calculator ---
test("amortization: zero-interest loan splits evenly", () => {
  const r = calculateAmortization({ principal: 1200, annualRatePct: 0, termMonths: 12 });
  assert.equal(r.monthlyPayment, 100);
  assert.equal(r.schedule.length, 12);
  assert.equal(Math.round(r.schedule[11].balance), 0);
});

test("amortization: published reference value sanity (30yr, 6%, 300000)", () => {
  const r = calculateAmortization({ principal: 300000, annualRatePct: 6, termMonths: 360 });
  assert.ok(Math.abs(r.monthlyPayment - 1798.65) < 1);
});

test("amortization: balance reaches zero at the end", () => {
  const r = calculateAmortization({ principal: 5000, annualRatePct: 5, termMonths: 24 });
  assert.ok(Math.abs(r.schedule[23].balance) < 0.01);
});

test("amortization: invalid principal throws", () => {
  assert.throws(() => calculateAmortization({ principal: 0, annualRatePct: 5, termMonths: 12 }));
});

test("amortization: non-integer term throws", () => {
  assert.throws(() => calculateAmortization({ principal: 1000, annualRatePct: 5, termMonths: 12.5 }));
});

// --- Mortgage Calculator ---
test("mortgage: basic calculation includes tax/insurance/PMI", () => {
  const r = calculateMortgagePayment({
    homePrice: 300000,
    downPayment: 60000,
    annualRatePct: 6,
    termYears: 30,
    annualPropertyTax: 3600,
    annualInsurance: 1200,
    monthlyPMI: 50,
  });
  assert.equal(r.principal, 240000);
  assert.equal(r.monthlyTax, 300);
  assert.equal(r.monthlyInsurance, 100);
  assert.equal(r.pmi, 50);
  assert.ok(r.totalMonthly > r.principalAndInterest);
});

test("mortgage: down payment >= price throws", () => {
  assert.throws(() => calculateMortgagePayment({ homePrice: 100000, downPayment: 100000, annualRatePct: 5, termYears: 30 }));
});

// --- Debt Payoff Planner ---
test("debt payoff: avalanche and snowball both finish, avalanche uses less or equal interest", () => {
  const debts = [
    { name: "Card A", balance: 2000, apr: 24, minPayment: 50 },
    { name: "Card B", balance: 500, apr: 10, minPayment: 25 },
  ];
  const r = compareDebtPayoffStrategies({ debts, extraPayment: 100 });
  assert.ok(r.avalanche.months > 0);
  assert.ok(r.snowball.months > 0);
  assert.ok(r.avalanche.totalInterest <= r.snowball.totalInterest + 0.01);
});

test("debt payoff: empty debts throws", () => {
  assert.throws(() => compareDebtPayoffStrategies({ debts: [] }));
});

test("debt payoff: zero balance debt throws", () => {
  assert.throws(() => compareDebtPayoffStrategies({ debts: [{ name: "X", balance: 0, apr: 5, minPayment: 10 }] }));
});

// --- Credit Card Interest Calculator ---
test("credit card: payment below interest throws", () => {
  assert.throws(() => simulateCreditCardPayoff({ balance: 1000, aprPct: 24, monthlyPayment: 10 }));
});

test("credit card: normal payoff completes", () => {
  const r = simulateCreditCardPayoff({ balance: 1000, aprPct: 20, monthlyPayment: 100 });
  assert.ok(r.months > 0 && r.months < 120);
  assert.ok(r.totalInterest > 0);
});

// --- Refinance Break-even Calculator ---
test("refinance: positive savings computes break-even months", () => {
  const r = calculateRefinanceBreakEven({ closingCosts: 3000, currentMonthlyPayment: 1800, newMonthlyPayment: 1700 });
  assert.equal(r.worthwhile, true);
  assert.equal(r.breakEvenMonths, 30);
});

test("refinance: no savings is not worthwhile", () => {
  const r = calculateRefinanceBreakEven({ closingCosts: 3000, currentMonthlyPayment: 1700, newMonthlyPayment: 1800 });
  assert.equal(r.worthwhile, false);
});

test("refinance: negative closing costs throws", () => {
  assert.throws(() => calculateRefinanceBreakEven({ closingCosts: -1, currentMonthlyPayment: 100, newMonthlyPayment: 90 }));
});
