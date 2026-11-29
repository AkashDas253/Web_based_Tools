import { groupedRegistry } from '../app.js';

export function createDashboard() {
  let container = null;
  let listeners = [];

  function addListener(el, evt, fn) {
    el.addEventListener(evt, fn);
    listeners.push(() => el.removeEventListener(evt, fn));
  }

  return {
    mount(el) {
      container = el;
      listeners = [];
      const wrap = document.createElement('div');
      wrap.className = 'dashboard';

      const h = document.createElement('h1');
      h.textContent = 'Document Studio';
      wrap.appendChild(h);

      const intro = document.createElement('p');
      intro.className = 'dashboard-intro';
      intro.textContent = 'Document-type editors and related tools, each independent and running entirely in your browser.';
      wrap.appendChild(intro);

      const groups = groupedRegistry();
      for (const [groupName, tools] of groups.entries()) {
        const section = document.createElement('section');
        section.className = 'dashboard-group';

        const gh = document.createElement('h2');
        gh.textContent = groupName;
        section.appendChild(gh);

        const grid = document.createElement('div');
        grid.className = 'dashboard-grid';
        for (const tool of tools) {
          const a = document.createElement('a');
          a.href = `#${tool.id}`;
          a.className = 'card';
          const t = document.createElement('h3');
          t.textContent = tool.title;
          const s = document.createElement('p');
          s.textContent = tool.summary || '';
          a.appendChild(t);
          a.appendChild(s);
          grid.appendChild(a);
        }
        section.appendChild(grid);
        wrap.appendChild(section);
      }

      container.innerHTML = '';
      container.appendChild(wrap);
    },
    unmount() {
      listeners.forEach((off) => off());
      listeners = [];
      if (container) container.innerHTML = '';
      container = null;
    },
  };
}
