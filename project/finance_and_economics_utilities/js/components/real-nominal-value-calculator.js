import { createToolView } from "./tool-view.js";
import { convertRealNominal } from "../tools/real-nominal-value-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "real-nominal-value-calculator",
  title: "Real vs Nominal Value Calculator",
  description: "Converts between a nominal (future-dollar) amount and its real (inflation-adjusted) value, given a steady inflation rate.",
  inputs: [
    { name: "mode", label: "Convert", type: "select", options: [
      { value: "nominalToReal", label: "Nominal \u2192 Real" },
      { value: "realToNominal", label: "Real \u2192 Nominal" },
    ], default: "nominalToReal" },
    { name: "amount", label: "Amount", type: "number" },
    { name: "inflationRatePct", label: "Annual inflation rate (%)", type: "number" },
    { name: "years", label: "Years", type: "number" },
  ],
  run(values) {
    if (values.amount === null || values.inflationRatePct === null || values.years === null) return { empty: true };
    const r = convertRealNominal(values);
    return `Result: ${fmt(r.result)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
