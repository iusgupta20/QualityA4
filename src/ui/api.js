/**
 * Network API helpers with strict timeouts and zero persistent key storage.
 * Uses Open-Meteo Geocoding & Air Quality APIs (open, no key required)
 * and optional Gemini API (key kept in memory only).
 * @module api
 */

import { pm25ToCpcbAqi } from '../core/aqi.js';
import { sanitizeAiAnswer } from '../core/ai.js';

/** @constant {number} Default fetch timeout in milliseconds */
const DEFAULT_TIMEOUT_MS = 10_000;

/** @constant {number} Gemini API timeout in milliseconds */
const GEMINI_TIMEOUT_MS = 15_000;

/** @constant {number} Maximum city query length */
const MAX_CITY_QUERY_LENGTH = 80;

/**
 * Fetch JSON with AbortController timeout.
 * Throws on non-2xx status or timeout.
 * @param {string} url
 * @param {RequestInit} [options]
 * @param {number} [timeoutMs]
 * @returns {Promise<unknown>}
 */
async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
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
 * @throws {Error} if the city is not found or live PM2.5 is unavailable
 */
export async function fetchCityAirQuality(cityName) {
  const query = String(cityName ?? '').trim().slice(0, MAX_CITY_QUERY_LENGTH);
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
    admin1: place.admin1 ?? '',
    country: place.country ?? '',
    pm25,
    aqi
  };
}

/**
 * Build the Gemini REST API endpoint URL for a given model.
 * @param {string} model
 * @param {string} apiKey
 * @returns {string}
 */
function geminiUrl(model, apiKey) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
}

/**
 * Call Gemini text model with a grounded prompt (optional, key in memory only).
 * @param {string} apiKey
 * @param {string} prompt
 * @returns {Promise<string>}
 * @throws {Error} if the API key is missing or the request fails
 */
export async function callGeminiText(apiKey, prompt) {
  const cleanKey = String(apiKey ?? '').trim();
  if (!cleanKey) throw new Error('Missing API key');

  const data = await fetchWithTimeout(
    geminiUrl('gemini-2.5-flash', cleanKey),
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
    GEMINI_TIMEOUT_MS
  );

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return sanitizeAiAnswer(text);
}

/**
 * Call Gemini Vision API on a downscaled base64 JPEG to read an AQI display or estimate haze.
 * @param {string} apiKey
 * @param {string} base64Jpeg - without data URL prefix
 * @returns {Promise<string>} raw JSON string from model
 * @throws {Error} if the API key is missing or the request fails
 */
export async function callGeminiVisionHaze(apiKey, base64Jpeg) {
  const cleanKey = String(apiKey ?? '').trim();
  if (!cleanKey) throw new Error('Missing API key');

  const prompt =
    'Inspect this image. If it shows a digital AQI monitor/screen, extract the integer AQI as detectedAqi and set mode to "display_reading". Otherwise judge outdoor sky haze and set mode to "haze_estimate" with detectedAqi null. Return ONLY valid JSON with keys: mode ("display_reading"|"haze_estimate"), detectedAqi (number|null), hazeLevel ("clear"|"lightHaze"|"moderateHaze"|"heavySmog"), summary (short plain sentence noting this is a visual hint).';

  const data = await fetchWithTimeout(
    geminiUrl('gemini-2.5-flash', cleanKey),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inlineData: { mimeType: 'image/jpeg', data: base64Jpeg } }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 200
        }
      })
    },
    GEMINI_TIMEOUT_MS
  );

  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

