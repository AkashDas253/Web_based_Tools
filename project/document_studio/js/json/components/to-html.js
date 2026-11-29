import { createConverterView } from '../../components/converter-view.js';
import { jsonTextToHtmlTable } from '../tools/to-html.js';

export function createToHtmlView() {
  return createConverterView({
    id: 'json-to-html',
    title: 'JSON to HTML Table',
    description: 'Converts a JSON array of objects into an HTML <table>. Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste a JSON array of objects',
    fileAccept: '.json,application/json',
    convert: (text) => jsonTextToHtmlTable(text),
  });
}
