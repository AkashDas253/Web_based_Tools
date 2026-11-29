import { parseCsvText, toCsvText } from './parse.js';

function sameHeaders(a, b) {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((h) => setB.has(h));
}

// Merges multiple CSV files that share the same header set (order-insensitive)
// into one CSV using the first file's header order. Throws naming any file
// whose headers don't match.
export function bulkMergeCsv(files, delimiter = ',') {
  if (!Array.isArray(files) || files.length < 2) {
    throw new Error('Provide at least two files to merge.');
  }
  const parsed = files.map((f) => {
    try {
      return { name: f.name, ...parseCsvText(f.content, delimiter) };
    } catch (err) {
      throw new Error(`${f.name}: ${err.message}`);
    }
  });
  const baseHeaders = parsed[0].headers;
  const mismatched = parsed.slice(1).filter((p) => !sameHeaders(p.headers, baseHeaders));
  if (mismatched.length > 0) {
    throw new Error(
      `Header mismatch in: ${mismatched.map((m) => m.name).join(', ')}. All files must share the same columns as "${parsed[0].name}" (${baseHeaders.join(', ')}).`
    );
  }
  const merged = parsed.flatMap((p) => p.data);
  return toCsvText(baseHeaders, merged, delimiter);
}
