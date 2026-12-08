import { createToolView } from "./tool-view.js";
import { estimateBendPointBenefit } from "../tools/social-security-estimator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "social-security-estimator",
  title: "Social Security / Pension Benefit Estimator",
  description: "A configurable bend-point benefit estimate, modeled on the US Social Security PIA formula. Defaults are approximate US figures — edit the bend points and rates to approximate another country's pension formula.",
  inputs: [
    { name: "averageMonthlyEarnings", label: "Average monthly earnings", type: "number" },
    { name: "bend1", label: "First bend point", type: "number", default: 1226 },
    { name: "bend2", label: "Second bend point", type: "number", default: 7391 },
    { name: "rate1Pct", label: "Rate below first bend point (%)", type: "number", default: 90 },
    { name: "rate2Pct", label: "Rate between bend points (%)", type: "number", default: 32 },
    { name: "rate3Pct", label: "Rate above second bend point (%)", type: "number", default: 15 },
  ],
  run(values) {
    if (values.averageMonthlyEarnings === null) return { empty: true };
    const r = estimateBendPointBenefit(values);
    return `Estimated monthly benefit: ${fmt(r.monthlyBenefit)}\nEstimated annual benefit: ${fmt(r.annualBenefit)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
