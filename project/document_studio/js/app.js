import * as storage from './storage.js';
import { components as jsonComponents } from './json/export.js';
import { components as csvComponents } from './csv/export.js';
import { components as xmlComponents } from './xml/export.js';
import { components as htmlComponents } from './html/export.js';
import { components as pdfComponents } from './pdf/export.js';
import { components as markdownComponents } from './markdown/export.js';

export const registry = [
  ...jsonComponents,
  ...csvComponents,
  ...xmlComponents,
  ...htmlComponents,
  ...pdfComponents,
  ...markdownComponents,
];

const listeners = new Set();

export const app = {
  state: {
    get(key, fallback = null) {
      return storage.get(`state:${key}`, fallback);
    },
    set(key, value) {
      return storage.set(`state:${key}`, value);
    },
  },
  notify(message, type = 'info') {
    listeners.forEach((fn) => {
      try {
        fn(message, type);
      } catch (err) {
        console.warn('notify listener failed', err);
      }
    });
  },
  onNotify(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  storage,
};

export function findTool(id) {
  return registry.find((t) => t.id === id) || null;
}

export function groupedRegistry() {
  const groups = new Map();
  for (const tool of registry) {
    if (!groups.has(tool.group)) groups.set(tool.group, []);
    groups.get(tool.group).push(tool);
  }
  return groups;
}
