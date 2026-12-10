import { formatClock, zoneOptions } from "../tools/multi-timezone-clock.js";

const STORAGE_KEY = "tool:multi-timezone-clock";
const DEFAULT_ZONES = ["Local", "UTC"];

function createComponent() {
  let container = null;
  let app = null;
  let zones = [];
  let timer = null;
  let cardsEl = null;
  let selectEl = null;

  function loadZones() {
    const stored = app.storage.get(STORAGE_KEY, null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    return [...DEFAULT_ZONES];
  }

  function saveZones() {
    app.storage.set(STORAGE_KEY, zones);
  }

  function renderCards() {
    cardsEl.innerHTML = "";
    const now = new Date();
    zones.forEach((zone, index) => {
      let info;
      try {
        info = formatClock(now, zone);
      } catch (err) {
        info = { zone, time: "Invalid zone", date: "", offset: "" };
      }
      const card = document.createElement("div");
      card.className = "clock-card";

      const header = document.createElement("div");
      header.className = "clock-card-header";
      const label = document.createElement("span");
      label.className = "clock-zone-label";
      label.textContent = zone;
      header.appendChild(label);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-icon clock-remove";
      removeBtn.setAttribute("aria-label", `Remove ${zone}`);
      removeBtn.textContent = "✕";
      removeBtn.addEventListener("click", () => {
        zones.splice(index, 1);
        saveZones();
        renderCards();
      });
      header.appendChild(removeBtn);
      card.appendChild(header);

      const timeEl = document.createElement("div");
      timeEl.className = "clock-time";
      timeEl.textContent = info.time;
      card.appendChild(timeEl);

      const dateEl = document.createElement("div");
      dateEl.className = "clock-date";
      dateEl.textContent = `${info.date} ${info.offset ? `(${info.offset})` : ""}`.trim();
      card.appendChild(dateEl);

      cardsEl.appendChild(card);
    });

    if (zones.length === 0) {
      const empty = document.createElement("p");
      empty.className = "clock-empty";
      empty.textContent = "No clocks added yet.";
      cardsEl.appendChild(empty);
    }
  }

  return {
    mount(targetEl, appRef) {
      container = targetEl;
      app = appRef;
      zones = loadZones();

      const root = document.createElement("div");
      root.className = "tool-view multi-clock-view";

      const header = document.createElement("div");
      header.className = "tool-view-header";
      const h2 = document.createElement("h2");
      h2.textContent = "Multi-Timezone Clock";
      header.appendChild(h2);
      const desc = document.createElement("p");
      desc.className = "tool-description";
      desc.textContent = "Live clocks for multiple timezones at once. Add zones below.";
      header.appendChild(desc);
      root.appendChild(header);

      const addRow = document.createElement("div");
      addRow.className = "clock-add-row";

      selectEl = document.createElement("select");
      selectEl.className = "field-input";
      zoneOptions().forEach((z) => {
        const opt = document.createElement("option");
        opt.value = z;
        opt.textContent = z;
        selectEl.appendChild(opt);
      });

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-primary";
      addBtn.textContent = "Add clock";
      addBtn.addEventListener("click", () => {
        const zone = selectEl.value;
        if (!zones.includes(zone)) {
          zones.push(zone);
          saveZones();
          renderCards();
        } else {
          app.notify("That timezone is already added.", "info");
        }
      });

      addRow.appendChild(selectEl);
      addRow.appendChild(addBtn);
      root.appendChild(addRow);

      cardsEl = document.createElement("div");
      cardsEl.className = "clock-cards";
      root.appendChild(cardsEl);

      container.appendChild(root);
      renderCards();

      timer = setInterval(renderCards, 1000);
    },
    unmount() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (container) container.innerHTML = "";
      container = null;
      app = null;
      cardsEl = null;
      selectEl = null;
    },
  };
}

export const tool = {
  id: "multi-timezone-clock",
  title: "Multi-Timezone Clock",
  summary: "Live clocks for several timezones at once, persisted across visits.",
  component: createComponent(),
};
