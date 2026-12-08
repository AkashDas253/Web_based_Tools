export function renderDashboard(container, registry) {
  const wrap = document.createElement("div");
  const intro = document.createElement("div");
  intro.className = "tool-header";
  intro.innerHTML = "<h2>Finance &amp; Economics Utilities</h2><p>A collection of offline finance and economics calculators, grouped by task. Select a tool from the sidebar or below.</p>";
  wrap.appendChild(intro);

  const groups = new Map();
  for (const entry of registry) {
    if (!groups.has(entry.group)) groups.set(entry.group, []);
    groups.get(entry.group).push(entry);
  }

  for (const [group, tools] of groups) {
    const h3 = document.createElement("h3");
    h3.textContent = group;
    wrap.appendChild(h3);
    const grid = document.createElement("div");
    grid.className = "card-grid";
    for (const tool of tools) {
      const a = document.createElement("a");
      a.className = "card";
      a.href = `#${tool.id}`;
      a.innerHTML = `<h3>${tool.title}</h3><p>${tool.summary}</p>`;
      grid.appendChild(a);
    }
    wrap.appendChild(grid);
  }

  container.appendChild(wrap);
}
