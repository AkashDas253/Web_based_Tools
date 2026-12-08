export function calculateCompoundInterest({
  principal,
  annualRatePct,
  compoundsPerYear = 12,
  years,
  monthlyContribution = 0,
}) {
  if (typeof principal !== "number" || !Number.isFinite(principal) || principal < 0) {
    throw new Error("principal must be a non-negative number");
  }
  if (typeof annualRatePct !== "number" || !Number.isFinite(annualRatePct)) {
    throw new Error("annual rate must be a number");
  }
  const n = Number(compoundsPerYear);
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error("compounds per year must be a positive number");
  }
  const t = Number(years);
  if (!Number.isFinite(t) || t <= 0) {
    throw new Error("years must be a positive number");
  }
  const contribution = Number(monthlyContribution) || 0;
  if (contribution < 0) throw new Error("monthly contribution must be non-negative");

  const r = annualRatePct / 100;
  const totalMonths = Math.round(t * 12);
  const monthlyRate = Math.pow(1 + r / n, n / 12) - 1;

  let balance = principal;
  let totalContributions = principal;
  for (let i = 0; i < totalMonths; i++) {
    balance = balance * (1 + monthlyRate) + contribution;
    totalContributions += contribution;
  }

  return {
    finalBalance: balance,
    totalContributions,
    totalInterest: balance - totalContributions,
  };
}
