import { createToolView } from "./tool-view.js";
import { projectRetirementSavings } from "../tools/retirement-savings-projector.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "retirement-savings-projector",
  title: "Retirement Savings Projector",
  description: "Project your retirement balance from your current age, savings and monthly contributions.",
  inputs: [
    { name: "currentAge", label: "Current age", type: "number" },
    { name: "retirementAge", label: "Planned retirement age", type: "number" },
    { name: "currentSavings", label: "Current retirement savings", type: "number", default: 0 },
    { name: "monthlyContribution", label: "Monthly contribution", type: "number", default: 0 },
    { name: "annualRatePct", label: "Expected annual return (%)", type: "number" },
  ],
  run(values) {
    if (values.currentAge === null || values.retirementAge === null || values.annualRatePct === null) {
      return { empty: true };
    }
    const r = projectRetirementSavings(values);
    return `Years to retirement: ${r.yearsToRetirement}\nProjected balance: ${fmt(r.finalBalance)}\nTotal contributions: ${fmt(r.totalContributions)}\nInvestment growth: ${fmt(r.totalGrowth)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
