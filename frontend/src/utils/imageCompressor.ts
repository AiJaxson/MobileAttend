/**
 * Compresses an image blob using canvas
 * @param blob - Original image blob
 * @param maxWidth - Maximum width (default 640px)
 * @param quality - JPEG quality 0-1 (default 0.6)
 * @param timeoutMs - Timeout in milliseconds (default 1000ms)
 * @returns Compressed blob or original if compression fails/times out
 */
export const compressImage = (
  blob: Blob,
  maxWidth = 640,
  quality = 0.6,
  timeoutMs = 1000
): Promise<Blob> => {
  return new Promise((resolve) => {
    // Timeout fallback - return original if compression takes too long
    const timeout = setTimeout(() => {
      console.warn('[ImageCompressor] Timeout, using original image');
      resolve(blob);
    }, timeoutMs);

    const img = new Image();
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      try {
        URL.revokeObjectURL(url);
        
        // Calculate new dimensions
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        // Create canvas and draw resized image
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          clearTimeout(timeout);
          resolve(blob);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // Convert to blob
        canvas.toBlob(
          (compressedBlob) => {
            clearTimeout(timeout);
            if (compressedBlob) {
              console.log(`[ImageCompressor] Compressed: ${blob.size} -> ${compressedBlob.size} bytes`);
              resolve(compressedBlob);
            } else {
              resolve(blob);
            }
          },
          'image/jpeg',
          quality
        );
      } catch (error) {
        console.error('[ImageCompressor] Error:', error);
        clearTimeout(timeout);
        resolve(blob);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      clearTimeout(timeout);
      resolve(blob);
    };

    img.src = url;
  });
};

/**
 * Converts a canvas to a blob
 */
export const canvasToBlob = (
  canvas: HTMLCanvasElement,
  type = 'image/jpeg',
  quality = 0.8
): Promise<Blob | null> => {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });
};

