import { createToolView } from '../../components/tool-view.js';
import { dedupeCsvText } from '../tools/dedupe.js';

export function createDeduplicatorView() {
  return createToolView({
    id: 'csv-deduplicator',
    title: 'CSV De-duplicator',
    description: 'Removes duplicate rows. Leave the key columns blank to compare whole rows, or list column names (comma-separated) to dedupe by those only.',
    inputs: [
      { name: 'text', label: 'CSV text', type: 'textarea', rows: 12 },
      { name: 'keyColumns', label: 'Key columns (comma-separated, optional)', type: 'text', default: '' },
    ],
    run: ({ text, keyColumns }) => {
      const cols = keyColumns ? keyColumns.split(',').map((c) => c.trim()).filter(Boolean) : [];
      return dedupeCsvText(text, cols);
    },
  });
}
