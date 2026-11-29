import { createToolView } from '../../components/tool-view.js';
import { checkNamespacesText } from '../tools/namespace-check.js';

export function createNamespaceCheckerView() {
  return createToolView({
    id: 'xml-namespace-checker',
    title: 'XML Namespace Checker',
    description: 'Checks that every namespace prefix used (on elements or attributes) is declared by an xmlns:prefix on that element or an ancestor.',
    inputs: [
      { name: 'text', label: 'XML text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => {
      const result = checkNamespacesText(text);
      if (!result.valid) throw new Error(result.message);
      return result.message;
    },
  });
}
