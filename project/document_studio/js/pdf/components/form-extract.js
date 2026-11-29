import { createToolView } from '../../components/tool-view.js';
import { loadVendor } from '../import.js';
import { extractFormFieldsText } from '../tools/form-extract.js';

export function createFormExtractorView() {
  return createToolView({
    id: 'pdf-form-extract',
    title: 'PDF Form-Field Extractor',
    description: 'Extracts every fillable AcroForm field (name, type, current value) as JSON.',
    inputs: [
      { name: 'file', label: 'PDF file', type: 'file' },
    ],
    run: async ({ file }) => {
      if (!file) throw new Error('Choose a PDF file.');
      const PDFLib = await loadVendor('pdfLib');
      const bytes = new Uint8Array(await file.arrayBuffer());
      return extractFormFieldsText(PDFLib, bytes);
    },
  });
}
