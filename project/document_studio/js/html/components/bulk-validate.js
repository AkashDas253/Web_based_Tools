import { createBulkView } from '../../components/bulk-view.js';
import { bulkValidateHtml, formatBulkValidation } from '../tools/bulk-validate.js';

export function createBulkValidateView() {
  return createBulkView({
    id: 'html-bulk-validate',
    title: 'Bulk HTML Validate',
    description: 'Checks tag balance across multiple HTML files at once and reports pass/fail for each.',
    fileAccept: '.html,.htm,text/html',
    run: (files) => formatBulkValidation(bulkValidateHtml(files)),
  });
}
