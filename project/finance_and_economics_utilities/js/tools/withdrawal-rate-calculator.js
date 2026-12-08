export function solveWithdrawalRate({ savings, withdrawalRatePct = 4, desiredAnnualIncome }) {
  const rate = Number(withdrawalRatePct);
  if (!Number.isFinite(rate) || rate <= 0) throw new Error("withdrawal rate must be a positive number");

  const hasSavings = savings !== null && savings !== undefined && savings !== "";
  const hasIncome = desiredAnnualIncome !== null && desiredAnnualIncome !== undefined && desiredAnnualIncome !== "";
  if (hasSavings === hasIncome) {
    throw new Error("provide exactly one of savings or desired annual income, leaving the other blank");
  }

  if (hasSavings) {
    const s = Number(savings);
    if (!Number.isFinite(s) || s < 0) throw new Error("savings must be a non-negative number");
    const annualWithdrawal = s * (rate / 100);
    return { mode: "withdrawal", annualWithdrawal, monthlyWithdrawal: annualWithdrawal / 12 };
  }

  const income = Number(desiredAnnualIncome);
  if (!Number.isFinite(income) || income < 0) throw new Error("desired annual income must be a non-negative number");
  const requiredSavings = income / (rate / 100);
  return { mode: "savings", requiredSavings };
}
