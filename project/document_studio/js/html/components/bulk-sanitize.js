import { createBulkView } from '../../components/bulk-view.js';
import { bulkSanitizeHtml } from '../tools/bulk-sanitize.js';

export function createBulkSanitizeView() {
  return createBulkView({
    id: 'html-bulk-sanitize',
    title: 'Bulk HTML Sanitize',
    description: 'Strips scripts/dangerous tags and event-handler attributes from multiple HTML files at once.',
    fileAccept: '.html,.htm,text/html',
    run: (files) => {
      const results = bulkSanitizeHtml(files, 2);
      return results
        .map((r) => (r.ok ? `--- ${r.name} ---\n${r.output}` : `--- ${r.name} ---\nError: ${r.error}`))
        .join('\n\n');
    },
  });
}
