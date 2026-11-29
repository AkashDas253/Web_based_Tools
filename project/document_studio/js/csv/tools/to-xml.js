import { parseCsvText } from './parse.js';

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isValidTagName(name) {
  return /^[A-Za-z_][A-Za-z0-9_.-]*$/.test(name);
}

export function csvTextToXml(text, delimiter = ',', rootName = 'rows', rowName = 'row') {
  const { headers, data } = parseCsvText(text, delimiter);
  const root = isValidTagName(rootName) ? rootName : 'rows';
  const row = isValidTagName(rowName) ? rowName : 'row';
  const body = data
    .map((r) => {
      const cells = headers
        .map((h) => {
          const tag = isValidTagName(h) ? h : 'field';
          return `    <${tag}>${xmlEscape(r[h])}</${tag}>`;
        })
        .join('\n');
      return `  <${row}>\n${cells}\n  </${row}>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<${root}>\n${body}\n</${root}>`;
}
