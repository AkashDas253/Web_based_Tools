function csvEscape(value) {
  if (value === null || value === undefined) return '';
  const s = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// Converts an array of flat (or shallow) objects into CSV text. The header
// row is the union of all keys found, in first-seen order.
export function jsonToCsv(data, delimiter = ',') {
  if (!Array.isArray(data)) {
    throw new Error('JSON to CSV requires an array of objects.');
  }
  if (data.length === 0) return '';

  const headers = [];
  const seen = new Set();
  for (const row of data) {
    if (row === null || typeof row !== 'object' || Array.isArray(row)) {
      throw new Error('Each array item must be an object to convert to CSV rows.');
    }
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
    }
  }

  const lines = [headers.map(csvEscape).join(delimiter)];
  for (const row of data) {
    lines.push(headers.map((h) => csvEscape(row[h])).join(delimiter));
  }
  return lines.join('\n');
}

export function jsonTextToCsv(text, delimiter = ',') {
  let value;
  try {
    value = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err.message}`);
  }
  return jsonToCsv(value, delimiter);
}
