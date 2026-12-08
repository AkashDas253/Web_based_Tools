export function calculateEmergencyFund({ monthlyExpenses, monthsTarget = 6, currentSavings = 0 }) {
  if (typeof monthlyExpenses !== "number" || !Number.isFinite(monthlyExpenses) || monthlyExpenses < 0) {
    throw new Error("monthly expenses must be a non-negative number");
  }
  const months = Number(monthsTarget);
  if (!Number.isFinite(months) || months <= 0) {
    throw new Error("months target must be a positive number");
  }
  const current = Number(currentSavings) || 0;
  if (current < 0) throw new Error("current savings must be a non-negative number");

  const targetAmount = monthlyExpenses * months;
  const gap = Math.max(0, targetAmount - current);
  const monthsCovered = monthlyExpenses > 0 ? current / monthlyExpenses : 0;

  return { targetAmount, gap, monthsCovered, monthsTarget: months };
}
