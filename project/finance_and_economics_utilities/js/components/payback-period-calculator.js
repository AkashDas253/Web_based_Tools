import { createToolView } from "./tool-view.js";
import { calculatePaybackPeriod } from "../tools/payback-period-calculator.js";

function parseCashFlows(text) {
  return String(text)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map(Number);
}

const view = createToolView({
  id: "payback-period-calculator",
  title: "Payback Period Calculator",
  description: "Years needed for a cash flow series to recover an initial investment. Add a discount rate for a discounted payback period.",
  inputs: [
    { name: "initialInvestment", label: "Initial investment", type: "number" },
    { name: "cashFlows", label: "Future cash flows, one per period (comma or newline separated)", type: "textarea" },
    { name: "discountRatePct", label: "Discount rate (%, optional — 0 for simple payback)", type: "number", default: 0 },
  ],
  run(values) {
    if (values.initialInvestment === null || !values.cashFlows) return { empty: true };
    const cashFlows = parseCashFlows(values.cashFlows);
    const r = calculatePaybackPeriod({ initialInvestment: values.initialInvestment, cashFlows, discountRatePct: values.discountRatePct });
    const label = r.discounted ? "Discounted payback period" : "Payback period";
    return `${label}: ${r.paybackYears.toFixed(2)} years`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
