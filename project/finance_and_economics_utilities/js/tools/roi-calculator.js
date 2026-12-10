export function calculateROI({ initialInvestment, finalValue, years }) {
  if (typeof initialInvestment !== "number" || !Number.isFinite(initialInvestment) || initialInvestment <= 0) {
    throw new Error("initial investment must be a positive number");
  }
  if (typeof finalValue !== "number" || !Number.isFinite(finalValue) || finalValue < 0) {
    throw new Error("final value must be a non-negative number");
  }

  const totalGainLoss = finalValue - initialInvestment;
  const roiPct = (totalGainLoss / initialInvestment) * 100;

  const result = { totalGainLoss, roiPct };

  const hasYears = years !== null && years !== undefined && years !== "";
  if (hasYears) {
    const t = Number(years);
    if (!Number.isFinite(t) || t <= 0) throw new Error("years must be a positive number");
    if (finalValue <= 0) {
      throw new Error("annualized ROI requires a positive final value");
    }
    result.annualizedRoiPct = (Math.pow(finalValue / initialInvestment, 1 / t) - 1) * 100;
  }

  return result;
}
