export function calculateCapitalGainsTax({ gainAmount, holdingPeriod, shortTermRatePct, longTermRatePct }) {
  if (typeof gainAmount !== "number" || !Number.isFinite(gainAmount) || gainAmount < 0) {
    throw new Error("gain amount must be a non-negative number");
  }
  if (holdingPeriod !== "short" && holdingPeriod !== "long") {
    throw new Error('holding period must be "short" or "long"');
  }
  const rate = holdingPeriod === "short" ? shortTermRatePct : longTermRatePct;
  if (typeof rate !== "number" || !Number.isFinite(rate) || rate < 0 || rate > 100) {
    throw new Error("the applicable rate must be a number between 0 and 100");
  }

  const taxOwed = gainAmount * (rate / 100);
  return { taxOwed, rateUsedPct: rate, netGain: gainAmount - taxOwed };
}
