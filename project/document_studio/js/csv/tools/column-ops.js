import { parseCsvText, toCsvText } from './parse.js';

// Splits one column into several by a separator. New columns are inserted
// where the original column was; the original column is removed.
export function splitColumn(headers, data, column, separator, newNames) {
  const idx = headers.indexOf(column);
  if (idx === -1) throw new Error(`Column "${column}" not found. Available: ${headers.join(', ')}`);
  if (!separator) throw new Error('Provide a separator to split on.');

  const names = newNames && newNames.length > 0 ? newNames : null;
  let maxParts = 0;
  const splitValues = data.map((row) => {
    const parts = String(row[column]).split(separator);
    maxParts = Math.max(maxParts, parts.length);
    return parts;
  });
  const finalNames = names && names.length >= maxParts ? names.slice(0, maxParts) : Array.from({ length: maxParts }, (_, i) => `${column}_${i + 1}`);

  const newHeaders = [...headers.slice(0, idx), ...finalNames, ...headers.slice(idx + 1)];
  const newData = data.map((row, rowIdx) => {
    const out = {};
    headers.forEach((h, i) => {
      if (i === idx) return;
      out[h] = row[h];
    });
    const parts = splitValues[rowIdx];
    finalNames.forEach((name, i) => {
      out[name] = parts[i] !== undefined ? parts[i] : '';
    });
    // Rebuild in newHeaders order.
    const ordered = {};
    newHeaders.forEach((h) => {
      ordered[h] = out[h] !== undefined ? out[h] : '';
    });
    return ordered;
  });
  return { headers: newHeaders, data: newData };
}

// Merges multiple columns into one, joined by separator. The merged column
// replaces the first of the merged columns' position; the others are removed.
export function mergeColumns(headers, data, columns, separator, newName) {
  if (!Array.isArray(columns) || columns.length < 2) {
    throw new Error('Provide at least two columns to merge.');
  }
  for (const col of columns) {
    if (!headers.includes(col)) throw new Error(`Column "${col}" not found. Available: ${headers.join(', ')}`);
  }
  const finalName = newName || columns.join('_');
  const firstIdx = Math.min(...columns.map((c) => headers.indexOf(c)));
  const keepHeaders = headers.filter((h) => !columns.includes(h));
  const insertIdx = headers.slice(0, firstIdx).filter((h) => !columns.includes(h)).length;
  const newHeaders = [...keepHeaders.slice(0, insertIdx), finalName, ...keepHeaders.slice(insertIdx)];

  const newData = data.map((row) => {
    const merged = columns.map((c) => row[c]).join(separator);
    const out = {};
    newHeaders.forEach((h) => {
      out[h] = h === finalName ? merged : row[h];
    });
    return out;
  });
  return { headers: newHeaders, data: newData };
}

export function splitColumnText(text, column, separator, newNames, delimiter = ',') {
  const { headers, data } = parseCsvText(text, delimiter);
  const result = splitColumn(headers, data, column, separator, newNames);
  return toCsvText(result.headers, result.data, delimiter);
}

export function mergeColumnsText(text, columns, separator, newName, delimiter = ',') {
  const { headers, data } = parseCsvText(text, delimiter);
  const result = mergeColumns(headers, data, columns, separator, newName);
  return toCsvText(result.headers, result.data, delimiter);
}
