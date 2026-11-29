import { parseCsvText } from './parse.js';

function htmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function csvTextToHtmlTable(text, delimiter = ',') {
  const { headers, data } = parseCsvText(text, delimiter);
  const thead = `  <thead>\n    <tr>${headers.map((h) => `<th>${htmlEscape(h)}</th>`).join('')}</tr>\n  </thead>`;
  const bodyRows = data
    .map((row) => `    <tr>${headers.map((h) => `<td>${htmlEscape(row[h])}</td>`).join('')}</tr>`)
    .join('\n');
  const tbody = `  <tbody>\n${bodyRows}\n  </tbody>`;
  return `<table>\n${thead}\n${tbody}\n</table>`;
}
