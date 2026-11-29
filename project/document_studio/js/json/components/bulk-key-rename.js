import { createBulkView } from '../../components/bulk-view.js';
import { bulkKeyRename } from '../tools/bulk-key-rename.js';

export function createBulkKeyRenameView() {
  return createBulkView({
    id: 'json-bulk-key-rename',
    title: 'Bulk JSON Key Rename',
    description: 'Renames a key everywhere it appears (including nested) across multiple JSON files.',
    fileAccept: '.json,application/json',
    extraInputs: [
      { name: 'fromKey', label: 'Rename key', type: 'text', default: '' },
      { name: 'toKey', label: 'To', type: 'text', default: '' },
    ],
    run: (files, { fromKey, toKey }) => {
      if (!fromKey || !toKey) throw new Error('Enter both the key to rename and its replacement.');
      const results = bulkKeyRename(files, fromKey, toKey);
      return results
        .map((r) => (r.ok ? `--- ${r.name} ---\n${r.output}` : `--- ${r.name} ---\nError: ${r.error}`))
        .join('\n\n');
    },
  });
}
