// Parses a range spec like "1-3,5,8-10" into a sorted list of distinct,
// 1-based page numbers, validated against pageCount.
export function parsePageRanges(spec, pageCount) {
  if (typeof spec !== 'string' || spec.trim() === '') {
    throw new Error('Enter at least one page or page range, e.g. 1-3,5,8-10.');
  }
  const pages = new Set();
  for (const part of spec.split(',').map((s) => s.trim()).filter(Boolean)) {
    const rangeMatch = /^(\d+)-(\d+)$/.exec(part);
    const singleMatch = /^(\d+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end > pageCount || start > end) {
        throw new Error(`Invalid range "${part}" for a ${pageCount}-page document.`);
      }
      for (let p = start; p <= end; p += 1) pages.add(p);
    } else if (singleMatch) {
      const p = Number(singleMatch[1]);
      if (p < 1 || p > pageCount) throw new Error(`Page ${p} is out of range for a ${pageCount}-page document.`);
      pages.add(p);
    } else {
      throw new Error(`Invalid range segment "${part}".`);
    }
  }
  return [...pages].sort((a, b) => a - b);
}

// Splits one PDF into separate single-range PDFs, one per comma-separated
// segment of `spec` (so "1-3,5" produces two output files: pages 1-3, and
// page 5), each returned as {name, bytes}.
export async function splitPdf(PDFLib, bytes, spec, baseName = 'document') {
  const doc = await PDFLib.PDFDocument.load(bytes);
  const pageCount = doc.getPageCount();
  const segments = spec.split(',').map((s) => s.trim()).filter(Boolean);
  if (segments.length === 0) {
    throw new Error('Enter at least one page or page range, e.g. 1-3,5,8-10.');
  }
  const outputs = [];
  for (const segment of segments) {
    const pages = parsePageRanges(segment, pageCount);
    const out = await PDFLib.PDFDocument.create();
    const copied = await out.copyPages(doc, pages.map((p) => p - 1));
    copied.forEach((p) => out.addPage(p));
    const label = segment.replace(/[^0-9a-zA-Z-]/g, '_');
    outputs.push({ name: `${baseName}_${label}.pdf`, bytes: await out.save() });
  }
  return outputs;
}
