import { createBulkView } from '../../components/bulk-view.js';
import { bulkValidate, formatBulkValidation } from '../tools/bulk-validate.js';

export function createBulkValidateView() {
  return createBulkView({
    id: 'json-bulk-validate',
    title: 'Bulk JSON Validate',
    description: 'Validates multiple JSON files at once and reports pass/fail for each.',
    fileAccept: '.json,application/json',
    run: (files) => formatBulkValidation(bulkValidate(files)),
  });
}
