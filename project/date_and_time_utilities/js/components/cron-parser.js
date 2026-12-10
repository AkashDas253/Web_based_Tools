import { createToolView } from "./tool-view.js";
import { nextRunTimes, describeCron } from "../tools/cron-parser.js";

const component = createToolView({
  id: "cron-parser",
  title: "Cron Expression Parser",
  description: "Parse a standard 5-field cron expression (minute hour day-of-month month day-of-week) and show the next run times.",
  inputs: [
    { name: "expression", label: "Cron expression", type: "text", default: "0 9 * * 1-5" },
    { name: "count", label: "Number of upcoming runs to show", type: "number", default: 5 },
  ],
  run(values) {
    const description = describeCron(values.expression);
    const runs = nextRunTimes(values.expression, values.count);
    const lines = [description, "", "Next runs:"];
    runs.forEach((d) => lines.push(d.toLocaleString("en-US", {
      weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    })));
    return lines.join("\n");
  },
});

export const tool = {
  id: "cron-parser",
  title: "Cron Expression Parser",
  summary: "Parse a cron string into a human-readable schedule and next run times.",
  component,
};
