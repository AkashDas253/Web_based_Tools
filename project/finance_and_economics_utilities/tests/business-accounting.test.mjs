import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateBreakEven } from "../js/tools/break-even-calculator.js";
import { calculateProfitMargins } from "../js/tools/profit-margin-calculator.js";
import { calculateInvoiceTotal } from "../js/tools/invoice-quote-generator.js";
import { calculateDepreciationSchedule } from "../js/tools/depreciation-calculator.js";
import { convertMarkupMargin } from "../js/tools/markup-margin-converter.js";

// --- Break-even Analysis Calculator ---
test("break-even: basic case", () => {
  const r = calculateBreakEven({ fixedCosts: 10000, pricePerUnit: 50, variableCostPerUnit: 30 });
  assert.equal(r.breakEvenUnits, 500);
  assert.equal(r.breakEvenRevenue, 25000);
});

test("break-even: price not greater than variable cost throws", () => {
  assert.throws(() => calculateBreakEven({ fixedCosts: 1000, pricePerUnit: 10, variableCostPerUnit: 10 }));
});

// --- Profit Margin Calculator ---
test("profit margin: basic case", () => {
  const r = calculateProfitMargins({ revenue: 100000, cogs: 60000, operatingExpenses: 20000 });
  assert.equal(r.grossProfit, 40000);
  assert.equal(r.grossMarginPct, 40);
  assert.equal(r.netProfit, 20000);
  assert.equal(r.netMarginPct, 20);
});

test("profit margin: zero revenue throws", () => {
  assert.throws(() => calculateProfitMargins({ revenue: 0, cogs: 100 }));
});

// --- Invoice/Quote Generator ---
test("invoice total: basic case with tax", () => {
  const r = calculateInvoiceTotal([
    { description: "Widget", quantity: 2, unitPrice: 50 },
    { description: "Service", quantity: 1, unitPrice: 100 },
  ], 10);
  assert.equal(r.subtotal, 200);
  assert.equal(r.taxAmount, 20);
  assert.equal(r.total, 220);
});

test("invoice total: empty line items throws", () => {
  assert.throws(() => calculateInvoiceTotal([], 0));
});

test("invoice total: negative quantity throws", () => {
  assert.throws(() => calculateInvoiceTotal([{ description: "X", quantity: -1, unitPrice: 10 }]));
});

// --- Depreciation Calculator ---
test("depreciation: straight-line basic case", () => {
  const r = calculateDepreciationSchedule({ assetCost: 10000, salvageValue: 1000, usefulLifeYears: 3, method: "straight-line" });
  assert.equal(r.schedule.length, 3);
  assert.ok(Math.abs(r.schedule[0].depreciation - 3000) < 0.01);
  assert.ok(Math.abs(r.schedule[2].bookValue - 1000) < 0.01);
});

test("depreciation: declining-balance never drops below salvage", () => {
  const r = calculateDepreciationSchedule({ assetCost: 10000, salvageValue: 2000, usefulLifeYears: 5, method: "declining-balance", decliningRatePct: 200 });
  assert.ok(r.schedule.every((s) => s.bookValue >= 1999.99));
});

test("depreciation: salvage >= cost throws", () => {
  assert.throws(() => calculateDepreciationSchedule({ assetCost: 1000, salvageValue: 1000, usefulLifeYears: 5 }));
});

// --- Markup vs Margin Converter ---
test("markup to margin: basic case", () => {
  const r = convertMarkupMargin({ mode: "markup", valuePct: 50 });
  assert.ok(Math.abs(r.marginPct - 33.333) < 0.01);
});

test("margin to markup: basic case", () => {
  const r = convertMarkupMargin({ mode: "margin", valuePct: 25 });
  assert.ok(Math.abs(r.markupPct - 33.333) < 0.01);
});

test("margin to markup: margin of 100 or more throws", () => {
  assert.throws(() => convertMarkupMargin({ mode: "margin", valuePct: 100 }));
});
