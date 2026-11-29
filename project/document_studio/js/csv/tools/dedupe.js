import { parseCsvText, toCsvText } from './parse.js';

// Removes duplicate rows. If keyColumns is empty, the whole row (all
// columns) is the dedupe key. First occurrence wins.
export function dedupeRows(headers, data, keyColumns = []) {
  const cols = keyColumns.length > 0 ? keyColumns : headers;
  for (const col of keyColumns) {
    if (!headers.includes(col)) {
      throw new Error(`Column "${col}" not found. Available: ${headers.join(', ')}`);
    }
  }
  const seen = new Set();
  const out = [];
  for (const row of data) {
    const key = cols.map((c) => row[c]).join('\u0001');
    if (!seen.has(key)) {
      seen.add(key);
      out.push(row);
    }
  }
  return out;
}

export function dedupeCsvText(text, keyColumns = [], delimiter = ',') {
  const { headers, data } = parseCsvText(text, delimiter);
  const deduped = dedupeRows(headers, data, keyColumns);
  return toCsvText(headers, deduped, delimiter);
}
