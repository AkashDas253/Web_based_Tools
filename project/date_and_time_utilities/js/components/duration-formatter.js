import { createToolView } from "./tool-view.js";
import { convertDuration } from "../tools/duration-formatter.js";

const component = createToolView({
  id: "duration-formatter",
  title: "Duration Formatter",
  description: 'Convert raw seconds to a readable duration (e.g. "2d 4h 15m") or back again.',
  inputs: [
    {
      name: "mode",
      label: "Direction",
      type: "select",
      options: [
        { value: "secondsToReadable", label: "Seconds → readable" },
        { value: "readableToSeconds", label: "Readable → seconds" },
      ],
      default: "secondsToReadable",
    },
    { name: "value", label: "Value", type: "text", default: "" },
  ],
  run(values) {
    return convertDuration(values);
  },
});

export const tool = {
  id: "duration-formatter",
  title: "Duration Formatter",
  summary: 'Convert raw seconds/ms into "2d 4h 15m" style output and back.',
  component,
};
