export function calculateBreakEven({ fixedCosts, pricePerUnit, variableCostPerUnit }) {
  if (typeof fixedCosts !== "number" || !Number.isFinite(fixedCosts) || fixedCosts < 0) {
    throw new Error("fixed costs must be a non-negative number");
  }
  if (typeof pricePerUnit !== "number" || !Number.isFinite(pricePerUnit) || pricePerUnit <= 0) {
    throw new Error("price per unit must be a positive number");
  }
  if (typeof variableCostPerUnit !== "number" || !Number.isFinite(variableCostPerUnit) || variableCostPerUnit < 0) {
    throw new Error("variable cost per unit must be a non-negative number");
  }
  const contributionMargin = pricePerUnit - variableCostPerUnit;
  if (contributionMargin <= 0) {
    throw new Error("price per unit must be greater than variable cost per unit");
  }
  const breakEvenUnits = fixedCosts / contributionMargin;
  return {
    breakEvenUnits,
    breakEvenRevenue: breakEvenUnits * pricePerUnit,
    contributionMargin,
    contributionMarginPct: (contributionMargin / pricePerUnit) * 100,
  };
}
