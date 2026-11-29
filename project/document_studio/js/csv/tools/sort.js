import { parseCsvText, toCsvText } from './parse.js';

function isNumericColumn(data, column) {
  return data.length > 0 && data.every((row) => row[column] === '' || !Number.isNaN(Number(row[column])));
}

export function sortRows(headers, data, column, order = 'asc') {
  if (!headers.includes(column)) {
    throw new Error(`Column "${column}" not found. Available: ${headers.join(', ')}`);
  }
  const numeric = isNumericColumn(data, column);
  const sorted = [...data].sort((a, b) => {
    const av = a[column];
    const bv = b[column];
    let cmp;
    if (numeric) {
      cmp = (Number(av) || 0) - (Number(bv) || 0);
    } else {
      cmp = String(av).localeCompare(String(bv));
    }
    return order === 'desc' ? -cmp : cmp;
  });
  return sorted;
}

export function sortCsvText(text, column, order = 'asc', delimiter = ',') {
  const { headers, data } = parseCsvText(text, delimiter);
  const sorted = sortRows(headers, data, column, order);
  return toCsvText(headers, sorted, delimiter);
}
