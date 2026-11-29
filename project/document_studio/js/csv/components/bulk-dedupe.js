import { createBulkView } from '../../components/bulk-view.js';
import { bulkDedupeCsv } from '../tools/bulk-dedupe.js';

export function createBulkDedupeView() {
  return createBulkView({
    id: 'csv-bulk-dedupe',
    title: 'Bulk CSV De-duplicate',
    description: 'Removes duplicate rows from each selected file independently.',
    fileAccept: '.csv,text/csv',
    extraInputs: [
      { name: 'keyColumns', label: 'Key columns (comma-separated, optional)', type: 'text', default: '' },
    ],
    run: (files, { keyColumns }) => {
      const cols = keyColumns ? keyColumns.split(',').map((c) => c.trim()).filter(Boolean) : [];
      const results = bulkDedupeCsv(files, cols);
      return results
        .map((r) => (r.ok ? `--- ${r.name} (removed ${r.removed}) ---\n${r.output}` : `--- ${r.name} ---\nError: ${r.error}`))
        .join('\n\n');
    },
  });
}
