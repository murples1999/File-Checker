const dropZone = document.getElementById('drop-zone');
const loadingEl = document.getElementById('loading');
const resultsEl = document.getElementById('results');
const errorEl = document.getElementById('error');
const resetBtn = document.getElementById('reset-btn');
const errorResetBtn = document.getElementById('error-reset-btn');

// Prevent default drag behaviors on the whole document
['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
  document.addEventListener(eventName, (e) => {
    e.preventDefault();
    e.stopPropagation();
  });
});

// Visual feedback on drag
dropZone.addEventListener('dragenter', () => dropZone.classList.add('drag-over'));
dropZone.addEventListener('dragleave', (e) => {
  // Only remove if leaving the drop zone entirely
  if (!dropZone.contains(e.relatedTarget)) {
    dropZone.classList.remove('drag-over');
  }
});

// Handle drop
dropZone.addEventListener('drop', async (e) => {
  dropZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (!file) return;

  const filePath = window.fileChecker.getPathForFile(file);
  if (!filePath) {
    showError('Could not read file path.');
    return;
  }

  await analyzeAndShow(filePath);
});

async function analyzeAndShow(filePath) {
  showLoading();
  try {
    const result = await window.fileChecker.analyzeFile(filePath);
    displayResult(result);
  } catch (err) {
    showError(err.message || 'Analysis failed');
  }
}

function showLoading() {
  dropZone.style.display = 'none';
  loadingEl.style.display = '';
  resultsEl.style.display = 'none';
  errorEl.style.display = 'none';
}

function showError(message) {
  dropZone.style.display = 'none';
  loadingEl.style.display = 'none';
  resultsEl.style.display = 'none';
  errorEl.style.display = '';
  document.getElementById('error-message').textContent = message;
}

function displayResult(result) {
  if (result.error) {
    showError(result.error);
    return;
  }

  loadingEl.style.display = 'none';
  dropZone.style.display = 'none';
  errorEl.style.display = 'none';
  resultsEl.style.display = '';

  document.getElementById('file-name').textContent = result.fileName;
  document.getElementById('file-type').textContent = result.fileType;

  const vectorEl = document.getElementById('vector-status');
  if (result.isVector) {
    vectorEl.textContent = 'Vector';
    vectorEl.className = 'badge badge-vector';
  } else {
    vectorEl.textContent = 'Raster';
    vectorEl.className = 'badge badge-raster';
  }

  document.getElementById('physical-size').textContent =
    result.isVector ? 'N/A (Scalable)' : (result.physicalSize || 'Unknown');

  document.getElementById('resolution').textContent =
    result.isVector ? 'N/A (Scalable)' : (result.resolution || 'Unknown');

  const dpiEl = document.getElementById('dpi-value');
  if (result.isVector) {
    dpiEl.textContent = 'N/A (Scalable)';
  } else if (result.dpi) {
    dpiEl.textContent = result.dpi + (result.dpiAssumed ? ' (assumed)' : '');
  } else {
    dpiEl.textContent = 'Unknown';
  }

  const pageDimRow = document.getElementById('page-dimensions-row');
  if (result.pageDimensions) {
    pageDimRow.style.display = '';
    document.getElementById('page-dimensions').textContent = result.pageDimensions;
  } else {
    pageDimRow.style.display = 'none';
  }
}

function resetView() {
  dropZone.style.display = '';
  loadingEl.style.display = 'none';
  resultsEl.style.display = 'none';
  errorEl.style.display = 'none';
}

resetBtn.addEventListener('click', resetView);
errorResetBtn.addEventListener('click', resetView);

// Handle results sent from main process (context menu / --check mode)
window.fileChecker.onShowResult((result) => {
  if (result.error) {
    showError(result.error);
  } else {
    displayResult(result);
  }
});
