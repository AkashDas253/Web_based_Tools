import { parseCsvText } from './parse.js';

export function computeStats(headers, data) {
  const columns = headers.map((h) => {
    const values = data.map((row) => row[h]);
    const nonBlank = values.filter((v) => v !== '');
    const blankCount = values.length - nonBlank.length;
    const distinct = new Set(values).size;
    const numeric = nonBlank.length > 0 && nonBlank.every((v) => !Number.isNaN(Number(v)));
    const col = { name: h, blankCount, distinctCount: distinct, numeric };
    if (numeric) {
      const nums = nonBlank.map(Number);
      col.min = Math.min(...nums);
      col.max = Math.max(...nums);
      col.avg = nums.reduce((a, b) => a + b, 0) / nums.length;
    }
    return col;
  });
  return { rowCount: data.length, columnCount: headers.length, columns };
}

export function formatStats(stats) {
  const lines = [`Rows: ${stats.rowCount}`, `Columns: ${stats.columnCount}`, ''];
  for (const col of stats.columns) {
    const parts = [`distinct=${col.distinctCount}`, `blank=${col.blankCount}`];
    if (col.numeric) {
      parts.push(`min=${col.min}`, `max=${col.max}`, `avg=${col.avg.toFixed(2)}`);
    }
    lines.push(`${col.name}: ${parts.join(', ')}`);
  }
  return lines.join('\n');
}

export function statsCsvText(text, delimiter = ',') {
  const { headers, data } = parseCsvText(text, delimiter);
  return formatStats(computeStats(headers, data));
}
