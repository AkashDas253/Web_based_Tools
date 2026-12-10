import { createToolView } from "./tool-view.js";
import { generateRandomDate } from "../tools/random-date-generator.js";

const component = createToolView({
  id: "random-date-generator",
  title: "Random Date Generator",
  description: "Generate one or more random dates/times within a range.",
  inputs: [
    { name: "rangeStart", label: "Range start (YYYY-MM-DD)", type: "text", default: "" },
    { name: "rangeEnd", label: "Range end (YYYY-MM-DD)", type: "text", default: "" },
    { name: "count", label: "How many (max 100)", type: "number", default: 1 },
  ],
  refresh: true,
  run(values) {
    const dates = generateRandomDate(values);
    return dates.map((d) => d.toISOString().slice(0, 19).replace("T", " ")).join("\n");
  },
});

export const tool = {
  id: "random-date-generator",
  title: "Random Date Generator",
  summary: "Random date/time within a given range.",
  component,
};
