import { createToolView } from "./tool-view.js";
import { simulateCreditCardPayoff } from "../tools/credit-card-interest-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "credit-card-interest-calculator",
  title: "Credit Card Interest Calculator",
  description: "See how long a fixed monthly payment takes to clear a balance, and how much interest you'll pay.",
  inputs: [
    { name: "balance", label: "Current balance", type: "number" },
    { name: "aprPct", label: "APR (%)", type: "number" },
    { name: "monthlyPayment", label: "Fixed monthly payment", type: "number" },
  ],
  run(values) {
    if (values.balance === null || values.aprPct === null || values.monthlyPayment === null) {
      return { empty: true };
    }
    const r = simulateCreditCardPayoff(values);
    return `Months to pay off: ${r.months}\nTotal interest paid: ${fmt(r.totalInterest)}\nTotal paid: ${fmt(r.totalPaid)}`;
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
