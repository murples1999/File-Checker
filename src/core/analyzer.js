const path = require('path');
const { analyzeImage } = require('./image-analyzer');
const { analyzePdf } = require('./pdf-analyzer');

const SUPPORTED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];

async function analyzeFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    throw new Error(`Unsupported file type: ${ext}. Supported: PDF, JPG, PNG`);
  }

  if (ext === '.pdf') {
    return analyzePdf(filePath);
  }

  return analyzeImage(filePath);
}

module.exports = { analyzeFile, SUPPORTED_EXTENSIONS };
