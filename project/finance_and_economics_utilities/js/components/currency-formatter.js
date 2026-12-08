import { createToolView } from "./tool-view.js";
import { formatCurrency } from "../tools/currency-formatter.js";

const view = createToolView({
  id: "currency-formatter",
  title: "Currency Formatter",
  description: "Formats a number as a locale-aware currency string.",
  inputs: [
    { name: "amount", label: "Amount", type: "number" },
    { name: "currencyCode", label: "Currency code (e.g. USD, EUR, INR, JPY)", type: "text", default: "USD" },
    { name: "locale", label: "Locale (e.g. en-US, en-GB, hi-IN, ja-JP)", type: "text", default: "en-US" },
  ],
  run(values) {
    if (values.amount === null || !values.currencyCode) return { empty: true };
    return formatCurrency(values);
  },
});

export const mount = view.mount;
export const unmount = view.unmount;
