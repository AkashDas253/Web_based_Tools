// Formats or minifies multiple JSON documents at once.
// files: array of {name, content}. mode: 'beautify' | 'minify'. indent: spaces.
// Returns array of {name, ok, output, error}.
export function bulkFormat(files, mode = 'beautify', indent = 2) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Provide one or more files to format.');
  }
  return files.map((file) => {
    try {
      const value = JSON.parse(file.content);
      const output = mode === 'minify' ? JSON.stringify(value) : JSON.stringify(value, null, indent);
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
