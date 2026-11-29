// Parses CSV text into an array of row arrays (strings). Supports quoted
// fields with embedded delimiters, newlines, and escaped quotes (""), plus
// CRLF or LF line endings. The header row (if any) is just rows[0].
export function parseCsv(text, delimiter = ',') {
  if (typeof text !== 'string') throw new Error('CSV input must be text.');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  const len = text.length;

  function endField() {
    row.push(field);
    field = '';
  }
  function endRow() {
    endField();
    rows.push(row);
    row = [];
  }

  while (i < len) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"' && field === '') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === delimiter) {
      endField();
      i += 1;
      continue;
    }
    if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      endRow();
      i += 1;
      continue;
    }
    if (ch === '\n') {
      endRow();
      i += 1;
      continue;
    }
    field += ch;
    i += 1;
  }
  if (inQuotes) {
    throw new Error('Unterminated quoted field.');
  }
  if (field !== '' || row.length > 0) {
    endRow();
  }
  // Drop a single trailing fully-empty row caused by a final newline.
  if (rows.length > 0) {
    const last = rows[rows.length - 1];
    if (last.length === 1 && last[0] === '') rows.pop();
  }
  return rows;
}

function needsQuoting(value, delimiter) {
  return /["\n\r]/.test(value) || value.includes(delimiter);
}

export function serializeRows(rows, delimiter = ',') {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const s = cell === null || cell === undefined ? '' : String(cell);
          if (needsQuoting(s, delimiter)) {
            return `"${s.replace(/"/g, '""')}"`;
          }
          return s;
        })
        .join(delimiter)
    )
    .join('\n');
}

// Converts parsed rows (first row = header) into {headers, data}, where
// data is an array of objects. Short rows are padded with '', long rows
// have extra cells dropped (both are tolerated, not errors).
export function rowsToObjects(rows) {
  if (rows.length === 0) return { headers: [], data: [] };
  const headers = rows[0];
  const data = rows.slice(1).map((row) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = row[idx] !== undefined ? row[idx] : '';
    });
    return obj;
  });
  return { headers, data };
}

export function objectsToRows(headers, data) {
  const rows = [headers];
  for (const obj of data) {
    rows.push(headers.map((h) => (obj[h] !== undefined && obj[h] !== null ? String(obj[h]) : '')));
  }
  return rows;
}

export function parseCsvText(text, delimiter = ',') {
  const rows = parseCsv(text, delimiter);
  return rowsToObjects(rows);
}

export function toCsvText(headers, data, delimiter = ',') {
  return serializeRows(objectsToRows(headers, data), delimiter);
}
