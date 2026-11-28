/**
 * Camera / photo handler:
 * - Downscales selected image on an offscreen canvas (max 320px) for efficiency
 * - Runs local pixel haze estimation (no upload)
 * - Optionally calls Gemini Vision if user provided an API key in memory,
 *   and validates its JSON output.
 */

import { estimateHazeFromPixels, parseAiHazeResponse } from '../core/haze.js';
import { callGeminiVisionHaze } from './api.js';

const MAX_DIM = 320;

/**
 * Downscale an image File to max 320px and return pixel data + base64 JPEG.
 * @param {File} file
 * @returns {Promise<{ rgba: Uint8ClampedArray, width: number, height: number, base64Jpeg: string }>}
 */
function downscaleImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, width, height);

        const imageData = ctx.getImageData(0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        const base64Jpeg = dataUrl.split(',')[1] || '';

        resolve({
          rgba: imageData.data,
          width,
          height,
          base64Jpeg
        });
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read the selected image.'));
    };
    img.src = url;
  });
}

/**
 * Analyze an uploaded/captured photo locally, and optionally with Gemini Vision.
 * @param {File} file
 * @param {string} [apiKey] - in-memory only
 */
export async function analyzePhoto(file, apiKey = '') {
  const { rgba, width, height, base64Jpeg } = await downscaleImageFile(file);
  const localResult = estimateHazeFromPixels(rgba, width, height);

  let aiResult = null;
  if (apiKey && apiKey.trim().length > 0) {
    try {
      const rawJson = await callGeminiVisionHaze(apiKey, base64Jpeg);
      aiResult = parseAiHazeResponse(rawJson);
    } catch {
      aiResult = {
        valid: false,
        isHintOnly: true,
        mode: 'haze_estimate',
        detectedAqi: null,
        hazeLevel: localResult.level,
        summary: 'AI photo check failed; showing local pixel hint only.'
      };
    }
  }

  return {
    localResult,
    aiResult
  };
}
