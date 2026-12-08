// Self-contained amortization math (duplicated, not imported) per the
// suite's tool-isolation rule.
export function compareRentVsBuy({
  monthlyRent,
  homePrice,
  downPaymentPct,
  annualRatePct,
  termYears,
  annualPropertyTax = 0,
  annualHomeInsurance = 0,
  annualMaintenancePct = 1,
  annualRentIncreasePct = 3,
  annualHomeAppreciationPct = 3,
  years,
}) {
  if (typeof monthlyRent !== "number" || !Number.isFinite(monthlyRent) || monthlyRent < 0) {
    throw new Error("monthly rent must be a non-negative number");
  }
  if (typeof homePrice !== "number" || !Number.isFinite(homePrice) || homePrice <= 0) {
    throw new Error("home price must be a positive number");
  }
  const downPct = Number(downPaymentPct);
  if (!Number.isFinite(downPct) || downPct < 0 || downPct >= 100) {
    throw new Error("down payment percent must be between 0 and 100");
  }
  const n = Number(years);
  if (!Number.isFinite(n) || n <= 0 || !Number.isInteger(n)) {
    throw new Error("comparison horizon (years) must be a positive whole number");
  }

  const downPayment = homePrice * (downPct / 100);
  const principal = homePrice - downPayment;
  const termMonths = Math.round(Number(termYears) * 12);
  const r = annualRatePct / 100 / 12;
  const monthlyPI = r === 0 ? principal / termMonths : (principal * r) / (1 - Math.pow(1 + r, -termMonths));

  let totalRent = 0;
  let rent = monthlyRent;
  for (let y = 0; y < n; y++) {
    totalRent += rent * 12;
    rent *= 1 + annualRentIncreasePct / 100;
  }

  let balance = principal;
  let principalPaid = 0;
  const monthsToSimulate = Math.min(termMonths, n * 12);
  for (let m = 0; m < monthsToSimulate; m++) {
    const interest = balance * r;
    const princ = Math.min(monthlyPI - interest, balance);
    balance -= princ;
    principalPaid += princ;
  }

  const totalMortgagePayments = monthlyPI * monthsToSimulate;
  const totalPropertyTax = annualPropertyTax * n;
  const totalInsurance = annualHomeInsurance * n;
  const totalMaintenance = homePrice * (annualMaintenancePct / 100) * n;
  const totalBuyingCosts = totalMortgagePayments + totalPropertyTax + totalInsurance + totalMaintenance;

  const homeFutureValue = homePrice * Math.pow(1 + annualHomeAppreciationPct / 100, n);
  const homeAppreciationGain = homeFutureValue - homePrice;
  const equityBuilt = downPayment + principalPaid;

  const netCostOfBuying = totalBuyingCosts - homeAppreciationGain + downPayment - equityBuilt + downPayment;
  // simplifies to: totalBuyingCosts - homeAppreciationGain - principalPaid + downPayment... keep explicit form below
  const netCostOfBuyingCorrect = totalBuyingCosts - homeAppreciationGain - principalPaid;

  return {
    totalRentCost: totalRent,
    totalBuyingCosts,
    homeAppreciationGain,
    equityBuilt,
    netCostOfBuying: netCostOfBuyingCorrect,
    cheaperOption: totalRent < netCostOfBuyingCorrect ? "rent" : "buy",
  };
}
