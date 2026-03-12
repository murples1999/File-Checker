const fs = require('fs');
const path = require('path');

let pdfjsLib = null;

async function loadPdfjs() {
  if (pdfjsLib) return pdfjsLib;
  // pdfjs-dist 4.x is ESM; use dynamic import
  pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  return pdfjsLib;
}

async function analyzePdf(filePath) {
  const pdfjs = await loadPdfjs();

  const data = new Uint8Array(fs.readFileSync(filePath));
  const pdf = await pdfjs.getDocument({
    data,
    useSystemFonts: true,
  }).promise;

  const page = await pdf.getPage(1);

  // Page dimensions from MediaBox (in points, 72 pts = 1 inch)
  const [x1, y1, x2, y2] = page.view;
  let widthPt = x2 - x1;
  let heightPt = y2 - y1;
  const rotate = page.rotate || 0;
  if (rotate === 90 || rotate === 270) {
    [widthPt, heightPt] = [heightPt, widthPt];
  }
  const widthInches = widthPt / 72;
  const heightInches = heightPt / 72;

  // Vector detection via operator list
  const opList = await page.getOperatorList();
  const OPS = pdfjs.OPS;

  const RASTER_OPS = new Set([
    OPS.paintImageXObject,
    OPS.paintJpegXObject,
    OPS.paintImageMaskXObject,
  ]);

  let hasRasterImages = false;
  let rasterImageNames = [];
  let vectorOpCount = 0;
  let textOpCount = 0;

  const VECTOR_OPS = new Set([
    OPS.constructPath,
    OPS.moveTo,
    OPS.lineTo,
    OPS.curveTo,
    OPS.curveTo2,
    OPS.curveTo3,
    OPS.closePath,
    OPS.rectangle,
    OPS.stroke,
    OPS.fill,
    OPS.eoFill,
    OPS.fillStroke,
    OPS.eoFillStroke,
  ]);

  const TEXT_OPS = new Set([
    OPS.showText,
    OPS.showSpacedText,
    OPS.setFont,
  ]);

  for (let i = 0; i < opList.fnArray.length; i++) {
    const op = opList.fnArray[i];
    if (RASTER_OPS.has(op)) {
      hasRasterImages = true;
      rasterImageNames.push(opList.argsArray[i][0]);
    } else if (VECTOR_OPS.has(op)) {
      vectorOpCount++;
    } else if (TEXT_OPS.has(op)) {
      textOpCount++;
    }
  }

  const isVector = !hasRasterImages && (vectorOpCount > 0 || textOpCount > 0);

  if (isVector) {
    await pdf.destroy();
    return {
      fileName: path.basename(filePath),
      fileType: 'PDF',
      isVector: true,
      physicalSize: null,
      widthPx: null,
      heightPx: null,
      dpi: null,
      dpiAssumed: false,
      resolution: null,
      pageDimensions: `${widthInches.toFixed(2)} x ${heightInches.toFixed(2)} inches`,
    };
  }

  // Raster PDF - try to get image dimensions for DPI calculation
  let imgWidthPx = null;
  let imgHeightPx = null;
  let dpi = null;

  if (rasterImageNames.length > 0) {
    try {
      const imgObj = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('timeout')), 3000);
        page.objs.get(rasterImageNames[0], (obj) => {
          clearTimeout(timeout);
          resolve(obj);
        });
      });
      if (imgObj && imgObj.width && imgObj.height) {
        imgWidthPx = imgObj.width;
        imgHeightPx = imgObj.height;
        dpi = Math.round(imgWidthPx / widthInches);
      }
    } catch {
      // Fallback: cannot retrieve image object in Node.js context
    }
  }

  await pdf.destroy();

  if (imgWidthPx && imgHeightPx && dpi) {
    return {
      fileName: path.basename(filePath),
      fileType: 'PDF',
      isVector: false,
      physicalSize: `${widthInches.toFixed(2)} x ${heightInches.toFixed(2)} inches`,
      widthPx: imgWidthPx,
      heightPx: imgHeightPx,
      dpi,
      dpiAssumed: false,
      resolution: `${imgWidthPx} x ${imgHeightPx} pixels`,
    };
  }

  // Fallback: page dimensions known but image pixels unknown
  return {
    fileName: path.basename(filePath),
    fileType: 'PDF',
    isVector: false,
    physicalSize: `${widthInches.toFixed(2)} x ${heightInches.toFixed(2)} inches`,
    widthPx: null,
    heightPx: null,
    dpi: null,
    dpiAssumed: false,
    resolution: null,
    pageDimensions: `${widthInches.toFixed(2)} x ${heightInches.toFixed(2)} inches`,
  };
}

module.exports = { analyzePdf };
