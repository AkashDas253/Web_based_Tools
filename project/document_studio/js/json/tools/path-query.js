// Simple path query subset: supports a leading "$" (optional), dot keys,
// bracket keys ['key'] and bracket indices [0]. No wildcards, filters or
// recursive descent (documented limitation).
export function parsePath(path) {
  let p = path.trim();
  if (p.startsWith('$')) p = p.slice(1);
  const tokens = [];
  let i = 0;
  while (i < p.length) {
    const ch = p[i];
    if (ch === '.') {
      i += 1;
    } else if (ch === '[') {
      const end = p.indexOf(']', i);
      if (end === -1) throw new Error(`Unclosed "[" in path at position ${i}.`);
      let key = p.slice(i + 1, end).trim();
      if ((key.startsWith("'") && key.endsWith("'")) || (key.startsWith('"') && key.endsWith('"'))) {
        key = key.slice(1, -1);
      } else if (!/^\d+$/.test(key)) {
        throw new Error(`Invalid bracket segment "[${key}]".`);
      } else {
        key = Number(key);
      }
      tokens.push(key);
      i = end + 1;
    } else {
      let j = i;
      while (j < p.length && p[j] !== '.' && p[j] !== '[') j += 1;
      const key = p.slice(i, j);
      if (key !== '') tokens.push(key);
      i = j;
    }
  }
  return tokens;
}

export function queryPath(value, path) {
  const tokens = parsePath(path);
  let cursor = value;
  for (const token of tokens) {
    if (cursor === null || cursor === undefined) {
      throw new Error(`Path not found: reached null/undefined before "${token}".`);
    }
    if (typeof token === 'number') {
      if (!Array.isArray(cursor)) throw new Error(`Expected an array at index [${token}].`);
      cursor = cursor[token];
    } else {
      if (typeof cursor !== 'object' || Array.isArray(cursor)) {
        throw new Error(`Expected an object with key "${token}".`);
      }
      cursor = cursor[token];
    }
  }
  return cursor;
}

export function queryPathText(text, path) {
  let value;
  try {
    value = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err.message}`);
  }
  const result = queryPath(value, path);
  return result === undefined ? 'undefined' : JSON.stringify(result, null, 2);
}
