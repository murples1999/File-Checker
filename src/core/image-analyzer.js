const sharp = require('sharp');
const path = require('path');

async function analyzeImage(filePath) {
  const metadata = await sharp(filePath).metadata();
  const { width, height, density, resolutionUnit, format } = metadata;

  let dpi = 72;
  let dpiAssumed = true;

  if (density && density > 0) {
    dpi = resolutionUnit === 'cm' ? Math.round(density * 2.54) : density;
    dpiAssumed = false;
  }

  const physicalW = (width / dpi).toFixed(2);
  const physicalH = (height / dpi).toFixed(2);

  const fileType = (format || path.extname(filePath).slice(1)).toUpperCase();
  if (fileType === 'JPEG') fileType === 'JPG'; // normalize display

  return {
    fileName: path.basename(filePath),
    fileType: fileType === 'JPEG' ? 'JPG' : fileType,
    isVector: false,
    physicalSize: `${physicalW} x ${physicalH} inches`,
    widthPx: width,
    heightPx: height,
    dpi,
    dpiAssumed,
    resolution: `${width} x ${height} pixels`,
  };
}

module.exports = { analyzeImage };
