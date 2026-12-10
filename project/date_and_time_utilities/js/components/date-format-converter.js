import { createToolView } from "./tool-view.js";
import { convertDateFormat, COMMON_LOCALES } from "../tools/date-format-converter.js";

const component = createToolView({
  id: "date-format-converter",
  title: "Date Format Converter",
  description:
    "Parse a date in a common format and reformat it with a custom pattern (YYYY, MM, DD, MMM, HH, mm, ss).",
  inputs: [
    { name: "value", label: "Date value", type: "text", default: "" },
    {
      name: "sourceFormat",
      label: "Source format",
      type: "select",
      options: [
        { value: "auto", label: "Auto-detect" },
        { value: "iso", label: "ISO 8601" },
        { value: "rfc2822", label: "RFC 2822" },
        { value: "us", label: "US (MM/DD/YYYY)" },
        { value: "eu", label: "EU (DD/MM/YYYY)" },
      ],
      default: "auto",
    },
    {
      name: "outputPattern",
      label: "Output pattern",
      type: "text",
      default: "YYYY-MM-DD HH:mm:ss",
    },
    {
      name: "locale",
      label: "Month name locale (affects MMMM/MMM)",
      type: "select",
      options: COMMON_LOCALES,
      default: "en-US",
    },
  ],
  run(values) {
    return convertDateFormat(values);
  },
});

export const tool = {
  id: "date-format-converter",
  title: "Date Format Converter",
  summary: "Parse ISO, RFC 2822, US or EU dates and reformat with a pattern.",
  component,
};
