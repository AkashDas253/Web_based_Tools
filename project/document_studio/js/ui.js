import { app, findTool, groupedRegistry } from './app.js';
import * as storage from './storage.js';
import { createDashboard } from './components/dashboard.js';

let currentComponent = null;
let currentNavLinks = [];

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  storage.set('theme', theme);
}

function initTheme() {
  const saved = storage.get('theme', null);
  if (saved) {
    setTheme(saved);
  } else {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
  }
}

function showToast(message, type) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  region.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

function buildNav() {
  const nav = document.getElementById('app-nav');
  if (!nav) return;
  nav.innerHTML = '';

  const homeLink = document.createElement('a');
  homeLink.href = '#';
  homeLink.textContent = 'Dashboard';
  homeLink.className = 'nav-link';
  nav.appendChild(homeLink);

  const groups = groupedRegistry();
  for (const [groupName, tools] of groups.entries()) {
    const groupLabel = document.createElement('span');
    groupLabel.className = 'nav-group-label';
    groupLabel.textContent = groupName;
    nav.appendChild(groupLabel);
    for (const tool of tools) {
      const link = document.createElement('a');
      link.href = `#${tool.id}`;
      link.textContent = tool.title;
      link.className = 'nav-link';
      nav.appendChild(link);
    }
  }
  currentNavLinks = Array.from(nav.querySelectorAll('.nav-link'));
}

function updateActiveNav(hash) {
  for (const link of currentNavLinks) {
    const target = link.getAttribute('href').slice(1);
    link.classList.toggle('active', target === hash);
  }
}

function mount(component, title) {
  const main = document.getElementById('app-main');
  if (currentComponent && typeof currentComponent.unmount === 'function') {
    currentComponent.unmount();
  }
  currentComponent = component;
  component.mount(main, app);
  document.title = title ? `${title} — Document Studio` : 'Document Studio';
}

function route() {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash) {
    mount(createDashboard(), null);
    updateActiveNav('');
    return;
  }
  const tool = findTool(hash);
  if (!tool) {
    mount(createDashboard(), null);
    updateActiveNav('');
    return;
  }
  mount(tool.component, tool.title);
  const main = document.getElementById('app-main');
  main.setAttribute('aria-current', 'page');
  updateActiveNav(hash);
}

function setupExportImportClear() {
  const exportBtn = document.getElementById('btn-export');
  const importInput = document.getElementById('input-import');
  const importBtn = document.getElementById('btn-import');
  const clearBtn = document.getElementById('btn-clear');

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const data = storage.exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'doc-studio-data.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Exported saved data', 'success');
    });
  }

  if (importBtn && importInput) {
    importBtn.addEventListener('click', () => importInput.click());
    importInput.addEventListener('change', async () => {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const count = storage.importAll(parsed);
        showToast(`Imported ${count} item(s)`, 'success');
        route();
      } catch (err) {
        showToast(`Import failed: ${err.message}`, 'error');
      } finally {
        importInput.value = '';
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (!window.confirm('Clear all locally saved Document Studio data? This cannot be undone.')) return;
      const count = storage.clearAll();
      showToast(`Cleared ${count} item(s)`, 'success');
      route();
    });
  }
}

function setupThemeToggle() {
  const btn = document.getElementById('btn-theme');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });
}

function setupMobileMenu() {
  const menuBtn = document.getElementById('btn-menu');
  const nav = document.getElementById('app-nav');
  if (!menuBtn || !nav) return;
  menuBtn.addEventListener('click', () => {
    nav.classList.toggle('open');
  });
  nav.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') nav.classList.remove('open');
  });
}

export function initApp() {
  initTheme();
  buildNav();
  setupExportImportClear();
  setupThemeToggle();
  setupMobileMenu();
  app.onNotify(showToast);
  window.addEventListener('hashchange', route);
  route();
}
