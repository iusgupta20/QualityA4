/**
 * Network API helpers with strict timeouts and zero persistent key storage.
 * Uses Open-Meteo Geocoding & Air Quality APIs (open, no key required)
 * and optional Gemini API (key kept in memory only).
 */

import { pm25ToCpcbAqi } from '../core/aqi.js';
import { sanitizeAiAnswer } from '../core/ai.js';

const DEFAULT_TIMEOUT_MS = 10000;

/**
 * Fetch JSON with AbortController timeout.
 * @param {string} url
 * @param {RequestInit} [options]
 * @param {number} [timeoutMs]
 */
async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Search a city via Open-Meteo Geocoding API and fetch live PM2.5 via Open-Meteo Air Quality API.
 * @param {string} cityName
 * @returns {Promise<{ name: string, country: string, admin1: string, pm25: number, aqi: number }>}
 */
export async function fetchCityAirQuality(cityName) {
  const query = String(cityName || '').trim().slice(0, 80);
  if (!query) {
    throw new Error('Please enter a city name.');
  }

  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query
  )}&count=1&language=en&format=json`;
  const geoData = await fetchWithTimeout(geoUrl);

  const place = geoData?.results?.[0];
  if (!place) {
    throw new Error('City not found. Try another spelling or use manual AQI.');
  }

  const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${encodeURIComponent(
    place.latitude
  )}&longitude=${encodeURIComponent(place.longitude)}&current=pm2_5,pm10`;
  const aqData = await fetchWithTimeout(aqUrl);

  const pm25Raw = aqData?.current?.pm2_5;
  if (typeof pm25Raw !== 'number' || !Number.isFinite(pm25Raw)) {
    throw new Error('Live PM2.5 unavailable for this location. Use manual AQI.');
  }

  const pm25 = Math.round(pm25Raw * 10) / 10;
  const aqi = pm25ToCpcbAqi(pm25);

  return {
    name: place.name,
    admin1: place.admin1 || '',
    country: place.country || '',
    pm25,
    aqi
  };
}

/**
 * Call Gemini REST API with a grounded prompt (optional, key in memory only).
 * @param {string} apiKey
 * @param {string} prompt
 * @returns {Promise<string>}
 */
export async function callGeminiText(apiKey, prompt) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('Missing API key');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    cleanKey
  )}`;

  const data = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 350
        }
      })
    },
    15000
  );

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return sanitizeAiAnswer(text);
}

/**
 * Call Gemini Vision API on a downscaled base64 JPEG to read an AQI display or estimate haze.
 * @param {string} apiKey
 * @param {string} base64Jpeg - without data URL prefix
 * @returns {Promise<string>} raw JSON string from model
 */
export async function callGeminiVisionHaze(apiKey, base64Jpeg) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('Missing API key');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    cleanKey
  )}`;

  const prompt =
    'Inspect this image. If it shows a digital AQI monitor/screen, extract the integer AQI as detectedAqi and set mode to "display_reading". Otherwise judge outdoor sky haze and set mode to "haze_estimate" with detectedAqi null. Return ONLY valid JSON with keys: mode ("display_reading"|"haze_estimate"), detectedAqi (number|null), hazeLevel ("clear"|"lightHaze"|"moderateHaze"|"heavySmog"), summary (short plain sentence noting this is a visual hint).';

  const data = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: base64Jpeg
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 200
        }
      })
    },
    15000
  );

  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}
