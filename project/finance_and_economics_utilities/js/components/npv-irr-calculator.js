import { createToolView } from "./tool-view.js";
import { calculateNPV, calculateIRR } from "../tools/npv-irr-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function parseCashFlows(text) {
  return String(text)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map(Number);
}

const view = createToolView({
  id: "npv-irr-calculator",
  title: "NPV / IRR Calculator",
  description: "Net present value and internal rate of return for an initial investment plus a series of future cash flows (one per period, comma or newline separated).",
  inputs: [
    { name: "initialInvestment", label: "Initial investment (outflow at time 0)", type: "number" },
    { name: "cashFlows", label: "Future cash flows, one per period (comma or newline separated)", type: "textarea" },
    { name: "discountRatePct", label: "Discount rate (%) — used for NPV", type: "number" },
  ],
  run(values) {
    if (values.initialInvestment === null || !values.cashFlows || values.discountRatePct === null) {
      return { empty: true };
    }
    const cashFlows = parseCashFlows(values.cashFlows);
    const npvResult = calculateNPV({ initialInvestment: values.initialInvestment, cashFlows, discountRatePct: values.discountRatePct });

    let irrLine;
    try {
      const irrResult = calculateIRR({ initialInvestment: values.initialInvestment, cashFlows });
      irrLine = `IRR: ${irrResult.irrPct.toFixed(2)}%`;
    } catch (err) {
      irrLine = `IRR: could not be determined (${err.message})`;
    }

    return `NPV at ${values.discountRatePct}%: ${fmt(npvResult.npv)}\n${irrLine}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
