import { createConverterView } from '../../components/converter-view.js';
import { jsonTextToXml } from '../tools/to-xml.js';

export function createToXmlView() {
  return createConverterView({
    id: 'json-to-xml',
    title: 'JSON to XML',
    description: 'Converts JSON to XML. Objects and arrays nest naturally. Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste JSON',
    fileAccept: '.json,application/json',
    convert: (text) => jsonTextToXml(text, 'root'),
  });
}
