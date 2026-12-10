import { createToolView } from "./tool-view.js";
import { relativeTimeFrom } from "../tools/relative-time-formatter.js";
import { COMMON_LOCALES } from "../tools/date-format-converter.js";

const component = createToolView({
  id: "relative-time-formatter",
  title: "Relative Time Formatter",
  description: 'Format a date/time as "3 hours ago" or "in 2 days" relative to now or another reference time.',
  inputs: [
    { name: "value", label: "Date/time (YYYY-MM-DD HH:MM)", type: "text", default: "" },
    { name: "reference", label: "Reference time (optional, defaults to now)", type: "text", default: "" },
    {
      name: "locale",
      label: "Locale",
      type: "select",
      options: COMMON_LOCALES,
      default: "en-US",
    },
  ],
  run(values) {
    return relativeTimeFrom(values);
  },
});

export const tool = {
  id: "relative-time-formatter",
  title: "Relative Time Formatter",
  summary: '"3 hours ago" / "in 2 days" style output.',
  component,
};
