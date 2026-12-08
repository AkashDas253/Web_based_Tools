import { createToolView } from "./tool-view.js";
import { calculateEmergencyFund } from "../tools/emergency-fund-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "emergency-fund-calculator",
  title: "Emergency Fund Calculator",
  description: "Estimate how large your emergency fund should be and how far along you are.",
  inputs: [
    { name: "monthlyExpenses", label: "Monthly essential expenses", type: "number" },
    { name: "monthsTarget", label: "Months of coverage desired", type: "number", default: 6 },
    { name: "currentSavings", label: "Current emergency savings", type: "number", default: 0 },
  ],
  run(values) {
    if (values.monthlyExpenses === null) return { empty: true };
    const result = calculateEmergencyFund(values);
    const gapLine = result.gap > 0
      ? `You need ${fmt(result.gap)} more to reach this target.`
      : "You've already reached this target.";
    return `Target fund: ${fmt(result.targetAmount)} (${result.monthsTarget} months of expenses).\nCurrent savings cover ${fmt(result.monthsCovered)} months.\n${gapLine}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
