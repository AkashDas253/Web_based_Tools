import { minifyHtmlText, formatHtmlText } from './parse.js';

export function bulkMinifyHtml(files, mode = 'minify', indent = 2) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Provide one or more files to process.');
  }
  return files.map((file) => {
    try {
      const output = mode === 'beautify' ? formatHtmlText(file.content, indent) : minifyHtmlText(file.content);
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
