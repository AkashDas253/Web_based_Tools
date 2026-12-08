import { createToolView } from "./tool-view.js";
import { calculateGdpGrowth } from "../tools/gdp-growth-rate-calculator.js";

const view = createToolView({
  id: "gdp-growth-rate-calculator",
  title: "GDP Growth Rate Calculator",
  description: "Single-period growth rate, or an annualized (CAGR-style) rate across multiple years.",
  inputs: [
    { name: "startGdp", label: "Starting GDP", type: "number" },
    { name: "endGdp", label: "Ending GDP", type: "number" },
    { name: "years", label: "Years between (1 for single-period)", type: "number", default: 1 },
  ],
  run(values) {
    if (values.startGdp === null || values.endGdp === null) return { empty: true };
    const r = calculateGdpGrowth(values);
    return `Growth rate (${r.mode}): ${r.growthRatePct.toFixed(2)}%`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
