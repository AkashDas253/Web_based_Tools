import { createToolView } from "./tool-view.js";
import { computeCountdown } from "../tools/countdown-timer.js";

const component = createToolView({
  id: "countdown-timer",
  title: "Countdown/Countup Timer",
  description: "Live countdown to a future date/time, or elapsed time since a past date/time.",
  inputs: [
    { name: "target", label: "Target date/time (YYYY-MM-DD HH:MM:SS)", type: "text", default: "" },
  ],
  refresh: { intervalMs: 1000 },
  run(values) {
    const r = computeCountdown(values);
    const label = r.isFuture ? "Time remaining" : "Time elapsed";
    return `${label}: ${r.days}d ${r.hours}h ${r.minutes}m ${r.seconds}s`;
  },
});

export const tool = {
  id: "countdown-timer",
  title: "Countdown/Countup Timer",
  summary: "Live countdown or elapsed-time display to/from a target date.",
  component,
};
