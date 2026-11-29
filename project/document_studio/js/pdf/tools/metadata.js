export async function readMetadata(PDFLib, bytes) {
  const doc = await PDFLib.PDFDocument.load(bytes);
  return {
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    keywords: (doc.getKeywords() || '').toString(),
    creator: doc.getCreator() || '',
    producer: doc.getProducer() || '',
    creationDate: doc.getCreationDate() ? doc.getCreationDate().toISOString() : '',
    modificationDate: doc.getModificationDate() ? doc.getModificationDate().toISOString() : '',
    pageCount: doc.getPageCount(),
  };
}

// fields: {title?, author?, subject?, keywords?} — only provided keys are changed.
export async function writeMetadata(PDFLib, bytes, fields) {
  const doc = await PDFLib.PDFDocument.load(bytes);
  if (fields.title !== undefined) doc.setTitle(fields.title);
  if (fields.author !== undefined) doc.setAuthor(fields.author);
  if (fields.subject !== undefined) doc.setSubject(fields.subject);
  if (fields.keywords !== undefined) {
    doc.setKeywords(fields.keywords ? fields.keywords.split(',').map((k) => k.trim()).filter(Boolean) : []);
  }
  doc.setModificationDate(new Date());
  return doc.save();
}

export function formatMetadata(meta) {
  return [
    `Title: ${meta.title || '(none)'}`,
    `Author: ${meta.author || '(none)'}`,
    `Subject: ${meta.subject || '(none)'}`,
    `Keywords: ${meta.keywords || '(none)'}`,
    `Creator: ${meta.creator || '(none)'}`,
    `Producer: ${meta.producer || '(none)'}`,
    `Created: ${meta.creationDate || '(unknown)'}`,
    `Modified: ${meta.modificationDate || '(unknown)'}`,
    `Pages: ${meta.pageCount}`,
  ].join('\n');
}
