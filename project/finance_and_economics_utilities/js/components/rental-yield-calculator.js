import { createToolView } from "./tool-view.js";
import { calculateRentalYield } from "../tools/rental-yield-calculator.js";

const view = createToolView({
  id: "rental-yield-calculator",
  title: "Rental Yield / Cap Rate Calculator",
  description: "Gross yield and net operating cap rate for a rental property.",
  inputs: [
    { name: "propertyPrice", label: "Property price", type: "number" },
    { name: "annualRentalIncome", label: "Annual rental income", type: "number" },
    { name: "annualExpenses", label: "Annual operating expenses (optional)", type: "number", default: 0 },
  ],
  run(values) {
    if (values.propertyPrice === null || values.annualRentalIncome === null) return { empty: true };
    const r = calculateRentalYield(values);
    return `Gross yield: ${r.grossYieldPct.toFixed(2)}%\nCap rate (net of expenses): ${r.capRatePct.toFixed(2)}%`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
