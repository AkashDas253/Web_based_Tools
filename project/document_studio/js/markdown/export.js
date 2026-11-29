import { mount, unmount } from './components/markdown_editor.js';

export const components = [
  {
    id: 'markdown-editor',
    title: 'Markdown Editor',
    group: 'Markdown — Editor',
    summary: 'Edit Markdown with a live sanitized preview: GFM, math (KaTeX), Mermaid diagrams, and code highlighting.',
    component: { mount, unmount },
  },
];
