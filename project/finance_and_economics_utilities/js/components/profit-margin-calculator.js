import { createToolView } from "./tool-view.js";
import { calculateProfitMargins } from "../tools/profit-margin-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "profit-margin-calculator",
  title: "Profit Margin Calculator",
  description: "Gross and net profit margins from revenue, cost of goods sold and operating expenses.",
  inputs: [
    { name: "revenue", label: "Revenue", type: "number" },
    { name: "cogs", label: "Cost of goods sold", type: "number" },
    { name: "operatingExpenses", label: "Operating expenses (optional)", type: "number", default: 0 },
  ],
  run(values) {
    if (values.revenue === null || values.cogs === null) return { empty: true };
    const r = calculateProfitMargins(values);
    return `Gross profit: ${fmt(r.grossProfit)} (${r.grossMarginPct.toFixed(2)}%)\nNet profit: ${fmt(r.netProfit)} (${r.netMarginPct.toFixed(2)}%)`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
