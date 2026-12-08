import { createToolView } from "./tool-view.js";
import { solveSavingsGoal } from "../tools/savings-goal-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "savings-goal-calculator",
  title: "Savings Goal Calculator",
  description: "Enter a target amount and either a timeframe or a monthly contribution to solve for the other.",
  inputs: [
    { name: "targetAmount", label: "Target amount", type: "number" },
    { name: "currentSavings", label: "Current savings", type: "number", default: 0 },
    { name: "months", label: "Timeframe (months) — leave blank to solve for this", type: "number" },
    { name: "monthlyContribution", label: "Monthly contribution — leave blank to solve for this", type: "number" },
    { name: "annualRatePct", label: "Expected annual interest rate (%, optional)", type: "number", default: 0 },
  ],
  run(values) {
    if (values.targetAmount === null) return { empty: true };
    const result = solveSavingsGoal(values);
    if (result.alreadyMet) {
      return "You've already reached this goal with your current savings.";
    }
    if (result.mode === "contribution") {
      return `You need to save ${fmt(result.requiredContribution)} per month for ${result.months} months to reach your goal.`;
    }
    return `At this contribution rate, you'll reach your goal in ${fmt(result.monthsNeeded)} months (~${fmt(result.monthsNeeded / 12)} years).`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
