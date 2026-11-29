// Structural diff between two JSON values. Returns a flat list of changes
// with dot/bracket paths, each {path, type, before, after}.
function typeOf(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

function pathJoin(base, key, isArray) {
  if (base === '') return isArray ? `[${key}]` : String(key);
  return isArray ? `${base}[${key}]` : `${base}.${key}`;
}

export function diffJson(a, b) {
  const changes = [];

  function walk(va, vb, path) {
    const ta = typeOf(va);
    const tb = typeOf(vb);

    if (ta !== tb) {
      changes.push({ path: path || '(root)', type: 'changed', before: va, after: vb });
      return;
    }

    if (ta === 'object') {
      const keys = new Set([...Object.keys(va), ...Object.keys(vb)]);
      for (const key of keys) {
        const inA = Object.prototype.hasOwnProperty.call(va, key);
        const inB = Object.prototype.hasOwnProperty.call(vb, key);
        const p = pathJoin(path, key, false);
        if (!inA) changes.push({ path: p, type: 'added', before: undefined, after: vb[key] });
        else if (!inB) changes.push({ path: p, type: 'removed', before: va[key], after: undefined });
        else walk(va[key], vb[key], p);
      }
      return;
    }

    if (ta === 'array') {
      const len = Math.max(va.length, vb.length);
      for (let i = 0; i < len; i += 1) {
        const p = pathJoin(path, i, true);
        if (i >= va.length) changes.push({ path: p, type: 'added', before: undefined, after: vb[i] });
        else if (i >= vb.length) changes.push({ path: p, type: 'removed', before: va[i], after: undefined });
        else walk(va[i], vb[i], p);
      }
      return;
    }

    if (va !== vb) {
      changes.push({ path: path || '(root)', type: 'changed', before: va, after: vb });
    }
  }

  walk(a, b, '');
  return changes;
}

export function diffJsonText(textA, textB) {
  let a;
  let b;
  try {
    a = JSON.parse(textA);
  } catch (err) {
    throw new Error(`First document is not valid JSON: ${err.message}`);
  }
  try {
    b = JSON.parse(textB);
  } catch (err) {
    throw new Error(`Second document is not valid JSON: ${err.message}`);
  }
  return diffJson(a, b);
}

export function formatDiff(changes) {
  if (changes.length === 0) return 'No differences.';
  return changes
    .map((c) => {
      if (c.type === 'added') return `+ ${c.path}: ${JSON.stringify(c.after)}`;
      if (c.type === 'removed') return `- ${c.path}: ${JSON.stringify(c.before)}`;
      return `~ ${c.path}: ${JSON.stringify(c.before)} -> ${JSON.stringify(c.after)}`;
    })
    .join('\n');
}
