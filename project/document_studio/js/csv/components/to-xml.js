import { createConverterView } from '../../components/converter-view.js';
import { csvTextToXml } from '../tools/to-xml.js';

export function createToXmlView() {
  return createConverterView({
    id: 'csv-to-xml',
    title: 'CSV to XML',
    description: 'Converts CSV rows into XML, each row as a <row> element. Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste CSV text',
    fileAccept: '.csv,text/csv',
    convert: (text) => csvTextToXml(text),
  });
}
