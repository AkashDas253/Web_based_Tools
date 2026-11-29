import { createBulkView } from '../../components/bulk-view.js';
import { bulkValidateXml, formatBulkValidation } from '../tools/bulk-validate.js';

export function createBulkValidateView() {
  return createBulkView({
    id: 'xml-bulk-validate',
    title: 'Bulk XML Validate',
    description: 'Checks well-formedness of multiple XML files at once and reports pass/fail for each.',
    fileAccept: '.xml,application/xml,text/xml',
    run: (files) => formatBulkValidation(bulkValidateXml(files)),
  });
}
