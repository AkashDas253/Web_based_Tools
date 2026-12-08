export function calculateRefinanceBreakEven({ closingCosts, currentMonthlyPayment, newMonthlyPayment }) {
  if (typeof closingCosts !== "number" || !Number.isFinite(closingCosts) || closingCosts < 0) {
    throw new Error("closing costs must be a non-negative number");
  }
  if (typeof currentMonthlyPayment !== "number" || !Number.isFinite(currentMonthlyPayment) || currentMonthlyPayment < 0) {
    throw new Error("current monthly payment must be a non-negative number");
  }
  if (typeof newMonthlyPayment !== "number" || !Number.isFinite(newMonthlyPayment) || newMonthlyPayment < 0) {
    throw new Error("new monthly payment must be a non-negative number");
  }

  const monthlySavings = currentMonthlyPayment - newMonthlyPayment;
  if (monthlySavings <= 0) {
    return { worthwhile: false, monthlySavings };
  }

  const breakEvenMonths = closingCosts / monthlySavings;
  return { worthwhile: true, monthlySavings, breakEvenMonths };
}
