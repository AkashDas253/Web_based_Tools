import { createToolView } from '../../components/tool-view.js';
import { loadVendor } from '../import.js';
import { extractPdfText } from '../tools/extract-text.js';

export function createTextExtractorView() {
  return createToolView({
    id: 'pdf-text-extractor',
    title: 'PDF Text Extractor',
    description: 'Extracts all text from a PDF. Scanned/image-only PDFs with no embedded text layer will return nothing.',
    inputs: [
      { name: 'file', label: 'PDF file', type: 'file' },
    ],
    run: async ({ file }) => {
      if (!file) throw new Error('Choose a PDF file.');
      const pdfjsLib = await loadVendor('pdfjs');
      const bytes = new Uint8Array(await file.arrayBuffer());
      const text = await extractPdfText(pdfjsLib, bytes);
      if (!text.trim()) throw new Error('No extractable text found (the PDF may be scanned/image-only).');
      return text;
    },
  });
}
