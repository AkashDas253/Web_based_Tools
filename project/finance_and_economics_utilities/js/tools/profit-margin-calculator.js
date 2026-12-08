export function calculateProfitMargins({ revenue, cogs, operatingExpenses = 0 }) {
  if (typeof revenue !== "number" || !Number.isFinite(revenue) || revenue <= 0) {
    throw new Error("revenue must be a positive number");
  }
  if (typeof cogs !== "number" || !Number.isFinite(cogs) || cogs < 0) {
    throw new Error("cost of goods sold must be a non-negative number");
  }
  const opEx = Number(operatingExpenses) || 0;
  if (opEx < 0) throw new Error("operating expenses must be non-negative");

  const grossProfit = revenue - cogs;
  const netProfit = grossProfit - opEx;

  return {
    grossProfit,
    grossMarginPct: (grossProfit / revenue) * 100,
    netProfit,
    netMarginPct: (netProfit / revenue) * 100,
  };
}
