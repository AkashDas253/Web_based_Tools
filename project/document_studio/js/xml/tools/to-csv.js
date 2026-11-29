import { parseXml } from './parse.js';

function csvEscape(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function textContent(node) {
  return node.children
    .filter((c) => c.type === 'text' || c.type === 'cdata')
    .map((c) => c.value)
    .join('')
    .trim();
}

// Converts simple, flat tabular XML (root > repeated row elements > leaf
// field elements, no nesting) into CSV. Anything deeper is rejected with a
// clear error rather than silently flattened — this is documented as a
// deliberate limitation, not a bug.
export function xmlToCsv(text) {
  const root = parseXml(text);
  const rowElements = root.children.filter((c) => c.type === 'element');
  if (rowElements.length === 0) {
    throw new Error(`No row elements found under <${root.name}>. Expected a flat, repeated-row structure.`);
  }

  const rows = [];
  const headers = [];
  const seen = new Set();
  rowElements.forEach((rowEl, idx) => {
    const fields = rowEl.children.filter((c) => c.type === 'element');
    for (const field of fields) {
      const grandchildren = field.children.filter((c) => c.type === 'element');
      if (grandchildren.length > 0) {
        throw new Error(
          `Row ${idx + 1} (<${rowEl.name}>) has a nested element <${field.name}> with its own child elements. XML to CSV only supports flat rows (row > leaf fields, no nesting).`
        );
      }
      if (!seen.has(field.name)) {
        seen.add(field.name);
        headers.push(field.name);
      }
    }
    const obj = {};
    for (const field of fields) {
      obj[field.name] = textContent(field);
    }
    rows.push(obj);
  });

  const lines = [headers.map(csvEscape).join(',')];
  for (const row of rows) {
    lines.push(headers.map((h) => csvEscape(row[h])).join(','));
  }
  return lines.join('\n');
}
