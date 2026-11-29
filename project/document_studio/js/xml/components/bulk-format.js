import { createBulkView } from '../../components/bulk-view.js';
import { bulkFormatXml, summarizeBulkResults } from '../tools/bulk-format.js';

export function createBulkFormatView() {
  return createBulkView({
    id: 'xml-bulk-format',
    title: 'Bulk XML Format',
    description: 'Beautifies or minifies multiple XML files at once.',
    fileAccept: '.xml,application/xml,text/xml',
    extraInputs: [
      {
        name: 'mode',
        label: 'Mode',
        type: 'select',
        options: [
          { value: 'beautify', label: 'Beautify' },
          { value: 'minify', label: 'Minify' },
        ],
        default: 'beautify',
      },
    ],
    run: (files, { mode }) => {
      const results = bulkFormatXml(files, mode, 2);
      const body = results
        .map((r) => (r.ok ? `--- ${r.name} ---\n${r.output}` : `--- ${r.name} ---\nError: ${r.error}`))
        .join('\n\n');
      return `${summarizeBulkResults(results)}\n\n${body}`;
    },
  });
}
