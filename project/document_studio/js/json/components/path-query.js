import { createToolView } from '../../components/tool-view.js';
import { queryPathText } from '../tools/path-query.js';

export function createPathQueryView() {
  return createToolView({
    id: 'json-path-query',
    title: 'JSON Path Query',
    description: 'Extracts a value by path, e.g. "a.b[0].c" or "$.a.b[0][\'c\']". Dot keys and bracket indices only; no wildcards.',
    inputs: [
      { name: 'text', label: 'JSON text', type: 'textarea', rows: 10 },
      { name: 'path', label: 'Path', type: 'text', default: '' },
    ],
    run: ({ text, path }) => {
      if (!path) throw new Error('Enter a path, e.g. a.b[0].c');
      return queryPathText(text, path);
    },
  });
}
