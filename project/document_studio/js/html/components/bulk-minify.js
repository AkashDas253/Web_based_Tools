import { createBulkView } from '../../components/bulk-view.js';
import { bulkMinifyHtml, summarizeBulkResults } from '../tools/bulk-minify.js';

export function createBulkMinifyView() {
  return createBulkView({
    id: 'html-bulk-minify',
    title: 'Bulk HTML Minify',
    description: 'Minifies or beautifies multiple HTML files at once.',
    fileAccept: '.html,.htm,text/html',
    extraInputs: [
      {
        name: 'mode',
        label: 'Mode',
        type: 'select',
        options: [
          { value: 'minify', label: 'Minify' },
          { value: 'beautify', label: 'Beautify' },
        ],
        default: 'minify',
      },
    ],
    run: (files, { mode }) => {
      const results = bulkMinifyHtml(files, mode, 2);
      const body = results
        .map((r) => (r.ok ? `--- ${r.name} ---\n${r.output}` : `--- ${r.name} ---\nError: ${r.error}`))
        .join('\n\n');
      return `${summarizeBulkResults(results)}\n\n${body}`;
    },
  });
}
