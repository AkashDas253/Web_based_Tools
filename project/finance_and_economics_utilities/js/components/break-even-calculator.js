import { createToolView } from "./tool-view.js";
import { calculateBreakEven } from "../tools/break-even-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "break-even-calculator",
  title: "Break-even Analysis Calculator",
  description: "Find the sales volume needed to cover fixed and variable costs.",
  inputs: [
    { name: "fixedCosts", label: "Fixed costs", type: "number" },
    { name: "pricePerUnit", label: "Price per unit", type: "number" },
    { name: "variableCostPerUnit", label: "Variable cost per unit", type: "number" },
  ],
  run(values) {
    if (values.fixedCosts === null || values.pricePerUnit === null || values.variableCostPerUnit === null) return { empty: true };
    const r = calculateBreakEven(values);
    return `Break-even units: ${fmt(r.breakEvenUnits)}\nBreak-even revenue: ${fmt(r.breakEvenRevenue)}\nContribution margin per unit: ${fmt(r.contributionMargin)} (${r.contributionMarginPct.toFixed(1)}%)`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
