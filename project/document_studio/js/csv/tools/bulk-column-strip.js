import { parseCsvText, toCsvText } from './parse.js';

export function bulkColumnStrip(files, columnsToRemove, delimiter = ',') {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Provide one or more files to process.');
  }
  if (!Array.isArray(columnsToRemove) || columnsToRemove.length === 0) {
    throw new Error('Provide at least one column name to remove.');
  }
  return files.map((file) => {
    try {
      const { headers, data } = parseCsvText(file.content, delimiter);
      const keepHeaders = headers.filter((h) => !columnsToRemove.includes(h));
      const newData = data.map((row) => {
        const out = {};
        keepHeaders.forEach((h) => {
          out[h] = row[h];
        });
        return out;
      });
      return { name: file.name, ok: true, output: toCsvText(keepHeaders, newData, delimiter), error: null };
    } catch (err) {
      return { name: file.name, ok: false, output: null, error: err.message };
    }
  });
}
