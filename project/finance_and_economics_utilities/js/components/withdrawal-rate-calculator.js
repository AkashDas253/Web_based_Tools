import { createToolView } from "./tool-view.js";
import { solveWithdrawalRate } from "../tools/withdrawal-rate-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "withdrawal-rate-calculator",
  title: "Withdrawal Rate (4% Rule) Calculator",
  description: "Enter your savings to see a safe annual withdrawal, or your desired income to see the savings needed, at a chosen withdrawal rate.",
  inputs: [
    { name: "withdrawalRatePct", label: "Withdrawal rate (%)", type: "number", default: 4 },
    { name: "savings", label: "Retirement savings — leave blank to solve for this", type: "number" },
    { name: "desiredAnnualIncome", label: "Desired annual income — leave blank to solve for this", type: "number" },
  ],
  run(values) {
    const hasSavings = values.savings !== null;
    const hasIncome = values.desiredAnnualIncome !== null;
    if (!hasSavings && !hasIncome) return { empty: true };
    const r = solveWithdrawalRate(values);
    if (r.mode === "withdrawal") {
      return `Safe annual withdrawal: ${fmt(r.annualWithdrawal)}\nMonthly: ${fmt(r.monthlyWithdrawal)}`;
    }
    return `Savings needed: ${fmt(r.requiredSavings)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
