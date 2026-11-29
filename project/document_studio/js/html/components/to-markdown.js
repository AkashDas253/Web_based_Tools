import { createConverterView } from '../../components/converter-view.js';
import { htmlToMarkdown } from '../tools/to-markdown.js';

export function createToMarkdownView() {
  return createConverterView({
    id: 'html-to-markdown',
    title: 'HTML to Markdown',
    description: 'Converts a practical subset of HTML (headings, paragraphs, bold/italic/code/links/images, lists, blockquotes, code blocks, tables) to Markdown. Enable bulk mode to convert multiple files at once.',
    placeholder: 'Paste HTML text',
    fileAccept: '.html,.htm,text/html',
    convert: (text) => htmlToMarkdown(text),
  });
}
