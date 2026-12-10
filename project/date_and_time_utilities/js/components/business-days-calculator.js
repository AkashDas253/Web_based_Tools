import { createToolView } from "./tool-view.js";
import { countBusinessDays, addBusinessDays } from "../tools/business-days-calculator.js";

const component = createToolView({
  id: "business-days-calculator",
  title: "Business Days Calculator",
  description: "Count business days between two dates, or add/subtract business days from a start date. Weekends excluded; optional holiday list.",
  inputs: [
    {
      name: "mode",
      label: "Mode",
      type: "select",
      options: [
        { value: "count", label: "Count business days between two dates" },
        { value: "add", label: "Add/subtract business days from a start date" },
      ],
      default: "count",
    },
    { name: "start", label: "Start date (YYYY-MM-DD)", type: "text", default: "" },
    { name: "end", label: "End date (YYYY-MM-DD) — for Count mode", type: "text", default: "" },
    { name: "days", label: "Business days to add (negative to subtract) — for Add mode", type: "number", default: 0 },
    { name: "holidays", label: "Holidays (one per line or comma-separated, YYYY-MM-DD)", type: "textarea", default: "" },
    {
      name: "weekendDays",
      label: "Weekend days (comma-separated, 0=Sun … 6=Sat; default 0,6)",
      type: "text",
      default: "0,6",
    },
  ],
  run(values) {
    if (values.mode === "add") {
      const result = addBusinessDays(values);
      return result.toDateString ? result.toISOString().slice(0, 10) : String(result);
    }
    const count = countBusinessDays(values);
    return `${count} business day${count === 1 ? "" : "s"}`;
  },
});

export const tool = {
  id: "business-days-calculator",
  title: "Business Days Calculator",
  summary: "Count/add business days between dates with an optional holiday list.",
  component,
};
