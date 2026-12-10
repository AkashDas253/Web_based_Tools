import assert from "node:assert/strict";
import { test } from "node:test";
import { compareRentVsBuy } from "../js/tools/rent-vs-buy-calculator.js";
import { calculateAffordability } from "../js/tools/mortgage-affordability-calculator.js";
import { calculateRentalYield } from "../js/tools/rental-yield-calculator.js";
import { calculatePropertyAppreciation } from "../js/tools/property-appreciation-calculator.js";

test("rent vs buy: returns both totals and a recommendation", () => {
  const r = compareRentVsBuy({
    monthlyRent: 2000, homePrice: 400000, downPaymentPct: 20, annualRatePct: 6, termYears: 30, years: 10,
    annualPropertyTax: 4000, annualHomeInsurance: 1200, annualMaintenancePct: 1, annualRentIncreasePct: 3, annualHomeAppreciationPct: 3,
  });
  assert.ok(r.totalRentCost > 0);
  assert.ok(["rent", "buy"].includes(r.cheaperOption));
});

test("rent vs buy: invalid down payment percent throws", () => {
  assert.throws(() => compareRentVsBuy({ monthlyRent: 1000, homePrice: 100000, downPaymentPct: 150, annualRatePct: 5, termYears: 30, years: 5 }));
});

test("mortgage affordability: basic case", () => {
  const r = calculateAffordability({ annualIncome: 120000, monthlyDebts: 500, downPayment: 40000, annualRatePct: 6, termYears: 30, maxDTIPct: 36 });
  assert.ok(r.maxHomePrice > 40000);
  assert.ok(r.maxMonthlyHousingPayment > 0);
});

test("mortgage affordability: debts exceeding DTI room throws", () => {
  assert.throws(() => calculateAffordability({ annualIncome: 20000, monthlyDebts: 2000, annualRatePct: 6, termYears: 30 }));
});

test("rental yield: basic case", () => {
  const r = calculateRentalYield({ propertyPrice: 200000, annualRentalIncome: 18000, annualExpenses: 4000 });
  assert.equal(r.grossYieldPct, 9);
  assert.ok(Math.abs(r.capRatePct - 7) < 0.0001);
});

test("rental yield: zero property price throws", () => {
  assert.throws(() => calculateRentalYield({ propertyPrice: 0, annualRentalIncome: 1000 }));
});

test("property appreciation: basic case", () => {
  const r = calculatePropertyAppreciation({ currentValue: 100000, annualAppreciationPct: 5, years: 10 });
  assert.ok(Math.abs(r.futureValue - 162889.46) < 1);
});

test("property appreciation: zero years throws", () => {
  assert.throws(() => calculatePropertyAppreciation({ currentValue: 100000, annualAppreciationPct: 5, years: 0 }));
});
