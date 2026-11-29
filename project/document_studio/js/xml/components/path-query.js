import { createToolView } from '../../components/tool-view.js';
import { queryXmlPathText } from '../tools/path-query.js';

export function createPathQueryView() {
  return createToolView({
    id: 'xml-path-query',
    title: 'XML XPath Query',
    description: 'Extracts a value by a simple path, e.g. "/root/items/item[2]/name" or "/root/item/@id". Names, positional [n] indices, and a trailing @attr only — no wildcards or predicates.',
    inputs: [
      { name: 'text', label: 'XML text', type: 'textarea', rows: 10 },
      { name: 'path', label: 'Path', type: 'text', default: '' },
    ],
    run: ({ text, path }) => {
      if (!path) throw new Error('Enter a path, e.g. /root/items/item[1]/name');
      return queryXmlPathText(text, path);
    },
  });
}
