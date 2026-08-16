export function generateQRCode(text, size = 200) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  // Simple QR-like pattern (for production, use a proper QR library)
  // This creates a visual placeholder that looks like a QR code
  const modules = 25;
  const moduleSize = size / modules;
  
  // Generate deterministic pattern from text
  const data = hashString(text);
  
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);
  
  ctx.fillStyle = '#000000';
  
  // Position detection patterns (corners)
  drawFinderPattern(ctx, 0, 0, moduleSize);
  drawFinderPattern(ctx, (modules - 7) * moduleSize, 0, moduleSize);
  drawFinderPattern(ctx, 0, (modules - 7) * moduleSize, moduleSize);
  
  // Data modules
  for (let row = 0; row < modules; row++) {
    for (let col = 0; col < modules; col++) {
      if (isFinderArea(row, col, modules)) continue;
      
      const idx = row * modules + col;
      if (data[idx % data.length] % 3 !== 0) {
        ctx.fillRect(col * moduleSize, row * moduleSize, moduleSize, moduleSize);
      }
    }
  }
  
  return canvas;
}

function drawFinderPattern(ctx, x, y, moduleSize) {
  // Outer border
  ctx.fillStyle = '#000000';
  ctx.fillRect(x, y, moduleSize * 7, moduleSize * 7);
  // White inner
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + moduleSize, y + moduleSize, moduleSize * 5, moduleSize * 5);
  // Black center
  ctx.fillStyle = '#000000';
  ctx.fillRect(x + moduleSize * 2, y + moduleSize * 2, moduleSize * 3, moduleSize * 3);
}

function isFinderArea(row, col, modules) {
  // Top-left
  if (row < 8 && col < 8) return true;
  // Top-right  
  if (row < 8 && col >= modules - 8) return true;
  // Bottom-left
  if (row >= modules - 8 && col < 8) return true;
  return false;
}

function hashString(str) {
  const result = [];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
    result.push(Math.abs(hash));
  }
  // Pad to ensure enough data
  while (result.length < 625) {
    hash = ((hash << 5) - hash) + result.length;
    hash = hash & hash;
    result.push(Math.abs(hash));
  }
  return result;
}
