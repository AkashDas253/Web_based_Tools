// Checks the page dimensions and scale.
function validateGeometry(scale, pageHeightPt) {
  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error('scale must be a positive finite number.');
  }

  if (!Number.isFinite(pageHeightPt) || pageHeightPt <= 0) {
    throw new Error('pageHeightPt must be a positive finite number.');
  }
}

// Checks a point.
function validatePoint(point) {
  if (
    !point ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y)
  ) {
    throw new Error('Point must contain valid x and y coordinates.');
  }
}

// Checks a rectangle.
function validateRect(rect) {
  if (
    !rect ||
    !Number.isFinite(rect.x) ||
    !Number.isFinite(rect.y) ||
    !Number.isFinite(rect.width) ||
    !Number.isFinite(rect.height) ||
    rect.width < 0 ||
    rect.height < 0
  ) {
    throw new Error('Rectangle must contain valid coordinates and dimensions.');
  }
}

// Converts a screen rectangle to PDF coordinates.
export function screenRectToPdf(rect, scale, pageHeightPt) {
  validateGeometry(scale, pageHeightPt);
  validateRect(rect);

  const x = rect.x / scale;
  const width = rect.width / scale;
  const height = rect.height / scale;

  // Screen Y starts at the top; PDF Y starts at the bottom.
  const y = pageHeightPt - rect.y / scale - height;

  return {
    x,
    y,
    width,
    height,
  };
}

// Converts a PDF rectangle to screen coordinates.
export function pdfRectToScreen(rect, scale, pageHeightPt) {
  validateGeometry(scale, pageHeightPt);
  validateRect(rect);

  const x = rect.x * scale;
  const width = rect.width * scale;
  const height = rect.height * scale;

  const y = (pageHeightPt - rect.y - rect.height) * scale;

  return {
    x,
    y,
    width,
    height,
  };
}

// Converts a screen point to PDF coordinates.
export function screenPointToPdf(point, scale, pageHeightPt) {
  validateGeometry(scale, pageHeightPt);
  validatePoint(point);

  return {
    x: point.x / scale,
    y: pageHeightPt - point.y / scale,
  };
}

// Converts a PDF point to screen coordinates.
export function pdfPointToScreen(point, scale, pageHeightPt) {
  validateGeometry(scale, pageHeightPt);
  validatePoint(point);

  return {
    x: point.x * scale,
    y: (pageHeightPt - point.y) * scale,
  };
}

// Normalizes two drag points into a rectangle.
export function normalizeDragRect(start, end) {
  validatePoint(start);
  validatePoint(end);

  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const width = Math.abs(end.x - start.x);
  const height = Math.abs(end.y - start.y);

  return {
    x,
    y,
    width,
    height,
  };
}