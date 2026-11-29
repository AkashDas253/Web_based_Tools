import { createToolView } from '../../components/tool-view.js';
import { sanitizeHtml } from '../tools/sanitize.js';

export function createSanitizerView() {
  return createToolView({
    id: 'html-sanitizer',
    title: 'HTML Sanitizer',
    description: 'Strips <script>/<style>/<iframe>/<object>/<embed>/<base>, removes event-handler attributes, and neutralizes javascript: URLs. A practical cleanup pass, not a security-audited sanitizer for untrusted web content.',
    inputs: [
      { name: 'text', label: 'HTML text', type: 'textarea', rows: 12 },
    ],
    run: ({ text }) => sanitizeHtml(text),
  });
}
