import { createBulkView } from '../../components/bulk-view.js';
import { bulkColumnStrip } from '../tools/bulk-column-strip.js';

export function createBulkColumnStripView() {
  return createBulkView({
    id: 'csv-bulk-column-strip',
    title: 'Bulk CSV Column Strip',
    description: 'Removes named column(s) from each selected file independently.',
    fileAccept: '.csv,text/csv',
    extraInputs: [
      { name: 'columns', label: 'Columns to remove (comma-separated)', type: 'text', default: '' },
    ],
    run: (files, { columns }) => {
      const cols = columns ? columns.split(',').map((c) => c.trim()).filter(Boolean) : [];
      const results = bulkColumnStrip(files, cols);
      return results
        .map((r) => (r.ok ? `--- ${r.name} ---\n${r.output}` : `--- ${r.name} ---\nError: ${r.error}`))
        .join('\n\n');
    },
  });
}
