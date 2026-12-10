import { createToolView } from "./tool-view.js";
import { getDayWeekInfo } from "../tools/day-week-info.js";

const component = createToolView({
  id: "day-week-info",
  title: "Day/Week/ISO Info",
  description: "Get the day of week, day/week number of the year, ISO week number and quarter for a date.",
  inputs: [
    { name: "value", label: "Date (YYYY-MM-DD)", type: "text", default: "" },
  ],
  run(values) {
    const r = getDayWeekInfo(values);
    return [
      `Weekday: ${r.weekday}`,
      `Day of year: ${r.dayOfYear}`,
      `Week of year: ${r.weekOfYear}`,
      `ISO week: ${r.isoYear}-W${String(r.isoWeek).padStart(2, "0")}`,
      `Quarter: Q${r.quarter}`,
      `Days in month: ${r.daysInMonth}`,
      `Leap year: ${r.isLeapYear ? "Yes" : "No"}`,
    ].join("\n");
  },
});

export const tool = {
  id: "day-week-info",
  title: "Day/Week/ISO Info",
  summary: "Day of week, day/week number of year, ISO week number, quarter.",
  component,
};
