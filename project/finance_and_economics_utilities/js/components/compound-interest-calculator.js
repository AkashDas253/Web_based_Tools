import { createToolView } from "./tool-view.js";
import { calculateCompoundInterest } from "../tools/compound-interest-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "compound-interest-calculator",
  title: "Compound Interest Calculator",
  description: "Project how an investment grows with compounding and optional monthly contributions.",
  inputs: [
    { name: "principal", label: "Starting principal", type: "number", default: 0 },
    { name: "annualRatePct", label: "Annual interest rate (%)", type: "number" },
    { name: "compoundsPerYear", label: "Compounds per year", type: "number", default: 12 },
    { name: "years", label: "Years", type: "number" },
    { name: "monthlyContribution", label: "Monthly contribution (optional)", type: "number", default: 0 },
  ],
  run(values) {
    if (values.annualRatePct === null || values.years === null) return { empty: true };
    const r = calculateCompoundInterest(values);
    return `Final balance: ${fmt(r.finalBalance)}\nTotal contributions: ${fmt(r.totalContributions)}\nTotal interest earned: ${fmt(r.totalInterest)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
