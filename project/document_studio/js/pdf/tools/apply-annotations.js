
// Converts a hex color to a PDF color.
function hexToRgb(PDFLib, hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) {
    throw new Error(`Invalid color: ${hex}`);
  }

  const value = parseInt(hex.slice(1), 16);

  return PDFLib.rgb(
    ((value >> 16) & 255) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255
  );
}

// Checks a rectangle.
function validateRect(rect) {
  if (
    !rect ||
    !Number.isFinite(rect.x) ||
    !Number.isFinite(rect.y) ||
    !Number.isFinite(rect.width) ||
    !Number.isFinite(rect.height) ||
    rect.width <= 0 ||
    rect.height <= 0
  ) {
    throw new Error('Annotation must have a valid rectangle.');
  }
}

// Checks a point.
function validatePoint(point) {
  if (
    !point ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y)
  ) {
    throw new Error('Annotation contains an invalid point.');
  }
}

// Checks annotation opacity.
function getOpacity(opacity, fallback = 1) {
  const value = opacity ?? fallback;

  if (!Number.isFinite(value) || value < 0 || value > 1) {
    throw new Error('Opacity must be between 0 and 1.');
  }

  return value;
}

// Checks line and arrow points.
function validatePoints(points) {
  if (!Array.isArray(points) || points.length !== 2) {
    throw new Error('Line and arrow annotations need exactly two points.');
  }

  validatePoint(points[0]);
  validatePoint(points[1]);
}

// Draws an arrowhead.
function drawArrowHead(PDFLib, page, points, color, opacity) {
  const [start, end] = points;

  const angle = Math.atan2(
    end.y - start.y,
    end.x - start.x
  );

  const headLength = 10;
  const spread = Math.PI / 7;

  const angle1 = angle + Math.PI - spread;
  const angle2 = angle + Math.PI + spread;

  const left = {
    x: end.x + headLength * Math.cos(angle1),
    y: end.y + headLength * Math.sin(angle1),
  };

  const right = {
    x: end.x + headLength * Math.cos(angle2),
    y: end.y + headLength * Math.sin(angle2),
  };

  page.drawLine({
    start: end,
    end: left,
    thickness: 2,
    color,
    opacity,
  });

  page.drawLine({
    start: end,
    end: right,
    thickness: 2,
    color,
    opacity,
  });
}

// Draws one annotation.
function drawOne(PDFLib, page, annotation) {
  const {
    type,
    rect,
    points,
    text,
    color,
    opacity,
  } = annotation;

  const pdfColor = hexToRgb(PDFLib, color || '#ffff00');

  if (type === 'highlight') {
    validateRect(rect);

    page.drawRectangle({
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      color: pdfColor,
      opacity: getOpacity(opacity, 0.4),
    });

    return;
  }

  if (type === 'underline') {
    validateRect(rect);

    page.drawLine({
      start: { x: rect.x, y: rect.y },
      end: { x: rect.x + rect.width, y: rect.y },
      thickness: Math.max(1, rect.height * 0.08),
      color: pdfColor,
      opacity: getOpacity(opacity),
    });

    return;
  }

  if (type === 'strikethrough') {
    validateRect(rect);

    const midY = rect.y + rect.height / 2;

    page.drawLine({
      start: { x: rect.x, y: midY },
      end: { x: rect.x + rect.width, y: midY },
      thickness: Math.max(1, rect.height * 0.08),
      color: pdfColor,
      opacity: getOpacity(opacity),
    });

    return;
  }

  if (type === 'rectangle') {
    validateRect(rect);

    page.drawRectangle({
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      borderColor: pdfColor,
      borderWidth: 2,
      borderOpacity: getOpacity(opacity),
    });

    return;
  }

  if (type === 'ellipse') {
    validateRect(rect);

    page.drawEllipse({
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
      xScale: rect.width / 2,
      yScale: rect.height / 2,
      borderColor: pdfColor,
      borderWidth: 2,
      borderOpacity: getOpacity(opacity),
    });

    return;
  }

  if (type === 'line' || type === 'arrow') {
    validatePoints(points);

    const alpha = getOpacity(opacity);

    page.drawLine({
      start: points[0],
      end: points[1],
      thickness: 2,
      color: pdfColor,
      opacity: alpha,
    });

    if (type === 'arrow') {
      drawArrowHead(PDFLib, page, points, pdfColor, alpha);
    }

    return;
  }

  if (type === 'whiteout') {
    validateRect(rect);

    page.drawRectangle({
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      color: PDFLib.rgb(1, 1, 1),
      opacity: 1,
    });

    return;
  }

  if (type === 'text-note') {
    validateRect(rect);

    if (typeof text !== 'string' || !text.trim()) {
      throw new Error('Text note must contain text.');
    }

    const fontSize = 10;
    const padding = 3;
    const noteOpacity = getOpacity(opacity, 0.95);

    const width = Math.max(
      40,
      text.length * fontSize * 0.55
    );

    page.drawRectangle({
      x: rect.x,
      y: rect.y,
      width: width + padding * 2,
      height: fontSize + padding * 2,
      color: PDFLib.rgb(1, 1, 0.8),
      borderColor: PDFLib.rgb(0, 0, 0),
      borderWidth: 0.5,
      opacity: noteOpacity,
      borderOpacity: noteOpacity,
    });

    page.drawText(text, {
      x: rect.x + padding,
      y: rect.y + padding,
      size: fontSize,
      color: PDFLib.rgb(0, 0, 0),
    });

    return;
  }

  throw new Error(`Unknown annotation type "${type}".`);
}

// Checks the annotation list.
function validateAnnotations(annotations, pageCount) {
  if (!Array.isArray(annotations) || annotations.length === 0) {
    throw new Error('No annotations to apply.');
  }

  for (const annotation of annotations) {
    if (!annotation || typeof annotation !== 'object') {
      throw new Error('Invalid annotation.');
    }

    if (
      !Number.isInteger(annotation.page) ||
      annotation.page < 1 ||
      annotation.page > pageCount
    ) {
      throw new Error(
        `Invalid annotation page: ${annotation.page}. Document has ${pageCount} page(s).`
      );
    }

    if (typeof annotation.type !== 'string') {
      throw new Error('Annotation type is required.');
    }
  }
}

// Applies annotations and returns the modified PDF.
export async function applyAnnotations(PDFLib, pdfBytes, annotations) {
  if (!PDFLib?.PDFDocument || typeof PDFLib.rgb !== 'function') {
    throw new Error('A valid PDFLib instance is required.');
  }

  if (!pdfBytes) {
    throw new Error('PDF data is required.');
  }

  const doc = await PDFLib.PDFDocument.load(pdfBytes);
  const pages = doc.getPages();

  validateAnnotations(annotations, pages.length);

  for (const annotation of annotations) {
    const page = pages[annotation.page - 1];

    drawOne(PDFLib, page, annotation);
  }

  return doc.save();
}
