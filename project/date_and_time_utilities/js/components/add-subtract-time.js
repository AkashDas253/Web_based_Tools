import { createToolView } from "./tool-view.js";
import { addSubtractTime } from "../tools/add-subtract-time.js";

const component = createToolView({
  id: "add-subtract-time",
  title: "Add/Subtract Time",
  description: "Add or subtract a duration from a date and time.",
  inputs: [
    { name: "start", label: "Start date/time (YYYY-MM-DD[ HH:MM])", type: "text", default: "" },
    {
      name: "operation",
      label: "Operation",
      type: "select",
      options: [
        { value: "add", label: "Add" },
        { value: "subtract", label: "Subtract" },
      ],
      default: "add",
    },
    { name: "years", label: "Years", type: "number", default: 0 },
    { name: "months", label: "Months", type: "number", default: 0 },
    { name: "days", label: "Days", type: "number", default: 0 },
    { name: "hours", label: "Hours", type: "number", default: 0 },
    { name: "minutes", label: "Minutes", type: "number", default: 0 },
  ],
  run(values) {
    const r = addSubtractTime(values);
    return `${r.readable}\nISO: ${r.iso}`;
  },
});

export const tool = {
  id: "add-subtract-time",
  title: "Add/Subtract Time",
  summary: "Add or subtract a duration (days, months, years, hours) from a date.",
  component,
};
