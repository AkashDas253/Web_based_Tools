import { createToolView } from "./tool-view.js";
import { calculateAmortization } from "../tools/loan-amortization-calculator.js";

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const view = createToolView({
  id: "loan-amortization-calculator",
  title: "Loan/Amortization Calculator",
  description: "Computes the monthly payment and full amortization schedule for a fixed-rate loan.",
  inputs: [
    { name: "principal", label: "Loan amount", type: "number" },
    { name: "annualRatePct", label: "Annual interest rate (%)", type: "number" },
    { name: "termMonths", label: "Term (months)", type: "number" },
  ],
  run(values) {
    if (values.principal === null || values.annualRatePct === null || values.termMonths === null) {
      return { empty: true };
    }
    const result = calculateAmortization(values);
    const text = `Monthly payment: ${fmt(result.monthlyPayment)}\nTotal paid: ${fmt(result.totalPaid)}\nTotal interest: ${fmt(result.totalInterest)}`;
    return {
      text,
      rich(el) {
        const rowsToShow = result.schedule.slice(0, 360);
        const rows = rowsToShow
          .map((r) => `<tr><td>${r.month}</td><td>${fmt(r.payment)}</td><td>${fmt(r.principal)}</td><td>${fmt(r.interest)}</td><td>${fmt(r.balance)}</td></tr>`)
          .join("");
        const note = result.schedule.length > rowsToShow.length
          ? `<p class="preview">Showing the first ${rowsToShow.length} of ${result.schedule.length} months.</p>`
          : "";
        el.innerHTML = `
          <div style="overflow-x:auto;max-height:400px;overflow-y:auto;">
            <table>
              <thead><tr><th>Month</th><th>Payment</th><th>Principal</th><th>Interest</th><th>Balance</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          ${note}
        `;
      },
    };
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
