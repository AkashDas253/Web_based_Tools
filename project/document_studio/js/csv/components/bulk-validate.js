import { createBulkView } from '../../components/bulk-view.js';
import { bulkValidateCsv, formatBulkValidation } from '../tools/bulk-validate.js';

export function createBulkValidateView() {
  return createBulkView({
    id: 'csv-bulk-validate',
    title: 'Bulk CSV Validate',
    description: 'Validates multiple CSV files at once and reports pass/fail for each.',
    fileAccept: '.csv,text/csv',
    run: (files) => formatBulkValidation(bulkValidateCsv(files)),
  });
}
