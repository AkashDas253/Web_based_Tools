export function simulateDollarCostAveraging({ prices, investmentPerPeriod }) {
  if (!Array.isArray(prices) || prices.length === 0) {
    throw new Error("at least one price is required");
  }
  for (const p of prices) {
    if (typeof p !== "number" || !Number.isFinite(p) || p <= 0) {
      throw new Error("every price must be a positive number");
    }
  }
  if (typeof investmentPerPeriod !== "number" || !Number.isFinite(investmentPerPeriod) || investmentPerPeriod <= 0) {
    throw new Error("investment per period must be a positive number");
  }

  let totalUnits = 0;
  let totalInvested = 0;
  for (const price of prices) {
    totalUnits += investmentPerPeriod / price;
    totalInvested += investmentPerPeriod;
  }

  const finalPrice = prices[prices.length - 1];
  const finalValue = totalUnits * finalPrice;
  const averageCost = totalInvested / totalUnits;

  return { totalUnits, totalInvested, averageCost, finalValue, gain: finalValue - totalInvested };
}
