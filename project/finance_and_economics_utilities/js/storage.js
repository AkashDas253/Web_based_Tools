const PREFIX = "feu:";

function safe(fn, fallback) {
  try {
    return fn();
  } catch (err) {
    console.error("storage error", err);
    return fallback;
  }
}

export function get(key, fallback = null) {
  return safe(() => {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  }, fallback);
}

export function set(key, value) {
  return safe(() => {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  }, false);
}

export function remove(key) {
  return safe(() => {
    localStorage.removeItem(PREFIX + key);
    return true;
  }, false);
}

export function exportAll() {
  return safe(() => {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) {
        out[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k));
      }
    }
    return out;
  }, {});
}

export function importAll(data) {
  return safe(() => {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error("Import file must be a JSON object");
    }
    for (const [k, v] of Object.entries(data)) {
      localStorage.setItem(PREFIX + k, JSON.stringify(v));
    }
    return true;
  }, false);
}

export function clearAll() {
  return safe(() => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
    return true;
  }, false);
}
