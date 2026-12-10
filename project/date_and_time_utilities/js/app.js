import * as storage from "./storage.js";

import { tool as timestampConverter } from "./components/timestamp-converter.js";
import { tool as timezoneConverter } from "./components/timezone-converter.js";
import { tool as dateFormatConverter } from "./components/date-format-converter.js";

import { tool as dateDifference } from "./components/date-difference.js";
import { tool as addSubtractTime } from "./components/add-subtract-time.js";
import { tool as ageCalculator } from "./components/age-calculator.js";
import { tool as businessDaysCalculator } from "./components/business-days-calculator.js";

import { tool as countdownTimer } from "./components/countdown-timer.js";
import { tool as randomDateGenerator } from "./components/random-date-generator.js";
import { tool as recurringDateGenerator } from "./components/recurring-date-generator.js";

import { tool as calendarViewer } from "./components/calendar-viewer.js";
import { tool as dayWeekInfo } from "./components/day-week-info.js";
import { tool as cronParser } from "./components/cron-parser.js";

import { tool as durationFormatter } from "./components/duration-formatter.js";
import { tool as relativeTimeFormatter } from "./components/relative-time-formatter.js";

import { tool as multiTimezoneClock } from "./components/multi-timezone-clock.js";

export const registry = [
  { ...timestampConverter, group: "Conversion" },
  { ...timezoneConverter, group: "Conversion" },
  { ...dateFormatConverter, group: "Conversion" },

  { ...dateDifference, group: "Calculation" },
  { ...addSubtractTime, group: "Calculation" },
  { ...ageCalculator, group: "Calculation" },
  { ...businessDaysCalculator, group: "Calculation" },

  { ...countdownTimer, group: "Generation" },
  { ...randomDateGenerator, group: "Generation" },
  { ...recurringDateGenerator, group: "Generation" },

  { ...calendarViewer, group: "Reference" },
  { ...dayWeekInfo, group: "Reference" },
  { ...cronParser, group: "Reference" },

  { ...durationFormatter, group: "Formatting" },
  { ...relativeTimeFormatter, group: "Formatting" },

  { ...multiTimezoneClock, group: "Clocks" },
];

const listeners = new Set();

export const app = {
  state: {
    get(key, fallback = null) {
      return storage.get(`state:${key}`, fallback);
    },
    set(key, value) {
      return storage.set(`state:${key}`, value);
    },
  },
  storage,
  notify(message, type = "info") {
    listeners.forEach((fn) => {
      try {
        fn(message, type);
      } catch (err) {
        console.error("notify listener failed", err);
      }
    });
  },
  onNotify(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getTool(id) {
    return registry.find((t) => t.id === id) || null;
  },
};
