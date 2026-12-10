export function calculatePaybackPeriod({ initialInvestment, cashFlows, discountRatePct = 0 }) {
  if (typeof initialInvestment !== "number" || !Number.isFinite(initialInvestment) || initialInvestment <= 0) {
    throw new Error("initial investment must be a positive number");
  }
  if (!Array.isArray(cashFlows) || cashFlows.length === 0) {
    throw new Error("at least one period's cash flow is required");
  }
  for (const cf of cashFlows) {
    if (typeof cf !== "number" || !Number.isFinite(cf)) throw new Error("every cash flow must be a number");
  }
  const rate = Number(discountRatePct) || 0;
  if (rate <= -100) throw new Error("discount rate must be greater than -100");

  let cumulative = 0;
  for (let i = 0; i < cashFlows.length; i++) {
    const discounted = rate === 0 ? cashFlows[i] : cashFlows[i] / Math.pow(1 + rate / 100, i + 1);
    const previousCumulative = cumulative;
    cumulative += discounted;
    if (cumulative >= initialInvestment) {
      const remaining = initialInvestment - previousCumulative;
      const fraction = discounted !== 0 ? remaining / discounted : 0;
      return { paybackYears: i + fraction, discounted: rate !== 0 };
    }
  }
  throw new Error("the investment is not recovered within the given cash flow periods");
}
