import { app, registry } from "./app.js";
import { renderDashboard } from "./components/dashboard.js";

let currentComponent = null;
let currentUnmount = null;

const mainEl = document.getElementById("main");
const titleEl = document.getElementById("app-title");
const navEl = document.getElementById("nav-list");
const toastEl = document.getElementById("toast");
const themeToggleBtn = document.getElementById("theme-toggle");
const menuToggleBtn = document.getElementById("menu-toggle");
const navPanel = document.getElementById("nav-panel");
const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importInput = document.getElementById("import-input");
const clearBtn = document.getElementById("clear-btn");

let toastTimer = null;

function showToast(message, type = "info") {
  toastEl.textContent = message;
  toastEl.className = `toast toast-${type} visible`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.className = "toast";
  }, 3500);
}

app.onNotify(showToast);

function buildNav() {
  navEl.innerHTML = "";
  const groups = new Map();
  registry.forEach((t) => {
    if (!groups.has(t.group)) groups.set(t.group, []);
    groups.get(t.group).push(t);
  });

  const dashboardLi = document.createElement("li");
  const dashboardA = document.createElement("a");
  dashboardA.href = "#/";
  dashboardA.textContent = "Dashboard";
  dashboardA.className = "nav-link nav-dashboard";
  dashboardLi.appendChild(dashboardA);
  navEl.appendChild(dashboardLi);

  groups.forEach((tools, groupName) => {
    const groupLi = document.createElement("li");
    groupLi.className = "nav-group";
    const heading = document.createElement("div");
    heading.className = "nav-group-heading";
    heading.textContent = groupName;
    groupLi.appendChild(heading);

    const subList = document.createElement("ul");
    tools.forEach((t) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#/${t.id}`;
      a.textContent = t.title;
      a.className = "nav-link";
      a.dataset.toolId = t.id;
      li.appendChild(a);
      subList.appendChild(li);
    });
    groupLi.appendChild(subList);
    navEl.appendChild(groupLi);
  });
}

function setActiveNav(toolId) {
  navEl.querySelectorAll(".nav-link").forEach((a) => {
    const isActive = toolId
      ? a.dataset.toolId === toolId
      : a.classList.contains("nav-dashboard");
    a.setAttribute("aria-current", isActive ? "page" : "false");
  });
}

function unmountCurrent() {
  if (typeof currentUnmount === "function") {
    try {
      currentUnmount();
    } catch (err) {
      console.error("unmount failed", err);
    }
  }
  currentComponent = null;
  currentUnmount = null;
  mainEl.innerHTML = "";
}

function mountDashboard() {
  unmountCurrent();
  titleEl.textContent = "Date & Time Utilities";
  document.title = "Dashboard — Date & Time Utilities";
  setActiveNav(null);
  currentUnmount = renderDashboard(mainEl, app, registry);
}

async function mountTool(toolId) {
  const tool = app.getTool(toolId);
  if (!tool) {
    mountDashboard();
    return;
  }
  unmountCurrent();
  titleEl.textContent = tool.title;
  document.title = `${tool.title} — Date & Time Utilities`;
  setActiveNav(toolId);
  currentComponent = tool;
  const result = tool.component.mount(mainEl, app);
  currentUnmount = tool.component.unmount || (() => {});
  void result;
}

function route() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  closeMobileNav();
  if (!hash) {
    mountDashboard();
  } else {
    mountTool(hash);
  }
}

function closeMobileNav() {
  navPanel.classList.remove("open");
  menuToggleBtn.setAttribute("aria-expanded", "false");
}

menuToggleBtn.addEventListener("click", () => {
  const isOpen = navPanel.classList.toggle("open");
  menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
});

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggleBtn.setAttribute("aria-pressed", String(theme === "dark"));
  themeToggleBtn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

function initTheme() {
  const stored = app.storage.get("theme");
  if (stored === "light" || stored === "dark") {
    applyTheme(stored);
    return;
  }
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(prefersDark ? "dark" : "light");
}

themeToggleBtn.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  app.storage.set("theme", next);
});

exportBtn.addEventListener("click", () => {
  try {
    const data = app.storage.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "date-time-util-export.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    app.notify("Data exported.", "success");
  } catch (err) {
    console.error(err);
    app.notify("Export failed.", "error");
  }
});

importBtn.addEventListener("click", () => importInput.click());

importInput.addEventListener("change", async () => {
  const file = importInput.files && importInput.files[0];
  importInput.value = "";
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    app.storage.importAll(data);
    app.notify("Data imported. Reloading current view.", "success");
    route();
  } catch (err) {
    console.error(err);
    app.notify("Import failed: invalid file.", "error");
  }
});

clearBtn.addEventListener("click", () => {
  const confirmed = window.confirm(
    "Clear all saved data for this suite? This cannot be undone."
  );
  if (!confirmed) return;
  const ok = app.storage.clearAll();
  if (ok) {
    app.notify("Saved data cleared.", "success");
    route();
  } else {
    app.notify("Could not clear saved data.", "error");
  }
});

export function initUI() {
  buildNav();
  initTheme();
  window.addEventListener("hashchange", route);
  route();
}
