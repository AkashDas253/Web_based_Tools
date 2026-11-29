import { createBulkView } from '../../components/bulk-view.js';
import { bulkNamespaceCheck, formatBulkNamespaceCheck } from '../tools/bulk-namespace-check.js';

export function createBulkNamespaceCheckView() {
  return createBulkView({
    id: 'xml-bulk-namespace-check',
    title: 'Bulk XML Namespace Check',
    description: 'Checks that every namespace prefix is declared, across multiple XML files at once.',
    fileAccept: '.xml,application/xml,text/xml',
    run: (files) => formatBulkNamespaceCheck(bulkNamespaceCheck(files)),
  });
}
