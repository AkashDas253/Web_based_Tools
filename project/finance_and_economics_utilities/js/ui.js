import { renderDashboard } from "./components/dashboard.js";

let currentComponent = null;
let currentApp = null;
let currentRegistry = null;

function groupedRegistry(registry) {
  const groups = new Map();
  for (const entry of registry) {
    if (!groups.has(entry.group)) groups.set(entry.group, []);
    groups.get(entry.group).push(entry);
  }
  return groups;
}

function renderSidebar(registry) {
  const sidebar = document.getElementById("sidebar");
  sidebar.innerHTML = "";
  const home = document.createElement("a");
  home.href = "#";
  home.textContent = "Dashboard";
  home.style.fontWeight = "600";
  sidebar.appendChild(home);

  for (const [group, tools] of groupedRegistry(registry)) {
    const details = document.createElement("details");
    details.className = "nav-group";
    const summary = document.createElement("summary");
    summary.textContent = group;
    details.appendChild(summary);
    const ul = document.createElement("ul");
    for (const tool of tools) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#${tool.id}`;
      a.textContent = tool.title;
      a.dataset.toolId = tool.id;
      li.appendChild(a);
      ul.appendChild(li);
    }
    details.appendChild(ul);
    sidebar.appendChild(details);
  }
}

function updateActiveLink(toolId) {
  document.querySelectorAll("#sidebar a").forEach((a) => {
    const isActive = (toolId && a.dataset.toolId === toolId) || (!toolId && a.getAttribute("href") === "#");
    if (isActive) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (toolId) {
    document.querySelectorAll("#sidebar details").forEach((details) => {
      if (details.querySelector(`a[data-tool-id="${toolId}"]`)) details.open = true;
    });
  }
}

async function unmountCurrent() {
  if (currentComponent && typeof currentComponent.unmount === "function") {
    try {
      currentComponent.unmount();
    } catch (err) {
      console.error("unmount error", err);
    }
  }
  currentComponent = null;
}

async function mountRoute() {
  const hash = location.hash.replace(/^#/, "");
  const main = document.getElementById("main-view");
  await unmountCurrent();
  main.innerHTML = "";

  const entry = currentRegistry.find((t) => t.id === hash);
  if (!entry) {
    document.title = "Finance & Economics Utilities";
    updateActiveLink(null);
    renderDashboard(main, currentRegistry);
    return;
  }

  document.title = `${entry.title} — Finance & Economics Utilities`;
  updateActiveLink(entry.id);
  try {
    const mod = await entry.component();
    const container = document.createElement("div");
    main.appendChild(container);
    const instance = mod.mount(container, currentApp);
    currentComponent = instance && typeof instance.unmount === "function" ? instance : { unmount: mod.unmount };
  } catch (err) {
    console.error("mount error", err);
    main.innerHTML = `<div class="result-block error">Failed to load tool: ${err.message}</div>`;
  }

  if (window.innerWidth <= 760) {
    document.getElementById("sidebar").classList.remove("open");
  }
}

function initTheme(app) {
  const stored = app.storage.get("theme");
  const theme = stored || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    app.storage.set("theme", next);
  });
}

function initToast(app) {
  const toast = document.getElementById("toast");
  let timer = null;
  document.addEventListener("app:notify", (e) => {
    toast.textContent = e.detail.message;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  });
}

function initExportImportClear(app) {
  document.getElementById("export-btn").addEventListener("click", () => {
    const data = app.storage.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "finance-and-economics-utilities-data.json";
    a.click();
    URL.revokeObjectURL(url);
    app.notify("Data exported.");
  });

  document.getElementById("import-input").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const ok = app.storage.importAll(data);
      if (!ok) throw new Error("Import failed");
      app.notify("Data imported. Reloading view.");
      mountRoute();
    } catch (err) {
      app.notify(`Import error: ${err.message}`, "error");
    }
    e.target.value = "";
  });

  document.getElementById("clear-btn").addEventListener("click", () => {
    if (!confirm("Clear all locally saved data for this app? This cannot be undone.")) return;
    app.storage.clearAll();
    app.notify("All saved data cleared.");
    mountRoute();
  });
}

function initMenu() {
  document.getElementById("menu-toggle").addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    const open = sidebar.classList.toggle("open");
    document.getElementById("menu-toggle").setAttribute("aria-expanded", String(open));
  });
}

export function initUI(app, registry) {
  currentApp = app;
  currentRegistry = registry;
  renderSidebar(registry);
  initTheme(app);
  initToast(app);
  initExportImportClear(app);
  initMenu();
  window.addEventListener("hashchange", mountRoute);
  mountRoute();
}
