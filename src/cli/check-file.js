#!/usr/bin/env node
const { analyzeFile } = require('../core/analyzer');
const path = require('path');

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: check-file <path-to-file>');
  process.exit(1);
}

(async () => {
  try {
    const result = await analyzeFile(path.resolve(filePath));

    console.log('');
    console.log('========================================');
    console.log(`  File:          ${result.fileName}`);
    console.log(`  Type:          ${result.fileType}`);
    console.log(`  Vector:        ${result.isVector ? 'Yes' : 'No'}`);
    if (result.isVector) {
      console.log('  Physical Size: N/A (Vector - Scalable)');
      console.log('  Resolution:    N/A (Vector - Scalable)');
      if (result.pageDimensions) {
        console.log(`  Page Size:     ${result.pageDimensions}`);
      }
    } else {
      console.log(`  Physical Size: ${result.physicalSize || 'Unknown'}`);
      console.log(`  Resolution:    ${result.resolution || 'Unknown'}`);
      if (result.dpi) {
        console.log(`  DPI:           ${result.dpi}${result.dpiAssumed ? ' (assumed)' : ''}`);
      }
    }
    console.log('========================================');
    console.log('');
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
})();
