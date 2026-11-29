function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export function renameKeyDeep(value, fromKey, toKey) {
  if (Array.isArray(value)) {
    return value.map((item) => renameKeyDeep(item, fromKey, toKey));
  }
  if (isPlainObject(value)) {
    const out = {};
    for (const [key, val] of Object.entries(value)) {
      const newKey = key === fromKey ? toKey : key;
      out[newKey] = renameKeyDeep(val, fromKey, toKey);
    }
    return out;
  }
  return value;
}

// Renames a key across multiple JSON documents at once.
// files: array of {name, content}. Returns array of {name, ok, output, error}.
export function bulkKeyRename(files, fromKey, toKey) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Provide one or more files to process.');
  }
  if (!fromKey || !toKey) {
    throw new Error('Provide both the key to rename and its replacement.');
  }
  return files.map((file) => {
    try {
      const value = JSON.parse(file.content);
      const renamed = renameKeyDeep(value, fromKey, toKey);
      return { name: file.name, ok: true, output: JSON.stringify(renamed, null, 2), error: null };
    } catch (err) {
      return { name: file.name, ok: false, output: null, error: err.message };
    }
  });
}
