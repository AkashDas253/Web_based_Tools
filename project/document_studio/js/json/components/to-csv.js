import { createConverterView } from '../../components/converter-view.js';
import { jsonTextToCsv } from '../tools/to-csv.js';

export function createToCsvView() {
  return createConverterView({
    id: 'json-to-csv',
    title: 'JSON to CSV',
    description: 'Converts a JSON array of objects to CSV. Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste a JSON array of objects',
    fileAccept: '.json,application/json',
    convert: (text) => jsonTextToCsv(text),
  });
}
