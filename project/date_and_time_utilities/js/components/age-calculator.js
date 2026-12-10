import { createToolView } from "./tool-view.js";
import { calculateAge } from "../tools/age-calculator.js";

const component = createToolView({
  id: "age-calculator",
  title: "Age Calculator",
  description: "Calculate exact age in years, months and days, plus the countdown to the next birthday.",
  inputs: [
    { name: "birthDate", label: "Birth date (YYYY-MM-DD)", type: "text", default: "" },
    { name: "asOf", label: "As of date (optional, defaults to today)", type: "text", default: "" },
  ],
  run(values) {
    const r = calculateAge(values);
    return [
      `${r.years} years, ${r.months} months, ${r.days} days`,
      `Total days lived: ${r.totalDays}`,
      `Days to next birthday: ${r.daysToNextBirthday}`,
    ].join("\n");
  },
});

export const tool = {
  id: "age-calculator",
  title: "Age Calculator",
  summary: "Exact age in years/months/days, next birthday countdown.",
  component,
};
