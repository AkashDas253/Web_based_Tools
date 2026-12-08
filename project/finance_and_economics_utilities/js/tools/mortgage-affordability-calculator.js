export function calculateAffordability({
  annualIncome,
  monthlyDebts = 0,
  downPayment = 0,
  annualRatePct,
  termYears,
  maxDTIPct = 36,
}) {
  if (typeof annualIncome !== "number" || !Number.isFinite(annualIncome) || annualIncome <= 0) {
    throw new Error("annual income must be a positive number");
  }
  const debts = Number(monthlyDebts) || 0;
  if (debts < 0) throw new Error("monthly debts must be non-negative");
  const down = Number(downPayment) || 0;
  if (down < 0) throw new Error("down payment must be non-negative");
  if (typeof annualRatePct !== "number" || !Number.isFinite(annualRatePct) || annualRatePct < 0) {
    throw new Error("annual rate must be a non-negative number");
  }
  const years = Number(termYears);
  if (!Number.isFinite(years) || years <= 0) throw new Error("loan term (years) must be a positive number");
  const dti = Number(maxDTIPct);
  if (!Number.isFinite(dti) || dti <= 0 || dti > 100) throw new Error("max DTI percent must be between 0 and 100");

  const monthlyIncome = annualIncome / 12;
  const maxMonthlyHousingPayment = monthlyIncome * (dti / 100) - debts;
  if (maxMonthlyHousingPayment <= 0) {
    throw new Error("existing debts leave no room for a housing payment at this DTI limit");
  }

  const n = Math.round(years * 12);
  const r = annualRatePct / 100 / 12;
  const maxPrincipal = r === 0
    ? maxMonthlyHousingPayment * n
    : maxMonthlyHousingPayment * (1 - Math.pow(1 + r, -n)) / r;

  return {
    maxMonthlyHousingPayment,
    maxPrincipal,
    maxHomePrice: maxPrincipal + down,
  };
}
