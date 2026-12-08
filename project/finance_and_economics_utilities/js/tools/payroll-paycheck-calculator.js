const PERIODS_PER_YEAR = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
  annual: 1,
};

export function calculatePaycheck({
  grossPay,
  payFrequency,
  taxWithholdingPct = 0,
  retirementContributionPct = 0,
  healthInsurancePerPeriod = 0,
  otherDeductionsPerPeriod = 0,
}) {
  if (typeof grossPay !== "number" || !Number.isFinite(grossPay) || grossPay < 0) {
    throw new Error("gross pay must be a non-negative number");
  }
  if (!PERIODS_PER_YEAR[payFrequency]) {
    throw new Error(`pay frequency must be one of: ${Object.keys(PERIODS_PER_YEAR).join(", ")}`);
  }
  const taxPct = Number(taxWithholdingPct) || 0;
  const retirementPct = Number(retirementContributionPct) || 0;
  if (taxPct < 0 || taxPct > 100) throw new Error("tax withholding percent must be between 0 and 100");
  if (retirementPct < 0 || retirementPct > 100) throw new Error("retirement contribution percent must be between 0 and 100");
  const health = Number(healthInsurancePerPeriod) || 0;
  const other = Number(otherDeductionsPerPeriod) || 0;
  if (health < 0 || other < 0) throw new Error("fixed deductions must be non-negative");

  const taxWithheld = grossPay * (taxPct / 100);
  const retirementContribution = grossPay * (retirementPct / 100);
  const totalDeductions = taxWithheld + retirementContribution + health + other;
  const netPay = grossPay - totalDeductions;

  return {
    taxWithheld,
    retirementContribution,
    totalDeductions,
    netPay,
    annualNetPay: netPay * PERIODS_PER_YEAR[payFrequency],
  };
}
