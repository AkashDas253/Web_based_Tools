import { validateJson } from './validate.js';

// Validates multiple JSON documents at once.
// files: array of {name, content}. Returns array of {name, valid, message}.
export function bulkValidate(files) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Provide one or more files to validate.');
  }
  return files.map((file) => {
    try {
      const result = validateJson(file.content);
      return { name: file.name, valid: result.valid, message: result.message };
    } catch (err) {
      return { name: file.name, valid: false, message: err.message };
    }
  });
}

export function formatBulkValidation(results) {
  return results.map((r) => `${r.valid ? 'OK' : 'FAIL'}  ${r.name}: ${r.message}`).join('\n');
}
