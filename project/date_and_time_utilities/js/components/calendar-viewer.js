import { createToolView } from "./tool-view.js";
import { buildCalendar } from "../tools/calendar-viewer.js";

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const now = new Date();

const component = createToolView({
  id: "calendar-viewer",
  title: "Calendar Viewer",
  description: "View a month/year calendar grid, optionally highlighting a specific date.",
  inputs: [
    { name: "year", label: "Year", type: "number", default: now.getFullYear() },
    { name: "month", label: "Month (1-12)", type: "number", default: now.getMonth() + 1 },
    { name: "highlight", label: "Highlight date (optional, YYYY-MM-DD)", type: "text", default: "" },
  ],
  run(values) {
    const cal = buildCalendar(values);
    return {
      text: `${cal.monthName} ${cal.year}`,
      rich(el) {
        const table = document.createElement("table");
        table.className = "calendar-table";

        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        WEEKDAY_LABELS.forEach((label) => {
          const th = document.createElement("th");
          th.textContent = label;
          headRow.appendChild(th);
        });
        thead.appendChild(headRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        cal.weeks.forEach((week) => {
          const tr = document.createElement("tr");
          week.forEach((cell) => {
            const td = document.createElement("td");
            if (cell) {
              td.textContent = String(cell.day);
              if (cell.isToday) td.classList.add("calendar-today");
              if (cell.isHighlighted) td.classList.add("calendar-highlight");
            } else {
              td.classList.add("calendar-empty");
            }
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        el.appendChild(table);
      },
    };
  },
});

export const tool = {
  id: "calendar-viewer",
  title: "Calendar Viewer",
  summary: "Month/year calendar grid with highlighting of a given date.",
  component,
};
