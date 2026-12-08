export function calculateRentalYield({ propertyPrice, annualRentalIncome, annualExpenses = 0 }) {
  if (typeof propertyPrice !== "number" || !Number.isFinite(propertyPrice) || propertyPrice <= 0) {
    throw new Error("property price must be a positive number");
  }
  if (typeof annualRentalIncome !== "number" || !Number.isFinite(annualRentalIncome) || annualRentalIncome < 0) {
    throw new Error("annual rental income must be a non-negative number");
  }
  const expenses = Number(annualExpenses) || 0;
  if (expenses < 0) throw new Error("annual expenses must be non-negative");

  const grossYieldPct = (annualRentalIncome / propertyPrice) * 100;
  const netOperatingIncome = annualRentalIncome - expenses;
  const capRatePct = (netOperatingIncome / propertyPrice) * 100;

  return { grossYieldPct, netOperatingIncome, capRatePct };
}
