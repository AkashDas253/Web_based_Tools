export function renderDashboard(container, app, registry) {
  const root = document.createElement("div");
  root.className = "dashboard";

  const intro = document.createElement("p");
  intro.className = "dashboard-intro";
  intro.textContent =
    "A collection of date and time utilities that run entirely in your browser. Pick a tool below.";
  root.appendChild(intro);

  const groups = new Map();
  registry.forEach((t) => {
    if (!groups.has(t.group)) groups.set(t.group, []);
    groups.get(t.group).push(t);
  });

  groups.forEach((tools, groupName) => {
    const section = document.createElement("section");
    section.className = "dashboard-group";

    const heading = document.createElement("h2");
    heading.textContent = groupName;
    section.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "card-grid";

    tools.forEach((tool) => {
      const card = document.createElement("a");
      card.className = "tool-card";
      card.href = `#/${tool.id}`;

      const cardTitle = document.createElement("h3");
      cardTitle.textContent = tool.title;
      card.appendChild(cardTitle);

      const cardSummary = document.createElement("p");
      cardSummary.textContent = tool.summary || "";
      card.appendChild(cardSummary);

      grid.appendChild(card);
    });

    section.appendChild(grid);
    root.appendChild(section);
  });

  container.appendChild(root);

  return () => {
    container.innerHTML = "";
  };
}
