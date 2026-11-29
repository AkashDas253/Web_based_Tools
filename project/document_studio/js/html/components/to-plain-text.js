import { createConverterView } from '../../components/converter-view.js';
import { extractText } from '../tools/extract-text.js';

export function createToPlainTextView() {
  return createConverterView({
    id: 'html-to-plain-text',
    title: 'HTML to Plain Text',
    description: 'Strips all tags, keeping readable text with paragraph/line breaks. Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste HTML text',
    fileAccept: '.html,.htm,text/html',
    convert: (text) => extractText(text),
  });
}
