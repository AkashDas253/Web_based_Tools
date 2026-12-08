// Self-contained: does not import loan-amortization-calculator.js, so this
// tool stays independent per the suite's tool-isolation rule.
export function calculateMortgagePayment({
  homePrice,
  downPayment = 0,
  annualRatePct,
  termYears,
  annualPropertyTax = 0,
  annualInsurance = 0,
  monthlyPMI = 0,
}) {
  if (typeof homePrice !== "number" || !Number.isFinite(homePrice) || homePrice <= 0) {
    throw new Error("home price must be a positive number");
  }
  const down = Number(downPayment) || 0;
  if (down < 0 || down >= homePrice) {
    throw new Error("down payment must be non-negative and less than the home price");
  }
  if (typeof annualRatePct !== "number" || !Number.isFinite(annualRatePct) || annualRatePct < 0) {
    throw new Error("annual rate must be a non-negative number");
  }
  const years = Number(termYears);
  if (!Number.isFinite(years) || years <= 0) {
    throw new Error("loan term (years) must be a positive number");
  }

  const principal = homePrice - down;
  const n = Math.round(years * 12);
  const r = annualRatePct / 100 / 12;
  const principalAndInterest = r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
  const totalInterest = principalAndInterest * n - principal;

  const monthlyTax = (Number(annualPropertyTax) || 0) / 12;
  const monthlyInsurance = (Number(annualInsurance) || 0) / 12;
  const pmi = Number(monthlyPMI) || 0;

  const totalMonthly = principalAndInterest + monthlyTax + monthlyInsurance + pmi;

  return {
    principal,
    principalAndInterest,
    monthlyTax,
    monthlyInsurance,
    pmi,
    totalMonthly,
    totalInterest,
  };
}
