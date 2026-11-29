const PREFIX = 'doc-studio:';

function keyFor(name) {
  return `${PREFIX}${name}`;
}

export function get(name, fallback = null) {
  try {
    const raw = window.localStorage.getItem(keyFor(name));
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn('storage.get failed', name, err);
    return fallback;
  }
}

export function set(name, value) {
  try {
    window.localStorage.setItem(keyFor(name), JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn('storage.set failed', name, err);
    return false;
  }
}

export function remove(name) {
  try {
    window.localStorage.removeItem(keyFor(name));
    return true;
  } catch (err) {
    console.warn('storage.remove failed', name, err);
    return false;
  }
}

export function exportAll() {
  const out = {};
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(PREFIX)) {
        try {
          out[key.slice(PREFIX.length)] = JSON.parse(window.localStorage.getItem(key));
        } catch (err) {
          console.warn('storage.exportAll skip', key, err);
        }
      }
    }
  } catch (err) {
    console.warn('storage.exportAll failed', err);
  }
  return out;
}

export function importAll(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new Error('Import data must be a JSON object.');
  }
  let count = 0;
  for (const [name, value] of Object.entries(obj)) {
    if (set(name, value)) count += 1;
  }
  return count;
}

export function clearAll() {
  const keys = [];
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(PREFIX)) keys.push(key);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  } catch (err) {
    console.warn('storage.clearAll failed', err);
  }
  return keys.length;
}
