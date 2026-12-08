import { createToolView } from "./tool-view.js";
import { solveRuleOf72 } from "../tools/rule-of-72-calculator.js";

const view = createToolView({
  id: "rule-of-72-calculator",
  title: "Rule of 72 Estimator",
  description: "Fill in either the rate or the number of years to estimate the other using the Rule of 72.",
  inputs: [
    { name: "ratePct", label: "Annual rate of return (%) — leave blank to solve for this", type: "number" },
    { name: "years", label: "Years to double — leave blank to solve for this", type: "number" },
  ],
  run(values) {
    const hasRate = values.ratePct !== null;
    const hasYears = values.years !== null;
    if (!hasRate && !hasYears) return { empty: true };
    const r = solveRuleOf72(values);
    if (r.mode === "years") {
      return `At ${values.ratePct}% per year, your money doubles in approximately ${r.years.toFixed(1)} years.`;
    }
    return `To double your money in ${values.years} years, you need an annual return of approximately ${r.ratePct.toFixed(2)}%.`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
