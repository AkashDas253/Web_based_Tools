import { parseXml } from './parse.js';
import { checkNamespaces } from './namespace-check.js';

export function bulkNamespaceCheck(files) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Provide one or more files to check.');
  }
  return files.map((file) => {
    try {
      const root = parseXml(file.content);
      const result = checkNamespaces(root);
      return { name: file.name, valid: result.valid, message: result.message };
    } catch (err) {
      return { name: file.name, valid: false, message: `Not well-formed: ${err.message}` };
    }
  });
}

export function formatBulkNamespaceCheck(results) {
  return results.map((r) => `${r.valid ? 'OK' : 'FAIL'}  ${r.name}: ${r.message}`).join('\n');
}
