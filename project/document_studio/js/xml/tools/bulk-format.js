import { formatXmlText, minifyXmlText } from './parse.js';

export function bulkFormatXml(files, mode = 'beautify', indent = 2) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Provide one or more files to format.');
  }
  return files.map((file) => {
    try {
      const output = mode === 'minify' ? minifyXmlText(file.content) : formatXmlText(file.content, indent);
      return { name: file.name, ok: true, output, error: null };
    } catch (err) {
      return { name: file.name, ok: false, output: null, error: err.message };
    }
  });
}

export function summarizeBulkResults(results) {
  const okCount = results.filter((r) => r.ok).length;
  return `${okCount}/${results.length} file(s) processed successfully.`;
}
