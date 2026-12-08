import { createToolView } from "./tool-view.js";
import { calculateRefinanceBreakEven } from "../tools/refinance-break-even-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "refinance-break-even-calculator",
  title: "Refinance Break-even Calculator",
  description: "Find out how many months it takes to recoup refinance closing costs through lower monthly payments.",
  inputs: [
    { name: "closingCosts", label: "Closing costs", type: "number" },
    { name: "currentMonthlyPayment", label: "Current monthly payment", type: "number" },
    { name: "newMonthlyPayment", label: "New monthly payment", type: "number" },
  ],
  run(values) {
    if (values.closingCosts === null || values.currentMonthlyPayment === null || values.newMonthlyPayment === null) {
      return { empty: true };
    }
    const r = calculateRefinanceBreakEven(values);
    if (!r.worthwhile) {
      return "The new payment is not lower than your current payment, so refinancing would not pay for itself here.";
    }
    return `Monthly savings: ${fmt(r.monthlySavings)}\nBreak-even point: ${fmt(r.breakEvenMonths)} months`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
