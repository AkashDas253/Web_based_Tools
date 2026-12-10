import { createToolView } from "./tool-view.js";
import { generateRecurrences, RULE_FIELDS } from "../tools/recurring-date-generator.js";

const SAVED_RULES_KEY = "tool:recurring-date-generator:saved-rules";

const innerToolView = createToolView({
  id: "recurring-date-generator",
  title: "Recurring Date Generator",
  description: "Generate a list of occurrences for a daily, weekly, monthly or yearly recurrence (max 500).",
  inputs: [
    { name: "start", label: "Start date (YYYY-MM-DD)", type: "text", default: "" },
    {
      name: "frequency",
      label: "Frequency",
      type: "select",
      options: [
        { value: "daily", label: "Daily" },
        { value: "weekly", label: "Weekly" },
        { value: "monthly", label: "Monthly" },
        { value: "yearly", label: "Yearly" },
      ],
      default: "weekly",
    },
    { name: "interval", label: "Every N occurrences of the frequency", type: "number", default: 1 },
    {
      name: "endMode",
      label: "Stop condition",
      type: "select",
      options: [
        { value: "count", label: "After a number of occurrences" },
        { value: "until", label: "Until a date" },
      ],
      default: "count",
    },
    { name: "count", label: "Number of occurrences — for 'After a number' mode", type: "number", default: 10 },
    { name: "until", label: "End date (YYYY-MM-DD) — for 'Until a date' mode", type: "text", default: "" },
  ],
  run(values) {
    const dates = generateRecurrences(values);
    return dates.map((d) => d.toISOString().slice(0, 10)).join("\n");
  },
});

function createComponent() {
  let container = null;
  let app = null;
  let panel = null;
  let nameInput = null;
  let listEl = null;

  function loadSavedRules() {
    return app.storage.get(SAVED_RULES_KEY, []) || [];
  }

  function saveSavedRules(rules) {
    app.storage.set(SAVED_RULES_KEY, rules);
  }

  function readCurrentValues() {
    const values = {};
    RULE_FIELDS.forEach((name) => {
      const el = container.querySelector(`#field-${name}`);
      if (el) values[name] = el.value;
    });
    return values;
  }

  function applyValues(values) {
    RULE_FIELDS.forEach((name) => {
      const el = container.querySelector(`#field-${name}`);
      if (!el || values[name] === undefined) return;
      el.value = values[name];
      // None of these fields are checkboxes, and tool-view binds both text and
      // select inputs to the "input" event, so dispatching "input" here
      // triggers the same recompute-and-persist handler as a manual edit.
      // Event is taken from the element's own realm (its ownerDocument's
      // defaultView) rather than the ambient global, so this also works
      // correctly when the component runs in an embedded or test realm.
      const EventCtor = el.ownerDocument.defaultView.Event;
      el.dispatchEvent(new EventCtor("input", { bubbles: true }));
    });
  }

  function renderList() {
    const rules = loadSavedRules();
    listEl.innerHTML = "";
    if (rules.length === 0) {
      const empty = document.createElement("p");
      empty.className = "clock-empty";
      empty.textContent = "No saved rules yet.";
      listEl.appendChild(empty);
      return;
    }
    rules.forEach((rule, index) => {
      const row = document.createElement("div");
      row.className = "clock-card";

      const header = document.createElement("div");
      header.className = "clock-card-header";
      const label = document.createElement("span");
      label.className = "clock-zone-label";
      label.textContent = rule.name;
      header.appendChild(label);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-icon clock-remove";
      removeBtn.setAttribute("aria-label", `Delete rule ${rule.name}`);
      removeBtn.textContent = "✕";
      removeBtn.addEventListener("click", () => {
        const updated = loadSavedRules();
        updated.splice(index, 1);
        saveSavedRules(updated);
        renderList();
      });
      header.appendChild(removeBtn);
      row.appendChild(header);

      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "btn btn-secondary";
      loadBtn.textContent = "Load";
      loadBtn.addEventListener("click", () => {
        applyValues(rule.values);
        app.notify(`Loaded rule "${rule.name}".`, "success");
      });
      row.appendChild(loadBtn);

      listEl.appendChild(row);
    });
  }

  return {
    mount(targetEl, appRef) {
      container = targetEl;
      app = appRef;
      innerToolView.mount(targetEl, appRef);

      panel = document.createElement("div");
      panel.className = "tool-view saved-rules-panel";

      const heading = document.createElement("h3");
      heading.textContent = "Saved Rules";
      panel.appendChild(heading);

      const saveRow = document.createElement("div");
      saveRow.className = "clock-add-row";

      nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.className = "field-input";
      nameInput.placeholder = "Rule name";

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-primary";
      saveBtn.textContent = "Save current rule";
      saveBtn.addEventListener("click", () => {
        const name = nameInput.value.trim();
        if (!name) {
          app.notify("Enter a name before saving.", "error");
          return;
        }
        const rules = loadSavedRules();
        const values = readCurrentValues();
        const existingIndex = rules.findIndex((r) => r.name === name);
        if (existingIndex >= 0) {
          rules[existingIndex] = { name, values };
        } else {
          rules.push({ name, values });
        }
        saveSavedRules(rules);
        nameInput.value = "";
        renderList();
        app.notify(`Saved rule "${name}".`, "success");
      });

      saveRow.appendChild(nameInput);
      saveRow.appendChild(saveBtn);
      panel.appendChild(saveRow);

      listEl = document.createElement("div");
      listEl.className = "clock-cards";
      panel.appendChild(listEl);

      container.appendChild(panel);
      renderList();
    },
    unmount() {
      innerToolView.unmount();
      if (panel) panel.remove();
      panel = null;
      nameInput = null;
      listEl = null;
      container = null;
      app = null;
    },
  };
}

export const tool = {
  id: "recurring-date-generator",
  title: "Recurring Date Generator",
  summary: "List of occurrences for a daily/weekly/monthly/yearly recurrence rule, with saved named rules.",
  component: createComponent(),
};
