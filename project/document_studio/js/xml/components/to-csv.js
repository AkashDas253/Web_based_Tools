import { createConverterView } from '../../components/converter-view.js';
import { xmlToCsv } from '../tools/to-csv.js';

export function createToCsvView() {
  return createConverterView({
    id: 'xml-to-csv',
    title: 'XML to CSV',
    description: 'Converts simple, flat XML (root > repeated row elements > leaf fields, no nesting) to CSV. Nested or irregular structures are rejected with an error rather than silently flattened. Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste flat, tabular XML, e.g. <rows><row><a>1</a><b>2</b></row></rows>',
    fileAccept: '.xml,application/xml,text/xml',
    convert: (text) => xmlToCsv(text),
  });
}
