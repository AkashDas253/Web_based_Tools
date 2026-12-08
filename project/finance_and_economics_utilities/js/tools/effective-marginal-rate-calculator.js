// Self-contained: duplicates the bracket-tax math from
// income-tax-bracket-calculator.js rather than importing it, so this tool
// stays independent per the suite's tool-isolation rule.
export function compareEffectiveAndMarginal({ income, brackets }) {
  if (typeof income !== "number" || !Number.isFinite(income) || income < 0) {
    throw new Error("income must be a non-negative number");
  }
  if (!Array.isArray(brackets) || brackets.length === 0) {
    throw new Error("at least one bracket is required");
  }
  const last = brackets[brackets.length - 1];
  if (!last || last.upTo !== null) {
    throw new Error("the final bracket must be open-ended (upTo: null) to cover all income levels");
  }

  let tax = 0;
  let previousCap = 0;
  let marginalRatePct = brackets[0].rate;
  for (const bracket of brackets) {
    if (typeof bracket.rate !== "number" || !Number.isFinite(bracket.rate)) {
      throw new Error("each bracket needs a numeric rate");
    }
    const cap = bracket.upTo === null ? Infinity : bracket.upTo;
    if (income > previousCap) {
      const taxableInBracket = Math.min(income, cap) - previousCap;
      tax += taxableInBracket * (bracket.rate / 100);
      marginalRatePct = bracket.rate;
    }
    previousCap = cap;
    if (income <= cap) break;
  }

  const effectiveRatePct = income > 0 ? (tax / income) * 100 : 0;
  return {
    taxOwed: tax,
    effectiveRatePct,
    marginalRatePct,
    gapPct: marginalRatePct - effectiveRatePct,
  };
}
