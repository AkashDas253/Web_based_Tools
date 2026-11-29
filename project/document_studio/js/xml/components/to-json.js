import { createConverterView } from '../../components/converter-view.js';
import { xmlTextToJson } from '../tools/to-json.js';

export function createToJsonView() {
  return createConverterView({
    id: 'xml-to-json',
    title: 'XML to JSON',
    description: 'Converts XML to JSON (attributes become "@name" keys, repeated children become arrays). Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste XML text',
    fileAccept: '.xml,application/xml,text/xml',
    convert: (text) => xmlTextToJson(text),
  });
}
