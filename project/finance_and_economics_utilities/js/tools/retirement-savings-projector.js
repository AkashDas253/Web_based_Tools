export function projectRetirementSavings({
  currentAge,
  retirementAge,
  currentSavings = 0,
  monthlyContribution = 0,
  annualRatePct,
}) {
  const age = Number(currentAge);
  const retireAge = Number(retirementAge);
  if (!Number.isFinite(age) || age < 0) throw new Error("current age must be a non-negative number");
  if (!Number.isFinite(retireAge) || retireAge <= age) throw new Error("retirement age must be greater than current age");
  const savings = Number(currentSavings) || 0;
  if (savings < 0) throw new Error("current savings must be non-negative");
  const contribution = Number(monthlyContribution) || 0;
  if (contribution < 0) throw new Error("monthly contribution must be non-negative");
  if (typeof annualRatePct !== "number" || !Number.isFinite(annualRatePct)) {
    throw new Error("annual rate must be a number");
  }

  const months = Math.round((retireAge - age) * 12);
  const monthlyRate = annualRatePct / 100 / 12;
  let balance = savings;
  let totalContributions = savings;
  for (let i = 0; i < months; i++) {
    balance = balance * (1 + monthlyRate) + contribution;
    totalContributions += contribution;
  }

  return {
    yearsToRetirement: retireAge - age,
    finalBalance: balance,
    totalContributions,
    totalGrowth: balance - totalContributions,
  };
}
