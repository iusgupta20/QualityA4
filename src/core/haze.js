/**
 * Pure local haze estimation from downscaled RGBA pixel data + AI vision JSON validator.
 * Explicitly returns a visual hint only — never a scientific AQI measurement.
 * Zero DOM dependencies.
 */

export const HAZE_LEVELS = ['clear', 'lightHaze', 'moderateHaze', 'heavySmog'];

/**
 * Estimate outdoor haze from an RGBA pixel buffer (e.g. from a downscaled canvas).
 * Looks at:
 * 1. RMS luminance contrast (low contrast = scattering/haze)
 * 2. Mean saturation (low saturation + mid-high brightness = grey/white smog)
 * 3. Warm/yellowish-brown tint ratio (winter smog often has warm scattering)
 *
 * @param {Uint8ClampedArray|number[]} rgba - flat RGBA array (length = width * height * 4)
 * @param {number} width
 * @param {number} height
 * @returns {{
 *   isHintOnly: true,
 *   level: 'clear'|'lightHaze'|'moderateHaze'|'heavySmog',
 *   contrastScore: number,
 *   greyHazeRatio: number,
 *   meanBrightness: number
 * }}
 */
export function estimateHazeFromPixels(rgba, width, height) {
  if (!rgba || width <= 0 || height <= 0 || rgba.length < width * height * 4) {
    throw new Error('Invalid RGBA pixel buffer');
  }

  const totalPixels = width * height;
  let sumLum = 0;
  let sumLumSq = 0;
  let hazyPixelCount = 0;

  for (let i = 0; i < totalPixels * 4; i += 4) {
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];

    // Rec. 709 relative luminance (0..255)
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sumLum += lum;
    sumLumSq += lum * lum;

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;

    // Low saturation + moderate-to-high brightness + slight warm/grey cast
    if (sat < 0.22 && lum > 95 && lum < 235 && r >= b - 12) {
      hazyPixelCount++;
    }
  }

  const meanLum = sumLum / totalPixels;
  const variance = Math.max(0, sumLumSq / totalPixels - meanLum * meanLum);
  const stdDev = Math.sqrt(variance); // 0..128 approx
  const contrastScore = Math.round((stdDev / 64) * 100) / 100; // ~0.0 to 1.5+
  const greyHazeRatio = Math.round((hazyPixelCount / totalPixels) * 100) / 100;
  const meanBrightness = Math.round(meanLum);

  let level = 'clear';
  if (contrastScore < 0.28 || (greyHazeRatio > 0.65 && contrastScore < 0.45)) {
    level = 'heavySmog';
  } else if (contrastScore < 0.45 || greyHazeRatio > 0.45) {
    level = 'moderateHaze';
  } else if (contrastScore < 0.65 || greyHazeRatio > 0.25) {
    level = 'lightHaze';
  }

  return {
    isHintOnly: true,
    level,
    contrastScore,
    greyHazeRatio,
    meanBrightness
  };
}

/**
 * Validate and sanitize JSON output from a GenAI vision call for photo haze/AQI display reading.
 * @param {string} rawText
 * @returns {{
 *   valid: boolean,
 *   isHintOnly: true,
 *   mode: 'display_reading'|'haze_estimate',
 *   detectedAqi: number|null,
 *   hazeLevel: 'clear'|'lightHaze'|'moderateHaze'|'heavySmog',
 *   summary: string
 * }}
 */
export function parseAiHazeResponse(rawText) {
  const fallback = {
    valid: false,
    isHintOnly: true,
    mode: 'haze_estimate',
    detectedAqi: null,
    hazeLevel: 'moderateHaze',
    summary: 'Could not verify AI photo output. Use local haze hint or manual AQI.'
  };

  if (typeof rawText !== 'string' || !rawText.trim()) {
    return fallback;
  }

  // Strip optional markdown code fences
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return fallback;
  }

  if (!parsed || typeof parsed !== 'object') {
    return fallback;
  }

  const mode = parsed.mode === 'display_reading' ? 'display_reading' : 'haze_estimate';
  const hazeLevel = HAZE_LEVELS.includes(parsed.hazeLevel)
    ? parsed.hazeLevel
    : 'moderateHaze';

  let detectedAqi = null;
  if (parsed.detectedAqi !== null && parsed.detectedAqi !== undefined) {
    const num = Number(parsed.detectedAqi);
    if (Number.isFinite(num) && num >= 0 && num <= 999) {
      detectedAqi = Math.round(num);
    }
  }

  const summary =
    typeof parsed.summary === 'string' && parsed.summary.trim().length > 0
      ? parsed.summary.trim().slice(0, 280)
      : 'Visual hint only — not a scientific measurement.';

  return {
    valid: true,
    isHintOnly: true,
    mode,
    detectedAqi,
    hazeLevel,
    summary
  };
}
