import { createConverterView } from '../../components/converter-view.js';
import { csvTextToJson } from '../tools/to-json.js';

export function createToJsonView() {
  return createConverterView({
    id: 'csv-to-json',
    title: 'CSV to JSON',
    description: 'Converts CSV rows into a JSON array of objects. Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste CSV text',
    fileAccept: '.csv,text/csv',
    convert: (text) => csvTextToJson(text),
  });
}
