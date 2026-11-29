function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export function flatten(value, separator = '.') {
  const out = {};
  function walk(v, prefix) {
    if (isPlainObject(v)) {
      const keys = Object.keys(v);
      if (keys.length === 0) {
        out[prefix] = {};
        return;
      }
      for (const key of keys) {
        walk(v[key], prefix ? `${prefix}${separator}${key}` : key);
      }
    } else if (Array.isArray(v)) {
      if (v.length === 0) {
        out[prefix] = [];
        return;
      }
      v.forEach((item, i) => walk(item, prefix ? `${prefix}${separator}${i}` : String(i)));
    } else {
      out[prefix] = v;
    }
  }
  walk(value, '');
  return out;
}

export function unflatten(flat, separator = '.') {
  const result = {};
  for (const [path, value] of Object.entries(flat)) {
    const parts = path.split(separator);
    let cursor = result;
    for (let i = 0; i < parts.length; i += 1) {
      const key = parts[i];
      const isLast = i === parts.length - 1;
      const nextKey = parts[i + 1];
      const nextIsIndex = nextKey !== undefined && /^\d+$/.test(nextKey);
      if (isLast) {
        cursor[key] = value;
      } else {
        if (cursor[key] === undefined) {
          cursor[key] = nextIsIndex ? [] : {};
        }
        cursor = cursor[key];
      }
    }
  }
  return result;
}

export function flattenText(text, separator = '.') {
  let value;
  try {
    value = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err.message}`);
  }
  return flatten(value, separator);
}

export function unflattenText(text, separator = '.') {
  let value;
  try {
    value = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err.message}`);
  }
  if (!isPlainObject(value)) {
    throw new Error('Unflatten expects a flat JSON object as input.');
  }
  return unflatten(value, separator);
}
