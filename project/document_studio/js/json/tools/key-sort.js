function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export function sortKeys(value, order = 'asc') {
  if (Array.isArray(value)) {
    return value.map((item) => sortKeys(item, order));
  }
  if (isPlainObject(value)) {
    const keys = Object.keys(value).sort((a, b) => (order === 'desc' ? b.localeCompare(a) : a.localeCompare(b)));
    const out = {};
    for (const key of keys) {
      out[key] = sortKeys(value[key], order);
    }
    return out;
  }
  return value;
}

export function sortKeysText(text, order = 'asc', indent = 2) {
  let value;
  try {
    value = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err.message}`);
  }
  return JSON.stringify(sortKeys(value, order), null, indent);
}
