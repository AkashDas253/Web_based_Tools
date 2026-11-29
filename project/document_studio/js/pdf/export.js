import { createPdfEditor } from './components/editor.js';
import { createTextExtractorView } from './components/extract-text.js';
import { createMetadataEditorView } from './components/metadata-editor.js';
import { createFormExtractorView } from './components/form-extract.js';
import { createMergerView } from './components/merger.js';
import { createSplitterView } from './components/splitter.js';

export const components = [
  {
    id: 'pdf-editor',
    title: 'PDF Editor',
    group: 'PDF — Editor',
    summary: 'View pages, highlight/underline/strikethrough text, draw shapes/whiteout, add notes, download.',
    component: createPdfEditor(),
  },
  {
    id: 'pdf-text-extractor',
    title: 'PDF Text Extractor',
    group: 'PDF — Standalone',
    summary: 'Extract all text from a PDF.',
    component: createTextExtractorView(),
  },
  {
    id: 'pdf-metadata-editor',
    title: 'PDF Metadata Viewer / Editor',
    group: 'PDF — Standalone',
    summary: 'View and edit title/author/subject/keywords, download updated.',
    component: createMetadataEditorView(),
  },
  {
    id: 'pdf-form-extract',
    title: 'PDF Form-Field Extractor',
    group: 'PDF — Standalone',
    summary: 'Extract fillable form fields as JSON.',
    component: createFormExtractorView(),
  },
  {
    id: 'pdf-merger',
    title: 'PDF Merger',
    group: 'PDF — Bulk/Extra',
    summary: 'Combine multiple PDFs into one.',
    component: createMergerView(),
  },
  {
    id: 'pdf-splitter',
    title: 'PDF Splitter',
    group: 'PDF — Bulk/Extra',
    summary: 'Extract page ranges into separate downloadable files.',
    component: createSplitterView(),
  },
];
