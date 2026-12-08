export function splitBudget(income, ratios = { needs: 0.5, wants: 0.3, savings: 0.2 }) {
  if (typeof income !== "number" || !Number.isFinite(income) || income < 0) {
    throw new Error("income must be a non-negative number");
  }
  const sum = (ratios.needs || 0) + (ratios.wants || 0) + (ratios.savings || 0);
  if (Math.abs(sum - 1) > 0.0001) {
    throw new Error("ratios must add up to 1 (100%)");
  }
  return {
    needs: income * ratios.needs,
    wants: income * ratios.wants,
    savings: income * ratios.savings,
  };
}
