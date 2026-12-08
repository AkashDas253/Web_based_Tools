import { createToolView } from "./tool-view.js";
import { calculateFutureValue, calculatePresentValue } from "../tools/future-present-value-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "future-present-value-calculator",
  title: "Future Value / Present Value Calculator",
  description: "Solve for a future value from a present value, or a present value from a future value.",
  inputs: [
    { name: "mode", label: "Solve for", type: "select", options: [
      { value: "fv", label: "Future value" },
      { value: "pv", label: "Present value" },
    ], default: "fv" },
    { name: "amount", label: "Known amount (present or future value)", type: "number" },
    { name: "annualRatePct", label: "Annual interest rate (%)", type: "number" },
    { name: "years", label: "Years", type: "number" },
  ],
  run(values) {
    if (values.amount === null || values.annualRatePct === null || values.years === null) {
      return { empty: true };
    }
    if (values.mode === "pv") {
      const pv = calculatePresentValue({ futureValue: values.amount, annualRatePct: values.annualRatePct, years: values.years });
      return `Present value: ${fmt(pv)}`;
    }
    const fv = calculateFutureValue({ presentValue: values.amount, annualRatePct: values.annualRatePct, years: values.years });
    return `Future value: ${fmt(fv)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
