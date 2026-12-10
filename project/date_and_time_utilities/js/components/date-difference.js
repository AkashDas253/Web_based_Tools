import { createToolView } from "./tool-view.js";
import { dateDifference } from "../tools/date-difference.js";

const component = createToolView({
  id: "date-difference",
  title: "Date Difference",
  description: "Calculate the time between two dates, as a calendar breakdown and as totals.",
  inputs: [
    { name: "start", label: "Start date/time (YYYY-MM-DD[ HH:MM:SS])", type: "text", default: "" },
    { name: "end", label: "End date/time (YYYY-MM-DD[ HH:MM:SS])", type: "text", default: "" },
  ],
  run(values) {
    const r = dateDifference(values);
    const b = r.breakdown;
    return [
      `${b.years}y ${b.months}m ${b.days}d ${b.hours}h ${b.minutes}min ${b.seconds}s`,
      `Total days: ${r.totalDays}`,
      `Total weeks: ${r.totalWeeks}`,
      `Total hours: ${r.totalHours}`,
      `Total minutes: ${r.totalMinutes}`,
      `Total seconds: ${r.totalSeconds}`,
    ].join("\n");
  },
});

export const tool = {
  id: "date-difference",
  title: "Date Difference",
  summary: "Days/weeks/months/years and total hours/minutes between two dates.",
  component,
};
