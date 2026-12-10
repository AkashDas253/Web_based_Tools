import assert from "node:assert/strict";
import { test } from "node:test";
import { formatCurrency } from "../js/tools/currency-formatter.js";
import { numberToWords } from "../js/tools/number-to-words-converter.js";
import { searchGlossary, RATIOS } from "../js/tools/financial-ratio-glossary.js";

// --- Currency Formatter ---
test("currency formatter: USD basic case", () => {
  const r = formatCurrency({ amount: 1234.5, currencyCode: "USD", locale: "en-US" });
  assert.equal(r, "$1,234.50");
});

test("currency formatter: invalid currency code throws", () => {
  assert.throws(() => formatCurrency({ amount: 100, currencyCode: "US" }));
});

// --- Number-to-Words Converter ---
test("number to words: whole number", () => {
  assert.equal(numberToWords(1234), "one thousand two hundred thirty-four");
});

test("number to words: with cents", () => {
  assert.equal(numberToWords(42.5), "forty-two and 50/100");
});

test("number to words: zero", () => {
  assert.equal(numberToWords(0), "zero");
});

test("number to words: negative", () => {
  assert.equal(numberToWords(-7), "negative seven");
});

test("number to words: too large throws", () => {
  assert.throws(() => numberToWords(1e16));
});

// --- Financial Ratio Glossary ---
test("glossary: empty query returns all ratios", () => {
  const r = searchGlossary("");
  assert.equal(r.length, RATIOS.length);
});

test("glossary: query filters by term or description", () => {
  const r = searchGlossary("liquidity");
  assert.ok(r.length > 0);
  assert.ok(r.every((x) => x.term.toLowerCase().includes("liquidity") || x.description.toLowerCase().includes("liquidity")));
});

test("glossary: no-match query returns empty array", () => {
  const r = searchGlossary("xyznonexistent");
  assert.equal(r.length, 0);
});
