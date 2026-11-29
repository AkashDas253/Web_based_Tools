import { createBulkView } from '../../components/bulk-view.js';
import { bulkMergeCsv } from '../tools/bulk-merge.js';

export function createBulkMergeView() {
  return createBulkView({
    id: 'csv-bulk-merge',
    title: 'Bulk CSV Merge',
    description: 'Combines multiple CSV files that share the same columns into one. Select two or more files.',
    fileAccept: '.csv,text/csv',
    run: (files) => bulkMergeCsv(files),
  });
}
