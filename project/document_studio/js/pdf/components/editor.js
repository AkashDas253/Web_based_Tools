import { loadVendor } from '../import.js';
import { applyAnnotations } from '../tools/apply-annotations.js';
import {
  createAnnotationStore,
  addAnnotation,
  undoLast,
  getPageAnnotations,
} from '../tools/annotation-state.js';
import {
  screenRectToPdf,
  pdfRectToScreen,
  screenPointToPdf,
  pdfPointToScreen,
  normalizeDragRect,
} from '../tools/geometry.js';
import { downloadBytes } from '../../tools/files.js';

const SCALE = 1.5;

const TEXT_TOOLS = new Set([
  'highlight',
  'underline',
  'strikethrough',
]);

const DRAG_TOOLS = new Set([
  'rectangle',
  'ellipse',
  'line',
  'arrow',
  'whiteout',
]);

const EDITOR_STYLES = `
.pdf-editor {
  width: 100%;
}

.pdf-editor .pdf-canvas-wrap {
  position: relative;
  display: block;
  margin: 20px auto;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.16);
  isolation: isolate;
}

.pdf-editor .pdf-page-canvas {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: block;
}

.pdf-editor .pdf-text-layer,
.pdf-editor .textLayer {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  line-height: 1;
  text-align: initial;
  transform-origin: 0 0;
  opacity: 1;
  user-select: text;
  -webkit-user-select: text;
  cursor: text;
  forced-color-adjust: none;
  -webkit-text-size-adjust: none;
  text-size-adjust: none;
}

.pdf-editor .textLayer span,
.pdf-editor .textLayer br {
  position: absolute;
  color: transparent;
  white-space: pre;
  transform-origin: 0 0;
  cursor: text;
  user-select: text;
  -webkit-user-select: text;
}

.pdf-editor .textLayer ::selection {
  background: rgba(0, 100, 255, 0.28);
}

.pdf-editor .pdf-overlay-canvas {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: block;
  pointer-events: none;
}

.pdf-editor .pdf-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 12px 0;
}

.pdf-editor .pdf-tool-btn.active {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.pdf-editor .pdf-page-label {
  white-space: nowrap;
  padding: 4px 8px;
}

.pdf-editor .editor-status {
  margin-top: 10px;
  line-height: 1.5;
}

.pdf-editor .editor-status.error {
  color: #c62828;
}

.pdf-editor .tool-description {
  max-width: 850px;
  line-height: 1.5;
}

.pdf-editor input[type="file"] {
  max-width: 100%;
}

.pdf-editor .pdf-canvas-wrap,
.pdf-editor .pdf-canvas-wrap * {
  box-sizing: border-box;
}

@media (max-width: 700px) {
  .pdf-editor .pdf-canvas-wrap {
    max-width: 100%;
  }

  .pdf-editor .pdf-toolbar {
    gap: 6px;
  }
}
`;

function overlayNeedsPointerEvents(tool) {
  return DRAG_TOOLS.has(tool) || tool === 'text-note';
}

function isAbortError(error) {
  return (
    error?.name === 'AbortException' ||
    error?.name === 'RenderingCancelledException'
  );
}

export function createPdfEditor() {
  let container = null;
  let app = null;
  let listeners = [];

  let originalBytes = null;
  let pdfDoc = null;
  let loadingTask = null;

  let pageCount = 0;
  let currentPage = 1;
  let pageHeightPt = 0;

  let store = createAnnotationStore();
  let currentTool = 'select';
  let currentColor = '#ffff00';
  let dragStart = null;

  let renderToken = 0;
  let loadToken = 0;

  let activeRenderTask = null;
  let activeTextLayer = null;

  let fileInput;
  let toolbar;
  let pageLabel;
  let canvasWrap;
  let pageCanvas;
  let textLayerDiv;
  let overlayCanvas;
  let statusEl;

  // Adds an event listener and remembers how to remove it.
  function addListener(element, event, callback, options) {
    element.addEventListener(event, callback, options);

    listeners.push(() => {
      element.removeEventListener(event, callback, options);
    });
  }

  // Updates the editor message.
  function setStatus(message, isError = false) {
    if (!statusEl) return;

    statusEl.textContent = message;
    statusEl.classList.toggle('error', Boolean(isError));
  }

  // Sends a message through the app when available.
  function notify(message, type = 'error') {
    if (app?.notify) {
      app.notify(message, type);
    } else {
      setStatus(message, type === 'error');
    }
  }

  // Cancels the current page render.
  function cancelCurrentRender() {
    renderToken += 1;

    if (activeRenderTask) {
      try {
        activeRenderTask.cancel();
      } catch (_) {
        // The render may already be finished.
      }

      activeRenderTask = null;
    }

    if (activeTextLayer?.cancel) {
      try {
        activeTextLayer.cancel();
      } catch (_) {
        // The text layer may already be finished.
      }
    }

    activeTextLayer = null;
  }

  // Draws an arrowhead on the overlay.
  function drawOverlayArrowHead(ctx, start, end) {
    const angle = Math.atan2(
      end.y - start.y,
      end.x - start.x
    );

    const length = 10;
    const spread = Math.PI / 7;

    ctx.beginPath();

    ctx.moveTo(end.x, end.y);
    ctx.lineTo(
      end.x - length * Math.cos(angle - spread),
      end.y - length * Math.sin(angle - spread)
    );

    ctx.moveTo(end.x, end.y);
    ctx.lineTo(
      end.x - length * Math.cos(angle + spread),
      end.y - length * Math.sin(angle + spread)
    );

    ctx.stroke();
  }

  // Draws saved annotations on the current page.
  function redrawOverlay() {
    if (!overlayCanvas) return;

    const ctx = overlayCanvas.getContext('2d');

    ctx.clearRect(
      0,
      0,
      overlayCanvas.width,
      overlayCanvas.height
    );

    for (const annotation of getPageAnnotations(store, currentPage)) {
      ctx.save();

      ctx.globalAlpha =
        annotation.opacity ??
        (annotation.type === 'highlight' ? 0.4 : 1);

      ctx.strokeStyle = annotation.color || '#000000';
      ctx.fillStyle = annotation.color || '#000000';
      ctx.lineWidth = 2;

      if (annotation.rect) {
        const rect = pdfRectToScreen(
          annotation.rect,
          SCALE,
          pageHeightPt
        );

        if (annotation.type === 'highlight') {
          ctx.fillRect(
            rect.x,
            rect.y,
            rect.width,
            rect.height
          );
        }

        if (annotation.type === 'underline') {
          ctx.beginPath();
          ctx.moveTo(rect.x, rect.y + rect.height);
          ctx.lineTo(
            rect.x + rect.width,
            rect.y + rect.height
          );
          ctx.stroke();
        }

        if (annotation.type === 'strikethrough') {
          ctx.beginPath();

          ctx.moveTo(
            rect.x,
            rect.y + rect.height / 2
          );

          ctx.lineTo(
            rect.x + rect.width,
            rect.y + rect.height / 2
          );

          ctx.stroke();
        }

        if (annotation.type === 'rectangle') {
          ctx.strokeRect(
            rect.x,
            rect.y,
            rect.width,
            rect.height
          );
        }

        if (annotation.type === 'ellipse') {
          ctx.beginPath();

          ctx.ellipse(
            rect.x + rect.width / 2,
            rect.y + rect.height / 2,
            Math.max(0, rect.width / 2),
            Math.max(0, rect.height / 2),
            0,
            0,
            2 * Math.PI
          );

          ctx.stroke();
        }

        if (annotation.type === 'whiteout') {
          ctx.fillStyle = '#ffffff';

          ctx.fillRect(
            rect.x,
            rect.y,
            rect.width,
            rect.height
          );
        }

        if (annotation.type === 'text-note') {
          const noteText = String(annotation.text || '');
          const noteWidth = Math.max(80, noteText.length * 7);

          ctx.fillStyle = '#fffacc';
          ctx.fillRect(rect.x, rect.y, noteWidth, 20);

          ctx.strokeStyle = '#000000';
          ctx.strokeRect(rect.x, rect.y, noteWidth, 20);

          ctx.fillStyle = '#000000';
          ctx.font = '12px sans-serif';

          ctx.fillText(
            noteText,
            rect.x + 3,
            rect.y + 14
          );
        }
      }

      if (annotation.points?.length >= 2) {
        const start = pdfPointToScreen(
          annotation.points[0],
          SCALE,
          pageHeightPt
        );

        const end = pdfPointToScreen(
          annotation.points[1],
          SCALE,
          pageHeightPt
        );

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();

        if (annotation.type === 'arrow') {
          drawOverlayArrowHead(ctx, start, end);
        }
      }

      ctx.restore();
    }
  }

  // Renders one PDF page.
  async function renderPage(pageNum) {
    if (
      !pdfDoc ||
      !Number.isInteger(pageNum) ||
      pageNum < 1 ||
      pageNum > pageCount
    ) {
      return;
    }

    cancelCurrentRender();

    const token = renderToken;
    const doc = pdfDoc;

    try {
      const pdfjsLib = await loadVendor('pdfjs');

      if (token !== renderToken || doc !== pdfDoc) return;

      const page = await doc.getPage(pageNum);

      if (token !== renderToken || doc !== pdfDoc) return;

      const viewport = page.getViewport({
        scale: SCALE,
      });

      pageHeightPt = page.view[3] - page.view[1];

      const width = Math.ceil(viewport.width);
      const height = Math.ceil(viewport.height);

      pageCanvas.width = width;
      pageCanvas.height = height;

      overlayCanvas.width = width;
      overlayCanvas.height = height;

      canvasWrap.style.width = `${viewport.width}px`;
      canvasWrap.style.height = `${viewport.height}px`;

      pageCanvas.style.width = `${viewport.width}px`;
      pageCanvas.style.height = `${viewport.height}px`;

      overlayCanvas.style.width = `${viewport.width}px`;
      overlayCanvas.style.height = `${viewport.height}px`;

      textLayerDiv.style.width = `${viewport.width}px`;
      textLayerDiv.style.height = `${viewport.height}px`;

      textLayerDiv.replaceChildren();
      textLayerDiv.style.setProperty(
        '--scale-factor',
        String(SCALE)
      );

      const renderTask = page.render({
        canvasContext: pageCanvas.getContext('2d'),
        viewport,
      });

      activeRenderTask = renderTask;

      await renderTask.promise;

      if (token !== renderToken || doc !== pdfDoc) return;

      activeRenderTask = null;

      const textLayer = new pdfjsLib.TextLayer({
        textContentSource: page.streamTextContent(),
        container: textLayerDiv,
        viewport,
      });

      activeTextLayer = textLayer;

      await textLayer.render();

      if (token !== renderToken || doc !== pdfDoc) return;

      activeTextLayer = null;

      currentPage = pageNum;

      redrawOverlay();

      pageLabel.textContent = `Page ${pageNum} / ${pageCount}`;
    } catch (error) {
      if (token !== renderToken || isAbortError(error)) return;

      throw error;
    }
  }

  // Loads a PDF file.
  async function loadFile(file) {
    const token = ++loadToken;

    cancelCurrentRender();

    setStatus('Loading PDF...');

    try {
      const buffer = await file.arrayBuffer();

      if (token !== loadToken) return;

      const bytes = new Uint8Array(buffer);
      const pdfjsLib = await loadVendor('pdfjs');

      if (token !== loadToken) return;

      // Close the previous document.
      const previousTask = loadingTask;
      const previousDoc = pdfDoc;

      loadingTask = null;
      pdfDoc = null;

      if (previousTask?.destroy) {
        try {
          await previousTask.destroy();
        } catch (_) {
          // The previous task may already be closed.
        }
      } else if (previousDoc?.destroy) {
        try {
          await previousDoc.destroy();
        } catch (_) {
          // The previous document may already be closed.
        }
      }

      if (token !== loadToken) return;

      const newTask = pdfjsLib.getDocument({
        data: bytes.slice(),
      });

      loadingTask = newTask;

      const newDoc = await newTask.promise;

      if (token !== loadToken) {
        await newTask.destroy();
        return;
      }

      pdfDoc = newDoc;
      originalBytes = bytes;

      pageCount = newDoc.numPages;
      currentPage = 1;

      store = createAnnotationStore();
      dragStart = null;

      await renderPage(1);

      if (token !== loadToken) return;

      setStatus(
        `Loaded "${file.name}" (${pageCount} page${pageCount === 1 ? '' : 's'}).`
      );
    } catch (error) {
      if (token === loadToken) {
        setStatus(
          `Could not load PDF: ${error.message}`,
          true
        );
      }
    }
  }

  // Applies a text annotation to the current selection.
  function applyTextToolToSelection() {
    if (!TEXT_TOOLS.has(currentTool)) {
      notify('Choose Highlight, Underline, or Strikethrough first.');
      return;
    }

    const selection = window.getSelection();

    if (
      !selection ||
      selection.isCollapsed ||
      selection.rangeCount === 0
    ) {
      notify('Select some text first.');
      return;
    }

    const range = selection.getRangeAt(0);

    if (!textLayerDiv.contains(range.commonAncestorContainer)) {
      notify('Select text within the PDF page.');
      return;
    }

    const bounds = textLayerDiv.getBoundingClientRect();

    if (
      !bounds.width ||
      !bounds.height ||
      !pageCanvas.width ||
      !pageCanvas.height
    ) {
      notify('The page is not ready yet.');
      return;
    }

    // Account for CSS resizing of the page.
    const scaleX = pageCanvas.width / bounds.width;
    const scaleY = pageCanvas.height / bounds.height;

    const selectionRects = Array.from(
      range.getClientRects()
    ).filter((rect) => rect.width > 0 && rect.height > 0);

    const pdfRects = [];

    for (const rect of selectionRects) {
      const left = Math.max(rect.left, bounds.left);
      const top = Math.max(rect.top, bounds.top);
      const right = Math.min(rect.right, bounds.right);
      const bottom = Math.min(rect.bottom, bounds.bottom);

      if (right <= left || bottom <= top) continue;

      const screenRect = {
        x: (left - bounds.left) * scaleX,
        y: (top - bounds.top) * scaleY,
        width: (right - left) * scaleX,
        height: (bottom - top) * scaleY,
      };

      const pdfRect = screenRectToPdf(
        screenRect,
        SCALE,
        pageHeightPt
      );

      if (pdfRect.width > 0 && pdfRect.height > 0) {
        pdfRects.push(pdfRect);
      }
    }

    if (pdfRects.length === 0) {
      notify('No selectable text was found in that selection.');
      return;
    }

    for (const rect of pdfRects) {
      store = addAnnotation(store, {
        page: currentPage,
        type: currentTool,
        rect,
        color: currentColor,
      });
    }

    selection.removeAllRanges();

    redrawOverlay();

    setStatus(
      `Added ${pdfRects.length} ${currentTool} mark${pdfRects.length === 1 ? '' : 's'}.`
    );
  }

  // Gets the pointer position relative to the page.
  function pointerPos(event) {
    const bounds = overlayCanvas.getBoundingClientRect();

    if (!bounds.width || !bounds.height) {
      return { x: 0, y: 0 };
    }

    return {
      x:
        (event.clientX - bounds.left) *
        (overlayCanvas.width / bounds.width),

      y:
        (event.clientY - bounds.top) *
        (overlayCanvas.height / bounds.height),
    };
  }

  // Starts drawing or adds a text note.
  function handleOverlayMouseDown(event) {
    if (
      !DRAG_TOOLS.has(currentTool) &&
      currentTool !== 'text-note'
    ) {
      return;
    }

    if (event.button !== 0) return;

    const position = pointerPos(event);

    if (currentTool === 'text-note') {
      const text = window.prompt('Enter note text:', '');

      if (!text?.trim()) return;

      const point = screenPointToPdf(
        position,
        SCALE,
        pageHeightPt
      );

      store = addAnnotation(store, {
        page: currentPage,
        type: 'text-note',

        // Keep the rectangle dimensions positive.
        rect: {
          x: point.x,
          y: point.y,
          width: 1,
          height: 1,
        },

        text: text.trim(),
        color: currentColor,
      });

      redrawOverlay();

      return;
    }

    dragStart = position;
  }

  // Shows the drawing preview.
  function handleOverlayMouseMove(event) {
    if (!dragStart) return;

    const position = pointerPos(event);

    redrawOverlay();

    const ctx = overlayCanvas.getContext('2d');

    ctx.save();

    ctx.strokeStyle = currentColor;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 2]);

    if (currentTool === 'line' || currentTool === 'arrow') {
      ctx.beginPath();
      ctx.moveTo(dragStart.x, dragStart.y);
      ctx.lineTo(position.x, position.y);
      ctx.stroke();

      if (currentTool === 'arrow') {
        drawOverlayArrowHead(ctx, dragStart, position);
      }
    } else {
      const rect = normalizeDragRect(dragStart, position);

      ctx.strokeRect(
        rect.x,
        rect.y,
        rect.width,
        rect.height
      );
    }

    ctx.restore();
  }

  // Finishes the current drawing.
  function handleOverlayMouseUp(event) {
    if (!dragStart) return;

    const start = dragStart;
    const end = pointerPos(event);

    dragStart = null;

    const screenRect = normalizeDragRect(start, end);

    if (screenRect.width < 2 && screenRect.height < 2) {
      redrawOverlay();
      return;
    }

    if (currentTool === 'line' || currentTool === 'arrow') {
      // Preserve the actual drag direction.
      const startPoint = screenPointToPdf(
        start,
        SCALE,
        pageHeightPt
      );

      const endPoint = screenPointToPdf(
        end,
        SCALE,
        pageHeightPt
      );

      store = addAnnotation(store, {
        page: currentPage,
        type: currentTool,
        points: [startPoint, endPoint],
        color: currentColor,
      });
    } else {
      const rect = screenRectToPdf(
        screenRect,
        SCALE,
        pageHeightPt
      );

      store = addAnnotation(store, {
        page: currentPage,
        type: currentTool,
        rect,
        color: currentColor,
      });
    }

    redrawOverlay();
  }

  // Exports the annotated PDF.
  async function download() {
    if (!originalBytes) {
      notify('Load a PDF first.');
      return;
    }

    if (store.list.length === 0) {
      notify('No annotations to save — add at least one.');
      return;
    }

    try {
      setStatus('Preparing annotated PDF...');

      const PDFLib = await loadVendor('pdfLib');

      const bytes = await applyAnnotations(
        PDFLib,
        originalBytes,
        store.list
      );

      downloadBytes(
        'annotated.pdf',
        bytes,
        'application/pdf'
      );

      notify('Downloaded annotated.pdf', 'success');
    } catch (error) {
      notify(`Could not save: ${error.message}`);
    }
  }

  // Creates a toolbar tool button.
  function toolButton(id, label) {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'btn pdf-tool-btn';
    button.dataset.tool = id;
    button.textContent = label;

    // Prevent the button from clearing a text selection.
    addListener(button, 'mousedown', (event) => {
      event.preventDefault();
    });

    addListener(button, 'click', () => {
      currentTool = id;
      dragStart = null;

      toolbar.querySelectorAll('.pdf-tool-btn').forEach((item) => {
        item.classList.toggle(
          'active',
          item.dataset.tool === id
        );
      });

      overlayCanvas.style.pointerEvents =
        overlayNeedsPointerEvents(id) ? 'auto' : 'none';

      setStatus(`${label} tool selected.`);
    });

    return button;
  }

  // Changes the current page.
  function changePage(pageNum) {
    if (
      !pdfDoc ||
      pageNum < 1 ||
      pageNum > pageCount ||
      pageNum === currentPage
    ) {
      return;
    }

    dragStart = null;

    renderPage(pageNum).catch((error) => {
      if (!isAbortError(error)) {
        setStatus(
          `Could not render page: ${error.message}`,
          true
        );
      }
    });
  }

  return {
    // Builds the editor interface.
    mount(element, appInterface) {
      container = element;
      app = appInterface;
      listeners = [];

      originalBytes = null;
      pdfDoc = null;
      loadingTask = null;

      pageCount = 0;
      currentPage = 1;
      pageHeightPt = 0;

      store = createAnnotationStore();
      currentTool = 'select';
      currentColor = '#ffff00';
      dragStart = null;

      loadToken += 1;
      cancelCurrentRender();

      const wrap = document.createElement('div');
      wrap.className = 'editor-view pdf-editor';

      const style = document.createElement('style');
      style.textContent = EDITOR_STYLES;
      wrap.appendChild(style);

      const heading = document.createElement('h2');
      heading.textContent = 'PDF Editor';
      wrap.appendChild(heading);

      const description = document.createElement('p');
      description.className = 'tool-description';

      description.textContent =
        'Select text and choose Highlight, Underline, or Strikethrough. For shapes, whiteout, and notes, choose a tool and draw on the page. Annotations are flattened when downloaded.';

      wrap.appendChild(description);

      fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.pdf,application/pdf';

      wrap.appendChild(fileInput);

      addListener(fileInput, 'change', () => {
        const file = fileInput.files?.[0];

        if (file) {
          loadFile(file);
        }
      });

      toolbar = document.createElement('div');
      toolbar.className = 'editor-toolbar pdf-toolbar';

      const tools = [
        ['select', 'Select'],
        ['highlight', 'Highlight'],
        ['underline', 'Underline'],
        ['strikethrough', 'Strikethrough'],
        ['rectangle', 'Rectangle'],
        ['ellipse', 'Ellipse'],
        ['line', 'Line'],
        ['arrow', 'Arrow'],
        ['whiteout', 'Whiteout'],
        ['text-note', 'Text Note'],
      ];

      tools.forEach(([id, label]) => {
        toolbar.appendChild(toolButton(id, label));
      });

      toolbar.querySelector('.pdf-tool-btn')?.classList.add('active');

      const applyButton = document.createElement('button');
      applyButton.type = 'button';
      applyButton.className = 'btn btn-primary';
      applyButton.textContent = 'Apply to selection';

      addListener(applyButton, 'mousedown', (event) => {
        event.preventDefault();
      });

      addListener(
        applyButton,
        'click',
        applyTextToolToSelection
      );

      toolbar.appendChild(applyButton);

      const colorInput = document.createElement('input');
      colorInput.type = 'color';
      colorInput.value = currentColor;
      colorInput.setAttribute('aria-label', 'Annotation color');

      addListener(colorInput, 'input', () => {
        currentColor = colorInput.value;
      });

      toolbar.appendChild(colorInput);

      const undoButton = document.createElement('button');
      undoButton.type = 'button';
      undoButton.className = 'btn';
      undoButton.textContent = 'Undo';

      addListener(undoButton, 'click', () => {
        store = undoLast(store);
        redrawOverlay();
        setStatus('Last annotation undone.');
      });

      toolbar.appendChild(undoButton);

      const previousButton = document.createElement('button');
      previousButton.type = 'button';
      previousButton.className = 'btn';
      previousButton.textContent = 'Prev';

      addListener(previousButton, 'click', () => {
        changePage(currentPage - 1);
      });

      toolbar.appendChild(previousButton);

      pageLabel = document.createElement('span');
      pageLabel.className = 'pdf-page-label';
      pageLabel.textContent = 'No PDF loaded';

      toolbar.appendChild(pageLabel);

      const nextButton = document.createElement('button');
      nextButton.type = 'button';
      nextButton.className = 'btn';
      nextButton.textContent = 'Next';

      addListener(nextButton, 'click', () => {
        changePage(currentPage + 1);
      });

      toolbar.appendChild(nextButton);

      const downloadButton = document.createElement('button');
      downloadButton.type = 'button';
      downloadButton.className = 'btn btn-primary';
      downloadButton.textContent = 'Download annotated PDF';

      addListener(downloadButton, 'click', download);

      toolbar.appendChild(downloadButton);

      wrap.appendChild(toolbar);

      canvasWrap = document.createElement('div');
      canvasWrap.className = 'pdf-canvas-wrap';

      pageCanvas = document.createElement('canvas');
      pageCanvas.className = 'pdf-page-canvas';

      canvasWrap.appendChild(pageCanvas);

      textLayerDiv = document.createElement('div');
      textLayerDiv.className = 'textLayer pdf-text-layer';

      canvasWrap.appendChild(textLayerDiv);

      overlayCanvas = document.createElement('canvas');
      overlayCanvas.className = 'pdf-overlay-canvas';
      overlayCanvas.style.pointerEvents = 'none';

      canvasWrap.appendChild(overlayCanvas);

      addListener(
        overlayCanvas,
        'mousedown',
        handleOverlayMouseDown
      );

      // Listen on the window so drawing can finish outside the page.
      addListener(
        window,
        'mousemove',
        handleOverlayMouseMove
      );

      addListener(
        window,
        'mouseup',
        handleOverlayMouseUp
      );

      wrap.appendChild(canvasWrap);

      statusEl = document.createElement('div');
      statusEl.className = 'editor-status';
      statusEl.setAttribute('aria-live', 'polite');

      wrap.appendChild(statusEl);

      container.replaceChildren(wrap);

      setStatus('Choose a PDF file to begin.');
    },

    // Cleans up the editor.
    unmount() {
      loadToken += 1;
      cancelCurrentRender();

      listeners.forEach((removeListener) => removeListener());
      listeners = [];

      if (loadingTask?.destroy) {
        try {
          loadingTask.destroy();
        } catch (_) {
          // The loading task may already be closed.
        }
      } else if (pdfDoc?.destroy) {
        try {
          pdfDoc.destroy();
        } catch (_) {
          // The document may already be closed.
        }
      }

      if (container) {
        container.replaceChildren();
      }

      container = null;
      app = null;

      originalBytes = null;
      pdfDoc = null;
      loadingTask = null;

      pageCount = 0;
      currentPage = 1;
      pageHeightPt = 0;

      dragStart = null;
      statusEl = null;
    },
  };
}