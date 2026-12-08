// Models a configurable bend-point benefit formula (the structure used by
// US Social Security's Primary Insurance Amount calculation). Bend points
// and rates are editable so the shape can approximate other pension
// formulas, but defaults and labeling assume the US-style formula.
export function estimateBendPointBenefit({
  averageMonthlyEarnings,
  bend1,
  bend2,
  rate1Pct = 90,
  rate2Pct = 32,
  rate3Pct = 15,
}) {
  if (typeof averageMonthlyEarnings !== "number" || !Number.isFinite(averageMonthlyEarnings) || averageMonthlyEarnings < 0) {
    throw new Error("average monthly earnings must be a non-negative number");
  }
  const b1 = Number(bend1);
  const b2 = Number(bend2);
  if (!Number.isFinite(b1) || b1 < 0) throw new Error("first bend point must be a non-negative number");
  if (!Number.isFinite(b2) || b2 < b1) throw new Error("second bend point must be a number greater than or equal to the first");

  const tier1 = Math.min(averageMonthlyEarnings, b1);
  const tier2 = Math.max(0, Math.min(averageMonthlyEarnings, b2) - b1);
  const tier3 = Math.max(0, averageMonthlyEarnings - b2);

  const monthlyBenefit =
    tier1 * (rate1Pct / 100) + tier2 * (rate2Pct / 100) + tier3 * (rate3Pct / 100);

  return { monthlyBenefit, annualBenefit: monthlyBenefit * 12 };
}
