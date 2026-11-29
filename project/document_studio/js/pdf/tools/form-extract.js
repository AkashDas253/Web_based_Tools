function fieldType(field, PDFLib) {
  if (field instanceof PDFLib.PDFTextField) return 'text';
  if (field instanceof PDFLib.PDFCheckBox) return 'checkbox';
  if (field instanceof PDFLib.PDFRadioGroup) return 'radio';
  if (field instanceof PDFLib.PDFDropdown) return 'dropdown';
  if (field instanceof PDFLib.PDFOptionList) return 'option-list';
  if (field instanceof PDFLib.PDFButton) return 'button';
  return 'unknown';
}

function fieldValue(field, type) {
  try {
    if (type === 'text') return field.getText() || '';
    if (type === 'checkbox') return field.isChecked();
    if (type === 'radio') return field.getSelected() || null;
    if (type === 'dropdown') return field.getSelected();
    if (type === 'option-list') return field.getSelected();
    return null;
  } catch {
    return null;
  }
}

// Returns an array of {name, type, value} for every fillable field found.
// Throws a clear error if the document has no AcroForm fields at all.
export async function extractFormFields(PDFLib, bytes) {
  const doc = await PDFLib.PDFDocument.load(bytes);
  const form = doc.getForm();
  const fields = form.getFields();
  if (fields.length === 0) {
    throw new Error('No fillable form fields found in this document.');
  }
  return fields.map((field) => {
    const type = fieldType(field, PDFLib);
    return { name: field.getName(), type, value: fieldValue(field, type) };
  });
}

export async function extractFormFieldsText(PDFLib, bytes) {
  const fields = await extractFormFields(PDFLib, bytes);
  return JSON.stringify(fields, null, 2);
}
