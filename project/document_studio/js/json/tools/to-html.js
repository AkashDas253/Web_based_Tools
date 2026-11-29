function htmlEscape(value) {
  if (value === null || value === undefined) return '';
  const s = typeof value === 'object' ? JSON.stringify(value) : String(value);
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Converts an array of objects into an HTML <table> string. Non-array input
// (a single object) is treated as a one-row table.
export function jsonToHtmlTable(data) {
  const rows = Array.isArray(data) ? data : [data];
  if (rows.length === 0) return '<table></table>';

  const headers = [];
  const seen = new Set();
  for (const row of rows) {
    if (row === null || typeof row !== 'object' || Array.isArray(row)) {
      throw new Error('Each item must be an object to render as a table row.');
    }
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
    }
  }

  const thead = `  <thead>\n    <tr>${headers.map((h) => `<th>${htmlEscape(h)}</th>`).join('')}</tr>\n  </thead>`;
  const bodyRows = rows
    .map((row) => `    <tr>${headers.map((h) => `<td>${htmlEscape(row[h])}</td>`).join('')}</tr>`)
    .join('\n');
  const tbody = `  <tbody>\n${bodyRows}\n  </tbody>`;

  return `<table>\n${thead}\n${tbody}\n</table>`;
}

export function jsonTextToHtmlTable(text) {
  let value;
  try {
    value = JSON.parse(text);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err.message}`);
  }
  return jsonToHtmlTable(value);
}
