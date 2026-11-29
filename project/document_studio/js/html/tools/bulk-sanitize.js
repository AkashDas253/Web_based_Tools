import { sanitizeHtml } from './sanitize.js';

export function bulkSanitizeHtml(files, indent = 2) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Provide one or more files to sanitize.');
  }
  return files.map((file) => {
    try {
      return { name: file.name, ok: true, output: sanitizeHtml(file.content, indent), error: null };
    } catch (err) {
      return { name: file.name, ok: false, output: null, error: err.message };
    }
  });
}
