import { createToolView } from "./tool-view.js";
import { calculateCAGR } from "../tools/cagr-calculator.js";

const view = createToolView({
  id: "cagr-calculator",
  title: "CAGR Calculator",
  description: "Compute the compound annual growth rate between a start and end value.",
  inputs: [
    { name: "startValue", label: "Start value", type: "number" },
    { name: "endValue", label: "End value", type: "number" },
    { name: "years", label: "Years", type: "number" },
  ],
  run(values) {
    if (values.startValue === null || values.endValue === null || values.years === null) {
      return { empty: true };
    }
    const r = calculateCAGR(values);
    return `CAGR: ${r.cagrPct.toFixed(2)}%`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
