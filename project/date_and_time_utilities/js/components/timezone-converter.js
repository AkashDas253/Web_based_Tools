import { createToolView } from "./tool-view.js";
import { convertBetweenZones } from "../tools/timezone-converter.js";
import { zoneOptions } from "../tools/timestamp-converter.js";

const component = createToolView({
  id: "timezone-converter",
  title: "Timezone Converter",
  description:
    "Convert a date and time from one timezone to another. Enter the date/time as it reads on the clock in the source timezone.",
  inputs: [
    {
      name: "dateTimeLocal",
      label: "Date and time (YYYY-MM-DD HH:MM)",
      type: "text",
      default: "",
    },
    {
      name: "sourceZone",
      label: "Source timezone",
      type: "select",
      options: zoneOptions(),
      default: "Local",
    },
    {
      name: "targetZone",
      label: "Target timezone",
      type: "select",
      options: zoneOptions(),
      default: "UTC",
    },
  ],
  run(values) {
    const result = convertBetweenZones(values);
    return [
      `${values.sourceZone}: ${result.sourceFormatted} (${result.sourceOffset})`,
      `${values.targetZone}: ${result.targetFormatted} (${result.targetOffset})`,
      `UTC instant: ${result.utcIso}`,
    ].join("\n");
  },
});

export const tool = {
  id: "timezone-converter",
  title: "Timezone Converter",
  summary: "Convert a date/time between IANA timezones with UTC offsets.",
  component,
};
