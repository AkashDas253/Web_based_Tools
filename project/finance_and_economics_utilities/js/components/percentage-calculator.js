import { createToolView } from "./tool-view.js";
import { calculatePercentage } from "../tools/percentage-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

const view = createToolView({
  id: "percentage-calculator",
  title: "Percentage Calculator",
  description: "Three common percentage questions: what is X% of Y, what % did a value change by, and a number is X% of what?",
  inputs: [
    { name: "mode", label: "Question", type: "select", options: [
      { value: "percentOf", label: "What is Percent% of Base?" },
      { value: "percentChange", label: "What % change from Base to New?" },
      { value: "findBase", label: "New is Percent% of what Base?" },
    ], default: "percentOf" },
    { name: "percent", label: "Percent (for the first and third questions)", type: "number" },
    { name: "baseValue", label: "Base value", type: "number" },
    { name: "newValue", label: "New value (for the second and third questions)", type: "number" },
  ],
  run(values) {
    const hasAny = values.percent !== null || values.baseValue !== null || values.newValue !== null;
    if (!hasAny) return { empty: true };
    const r = calculatePercentage(values);
    const suffix = values.mode === "percentChange" ? "%" : "";
    return `Result: ${fmt(r.result)}${suffix}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
