export function calculateBracketTax({ income, brackets }) {
  if (typeof income !== "number" || !Number.isFinite(income) || income < 0) {
    throw new Error("income must be a non-negative number");
  }
  if (!Array.isArray(brackets) || brackets.length === 0) {
    throw new Error("at least one bracket is required");
  }
  for (const b of brackets) {
    if (!b || typeof b.rate !== "number" || !Number.isFinite(b.rate) || b.rate < 0 || b.rate > 100) {
      throw new Error("each bracket needs a rate between 0 and 100");
    }
    if (b.upTo !== null && (typeof b.upTo !== "number" || !Number.isFinite(b.upTo) || b.upTo <= 0)) {
      throw new Error("each bracket's upTo must be a positive number or null for the top bracket");
    }
  }
  const last = brackets[brackets.length - 1];
  if (last.upTo !== null) {
    throw new Error("the final bracket must be open-ended (upTo: null) to cover all income levels");
  }
  for (let i = 1; i < brackets.length; i++) {
    const prevCap = brackets[i - 1].upTo;
    const thisCap = brackets[i].upTo;
    if (prevCap === null || (thisCap !== null && thisCap <= prevCap)) {
      throw new Error("brackets must be listed in strictly ascending order of upTo");
    }
  }

  let tax = 0;
  let previousCap = 0;
  let marginalRatePct = brackets[0].rate;
  for (const bracket of brackets) {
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
  return { taxOwed: tax, effectiveRatePct, marginalRatePct };
}
