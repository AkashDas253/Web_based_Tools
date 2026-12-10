const PREFIX = "date-time-util:";

function fullKey(key) {
  return `${PREFIX}${key}`;
}

export function get(key, fallback = null) {
  try {
    const raw = localStorage.getItem(fullKey(key));
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn("storage.get failed", key, err);
    return fallback;
  }
}

export function set(key, value) {
  try {
    localStorage.setItem(fullKey(key), JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn("storage.set failed", key, err);
    return false;
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(fullKey(key));
    return true;
  } catch (err) {
    console.warn("storage.remove failed", key, err);
    return false;
  }
}

export function exportAll() {
  const out = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const rawKey = localStorage.key(i);
      if (rawKey && rawKey.startsWith(PREFIX)) {
        const shortKey = rawKey.slice(PREFIX.length);
        try {
          out[shortKey] = JSON.parse(localStorage.getItem(rawKey));
        } catch {
          // skip unparsable entry
        }
      }
    }
  } catch (err) {
    console.warn("storage.exportAll failed", err);
  }
  return out;
}

export function importAll(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Import data must be a JSON object.");
  }
  try {
    for (const [key, value] of Object.entries(data)) {
      localStorage.setItem(fullKey(key), JSON.stringify(value));
    }
    return true;
  } catch (err) {
    console.warn("storage.importAll failed", err);
    throw new Error("Could not write imported data to storage.");
  }
}

export function clearAll() {
  try {
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const rawKey = localStorage.key(i);
      if (rawKey && rawKey.startsWith(PREFIX)) toRemove.push(rawKey);
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
    return true;
  } catch (err) {
    console.warn("storage.clearAll failed", err);
    return false;
  }
}
