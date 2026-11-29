// Extracts all text from a PDF via pdf.js. Requires a real rendering
// environment (canvas, worker support), so this is browser-only and is not
// covered by the Node unit tests — it is listed as a manual check instead.
export async function extractPdfText(pdfjsLib, bytes) {
  const doc = await pdfjsLib.getDocument({ data: bytes }).promise;
  const parts = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    parts.push(content.items.map((item) => item.str).join(' '));
  }
  return parts.join('\n\n');
}
