import { createConverterView } from '../../components/converter-view.js';
import { csvTextToHtmlTable } from '../tools/to-html.js';

export function createToHtmlView() {
  return createConverterView({
    id: 'csv-to-html',
    title: 'CSV to HTML Table',
    description: 'Converts CSV into an HTML <table>. Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste CSV text',
    fileAccept: '.csv,text/csv',
    convert: (text) => csvTextToHtmlTable(text),
  });
}
