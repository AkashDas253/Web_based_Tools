import { parseCsvText, toCsvText } from './parse.js';
import { dedupeRows } from './dedupe.js';

export function bulkDedupeCsv(files, keyColumns = [], delimiter = ',') {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Provide one or more files to de-duplicate.');
  }
  return files.map((file) => {
    try {
      const { headers, data } = parseCsvText(file.content, delimiter);
      const deduped = dedupeRows(headers, data, keyColumns);
      const removed = data.length - deduped.length;
      return {
        name: file.name,
        ok: true,
        output: toCsvText(headers, deduped, delimiter),
        removed,
        error: null,
      };
    } catch (err) {
      return { name: file.name, ok: false, output: null, removed: 0, error: err.message };
    }
  });
}
