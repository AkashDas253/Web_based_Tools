import { createToolView } from '../../components/tool-view.js';
import { validateXml } from '../tools/validate.js';

export function createValidatorView() {
  return createToolView({
    id: 'xml-validator',
    title: 'XML Validator',
    description: 'Checks XML for well-formedness (not DTD/schema validity) and reports the line and column of any error.',
    inputs: [
      { name: 'text', label: 'XML text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => {
      const result = validateXml(text);
      if (!result.valid) throw new Error(result.message);
      return result.message;
    },
  });
}
