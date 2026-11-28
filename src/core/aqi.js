/**
 * Pure CPCB National AQI & WHO 2021 air quality calculation module.
 * Zero DOM dependencies.
 */

export const WHO_2021_PM25_24H = 15; // µg/m³ (WHO 2021 24-hour guideline)
export const WHO_2021_PM25_ANNUAL = 5; // µg/m³ (WHO 2021 annual guideline)

/**
 * CPCB National AQI bands (India).
 * Each band has distinct id, AQI range, PM2.5 range (µg/m³), GRAP stage hint,
 * accessible badge symbol, and CSS token key.
 */
export const CPCB_BANDS = [
  {
    id: 'good',
    labelKey: 'bandGood',
    aqiMin: 0,
    aqiMax: 50,
    pm25Min: 0,
    pm25Max: 30,
    grapStage: 'None',
    symbol: '●',
    token: 'good'
  },
  {
    id: 'satisfactory',
    labelKey: 'bandSatisfactory',
    aqiMin: 51,
    aqiMax: 100,
    pm25Min: 30,
    pm25Max: 60,
    grapStage: 'None',
    symbol: '◐',
    token: 'satisfactory'
  },
  {
    id: 'moderate',
    labelKey: 'bandModerate',
    aqiMin: 101,
    aqiMax: 200,
    pm25Min: 60,
    pm25Max: 90,
    grapStage: 'Stage I (if persistent)',
    symbol: '▲',
    token: 'moderate'
  },
  {
    id: 'poor',
    labelKey: 'bandPoor',
    aqiMin: 201,
    aqiMax: 300,
    pm25Min: 90,
    pm25Max: 120,
    grapStage: 'Stage I (Poor)',
    symbol: '■',
    token: 'poor'
  },
  {
    id: 'veryPoor',
    labelKey: 'bandVeryPoor',
    aqiMin: 301,
    aqiMax: 400,
    pm25Min: 120,
    pm25Max: 250,
    grapStage: 'Stage II (Very Poor)',
    symbol: '◆',
    token: 'very-poor'
  },
  {
    id: 'severe',
    labelKey: 'bandSevere',
    aqiMin: 401,
    aqiMax: 500,
    pm25Min: 250,
    pm25Max: 500,
    grapStage: 'Stage III–IV (Severe)',
    symbol: '✖',
    token: 'severe'
  }
];

/**
 * Determine official CAQM GRAP (Graded Response Action Plan) stage for winter smog.
 * @param {number} aqi
 * @returns {string}
 */
export function getGrapStage(aqi) {
  const valid = validateAqi(aqi) ?? 0;
  if (valid <= 200) return 'None';
  if (valid <= 300) return 'Stage I (Poor: 201–300)';
  if (valid <= 400) return 'Stage II (Very Poor: 301–400)';
  if (valid <= 450) return 'Stage III (Severe: 401–450)';
  return 'Stage IV (Severe+: >450)';
}

/**
 * Clamp and validate a numeric AQI value (0..999).
 * @param {unknown} value
 * @returns {number|null}
 */
export function validateAqi(value) {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.min(999, Math.round(num));
}

/**
 * Clamp and validate a numeric PM2.5 value in µg/m³ (0..1500).
 * @param {unknown} value
 * @returns {number|null}
 */
export function validatePm25(value) {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.min(1500, Math.round(num * 10) / 10);
}

/**
 * Convert PM2.5 (µg/m³) to CPCB National AQI using linear interpolation.
 * @param {number} pm25
 * @returns {number}
 */
export function pm25ToCpcbAqi(pm25) {
  const valid = validatePm25(pm25);
  if (valid === null) {
    throw new RangeError('Invalid PM2.5 value');
  }
  if (valid === 0) return 0;

  for (let i = 0; i < CPCB_BANDS.length; i++) {
    const b = CPCB_BANDS[i];
    const lowI = i === 0 ? 0 : b.aqiMin;
    const highI = b.aqiMax;
    const lowC = b.pm25Min;
    const highC = b.pm25Max;
    if (valid <= highC || i === CPCB_BANDS.length - 1) {
      const capped = i === CPCB_BANDS.length - 1 ? Math.min(valid, highC) : valid;
      const ratio = (capped - lowC) / (highC - lowC);
      return Math.round(lowI + ratio * (highI - lowI));
    }
  }
  return 500;
}

/**
 * Estimate PM2.5 (µg/m³) from CPCB National AQI using inverse linear interpolation.
 * @param {number} aqi
 * @returns {number}
 */
export function cpcbAqiToPm25(aqi) {
  const valid = validateAqi(aqi);
  if (valid === null) {
    throw new RangeError('Invalid AQI value');
  }
  if (valid === 0) return 0;

  for (let i = 0; i < CPCB_BANDS.length; i++) {
    const b = CPCB_BANDS[i];
    const lowI = i === 0 ? 0 : b.aqiMin;
    const highI = b.aqiMax;
    if (valid <= highI || i === CPCB_BANDS.length - 1) {
      const capped = i === CPCB_BANDS.length - 1 ? Math.min(valid, 500) : valid;
      const ratio = (capped - lowI) / (highI - lowI);
      const pm = b.pm25Min + ratio * (b.pm25Max - b.pm25Min);
      return Math.round(pm * 10) / 10;
    }
  }
  return 500;
}

/**
 * Get the CPCB band object for a given AQI value.
 * @param {number} aqi
 */
export function getCpcbBand(aqi) {
  const valid = validateAqi(aqi);
  const safeAqi = valid === null ? 0 : valid;
  for (const band of CPCB_BANDS) {
    if (safeAqi <= band.aqiMax) {
      return band;
    }
  }
  return CPCB_BANDS[CPCB_BANDS.length - 1];
}

/**
 * Calculate how many times above the WHO 2021 24-hour PM2.5 guideline (15 µg/m³) a level is.
 * @param {number} pm25
 * @returns {number}
 */
export function getWhoMultiple(pm25) {
  const valid = validatePm25(pm25);
  if (valid === null) return 0;
  return Math.round((valid / WHO_2021_PM25_24H) * 10) / 10;
}
