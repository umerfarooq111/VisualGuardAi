/**
 * VisualGuard AI — Client-Side Canvas Privacy Protection Renderer
 * 
 * Renders actual visual privacy concealment over detected bounding boxes:
 *  - Gaussian Blur: Soft convolution blur filter over target area
 *  - Mosaic Pixelation: True block-downsampling / mosaic pixelation
 *  - Solid Mask: High-security opaque blackout fill
 */

/**
 * Apply privacy protection on an HTML5 canvas over specified bounding boxes.
 * 
 * @param {HTMLCanvasElement} canvas - Target canvas
 * @param {HTMLImageElement|HTMLVideoElement} sourceMedia - Source media
 * @param {Array<Object>} concealedEntities - Entities to conceal, with bbox { x, y, width, height } in percentages (0-100)
 * @param {'blur' | 'pixelate' | 'solid_mask'} style - Protection style
 * @param {number} intensity - Concealment intensity (0 - 100)
 */
export function renderProtectedCanvas(canvas, sourceMedia, concealedEntities = [], style = 'blur', intensity = 35) {
  if (!canvas || !sourceMedia) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;

  // 1. Draw base original media
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(sourceMedia, 0, 0, width, height);

  if (!concealedEntities || concealedEntities.length === 0) return;

  // 2. Iterate each entity marked for concealment
  concealedEntities.forEach((entity) => {
    const bbox = entity.bbox;
    if (!bbox) return;

    // Convert percentage coordinates (0 - 100) to canvas pixel coordinates
    const x = Math.round((bbox.x / 100) * width);
    const y = Math.round((bbox.y / 100) * height);
    const w = Math.round((bbox.width / 100) * width);
    const h = Math.round((bbox.height / 100) * height);

    if (w <= 0 || h <= 0) return;

    ctx.save();

    if (style === 'solid_mask') {
      // Solid Blackout Mask (Zero-Information Leakage)
      ctx.fillStyle = '#0f172a'; // Deep slate blackout
      ctx.beginPath();
      // Rounded corner box for clean presentation
      ctx.roundRect ? ctx.roundRect(x, y, w, h, 4) : ctx.rect(x, y, w, h);
      ctx.fill();

      // Subtle security border
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#334155';
      ctx.stroke();
    } else if (style === 'pixelate') {
      // Mosaic Pixelation
      // Factor 0.05 - 1.0 (higher intensity = larger, coarser mosaic blocks)
      const factor = Math.max(0.05, Math.min(1.0, intensity / 100));
      // Number of mosaic cells across the target: 100% -> 3 cells, 40% -> 8 cells, 15% -> 14 cells
      const cellsAcross = Math.max(2, Math.round(16 - factor * 13));
      const blockSize = Math.max(4, Math.round(w / cellsAcross));
      
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      const downW = Math.max(1, Math.floor(w / blockSize));
      const downH = Math.max(1, Math.floor(h / blockSize));

      tempCanvas.width = downW;
      tempCanvas.height = downH;

      if (tempCtx) {
        tempCtx.imageSmoothingEnabled = false;
        // Draw cropped region into mini canvas (downsample without smoothing for crisp blocks)
        tempCtx.drawImage(canvas, x, y, w, h, 0, 0, downW, downH);

        // Draw back scaled up with pixelation
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tempCanvas, 0, 0, downW, downH, x, y, w, h);
        // Restore image smoothing so other canvas operations and compositor remain smooth
        ctx.imageSmoothingEnabled = true;
      }
    } else {
      // Gaussian Blur (Guaranteed Opaque Anonymization)
      const factor = Math.max(0.05, Math.min(1.0, intensity / 100));
      
      // Step 1: Downsample target region to break high-frequency facial features (eyes, mouth, contours)
      // At 100% intensity, downsizes to very coarse 4-6px grid; at 40%, ~12-16px grid
      const downsampleCells = Math.max(3, Math.round(22 - factor * 18));
      const downW = Math.max(2, Math.round(w / Math.max(1, Math.round(w / downsampleCells))));
      const downH = Math.max(2, Math.round(h / Math.max(1, Math.round(h / downsampleCells))));

      const downCanvas = document.createElement('canvas');
      downCanvas.width = downW;
      downCanvas.height = downH;
      const downCtx = downCanvas.getContext('2d');

      if (downCtx) {
        downCtx.imageSmoothingEnabled = true;
        downCtx.drawImage(canvas, x, y, w, h, 0, 0, downW, downH);

        // Step 2: Intermediate canvas for Gaussian blur pass with edge padding
        const blurRadius = Math.max(4, Math.round(factor * 18));
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = w;
        tempCanvas.height = h;
        const tempCtx = tempCanvas.getContext('2d');

        if (tempCtx) {
          tempCtx.imageSmoothingEnabled = true;
          tempCtx.imageSmoothingQuality = 'high';
          // Scale coarse downsampled patch back up with bilinear interpolation
          tempCtx.drawImage(downCanvas, 0, 0, downW, downH, 0, 0, w, h);

          // Apply Gaussian blur filter pass over the smoothed patch
          tempCtx.filter = `blur(${blurRadius}px)`;
          tempCtx.drawImage(tempCanvas, 0, 0, w, h, 0, 0, w, h);

          // Overwrite original unblurred face completely (prevents underlying crisp face from shining through)
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(tempCanvas, 0, 0, w, h, x, y, w, h);
        }
      }
    }

    ctx.restore();
  });
}

/**
 * Generate a downloadable Blob from a canvas
 * @param {HTMLCanvasElement} canvas 
 * @param {'image/png' | 'image/jpeg'} format 
 * @returns {Promise<Blob>}
 */
export function exportCanvasToBlob(canvas, format = 'image/png') {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, format, 0.95);
  });
}
