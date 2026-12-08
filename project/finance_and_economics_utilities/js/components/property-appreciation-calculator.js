import { createToolView } from "./tool-view.js";
import { calculatePropertyAppreciation } from "../tools/property-appreciation-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "property-appreciation-calculator",
  title: "Property Appreciation Calculator",
  description: "Project a property's future value at a steady annual appreciation rate.",
  inputs: [
    { name: "currentValue", label: "Current property value", type: "number" },
    { name: "annualAppreciationPct", label: "Annual appreciation rate (%)", type: "number" },
    { name: "years", label: "Years", type: "number" },
  ],
  run(values) {
    if (values.currentValue === null || values.annualAppreciationPct === null || values.years === null) return { empty: true };
    const r = calculatePropertyAppreciation(values);
    return `Projected future value: ${fmt(r.futureValue)}\nTotal appreciation: ${fmt(r.totalAppreciation)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
