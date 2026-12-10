import { createToolView } from "./tool-view.js";
import { convertTimestamp, zoneOptions } from "../tools/timestamp-converter.js";

const component = createToolView({
  id: "timestamp-converter",
  title: "Timestamp Converter",
  description:
    "Convert between Unix timestamps (seconds or milliseconds), ISO 8601 and a human-readable date/time.",
  inputs: [
    {
      name: "value",
      label: "Value (Unix timestamp or date/time string)",
      type: "text",
      default: "",
    },
    {
      name: "unit",
      label: "Interpret input as",
      type: "select",
      options: [
        { value: "auto", label: "Auto-detect" },
        { value: "seconds", label: "Unix seconds" },
        { value: "milliseconds", label: "Unix milliseconds" },
        { value: "iso", label: "ISO 8601 / date string" },
      ],
      default: "auto",
    },
    {
      name: "timezone",
      label: "Display timezone",
      type: "select",
      options: zoneOptions(),
      default: "Local",
    },
  ],
  run(values) {
    const result = convertTimestamp(values);
    const lines = [
      `Unix seconds: ${result.unixSeconds}`,
      `Unix ms: ${result.unixMs}`,
      `ISO 8601: ${result.iso}`,
      `${values.timezone}: ${result.humanReadable}`,
    ];
    return lines.join("\n");
  },
});

export const tool = {
  id: "timestamp-converter",
  title: "Timestamp Converter",
  summary: "Unix seconds/ms, ISO 8601 and human-readable, timezone-aware.",
  component,
};
