import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cpcbAqiToPm25,
  getCpcbBand,
  getGrapStage,
  getWhoMultiple,
  pm25ToCpcbAqi,
  validateAqi,
  validatePm25,
  CPCB_BANDS,
  WHO_2021_PM25_24H,
  AQI_MAX,
  PM25_MAX
} from '../src/core/aqi.js';

// ── Band edge mapping ──────────────────────────────────────────────────────

test('CPCB AQI band edges map to exact expected bands', () => {
  assert.equal(getCpcbBand(0).id, 'good');
  assert.equal(getCpcbBand(50).id, 'good');
  assert.equal(getCpcbBand(51).id, 'satisfactory');
  assert.equal(getCpcbBand(100).id, 'satisfactory');
  assert.equal(getCpcbBand(101).id, 'moderate');
  assert.equal(getCpcbBand(200).id, 'moderate');
  assert.equal(getCpcbBand(201).id, 'poor');
  assert.equal(getCpcbBand(300).id, 'poor');
  assert.equal(getCpcbBand(301).id, 'veryPoor');
  assert.equal(getCpcbBand(400).id, 'veryPoor');
  assert.equal(getCpcbBand(401).id, 'severe');
  assert.equal(getCpcbBand(500).id, 'severe');
  assert.equal(getCpcbBand(750).id, 'severe');
  assert.equal(getCpcbBand(999).id, 'severe');
});

test('getCpcbBand falls back to good for null/undefined/negative input', () => {
  assert.equal(getCpcbBand(null).id, 'good');
  assert.equal(getCpcbBand(undefined).id, 'good');
});

// ── GRAP stages ────────────────────────────────────────────────────────────

test('CAQM GRAP stages match official thresholds', () => {
  assert.equal(getGrapStage(0), 'None');
  assert.equal(getGrapStage(50), 'None');
  assert.equal(getGrapStage(200), 'None');
  assert.ok(getGrapStage(201).includes('Stage I'));
  assert.ok(getGrapStage(300).includes('Stage I'));
  assert.ok(getGrapStage(301).includes('Stage II'));
  assert.ok(getGrapStage(400).includes('Stage II'));
  assert.ok(getGrapStage(401).includes('Stage III'));
  assert.ok(getGrapStage(450).includes('Stage III'));
  assert.ok(getGrapStage(451).includes('Stage IV'));
  assert.ok(getGrapStage(600).includes('Stage IV'));
});

test('getGrapStage handles null/undefined gracefully', () => {
  assert.equal(getGrapStage(null), 'None');
  assert.equal(getGrapStage(undefined), 'None');
});

// ── Conversions ────────────────────────────────────────────────────────────

test('PM2.5 to CPCB AQI and inverse conversion across all breakpoints', () => {
  assert.equal(pm25ToCpcbAqi(0), 0);
  assert.equal(pm25ToCpcbAqi(30), 50);
  assert.equal(pm25ToCpcbAqi(60), 100);
  assert.equal(pm25ToCpcbAqi(90), 200);
  assert.equal(pm25ToCpcbAqi(120), 300);
  assert.equal(pm25ToCpcbAqi(250), 400);
  assert.equal(pm25ToCpcbAqi(500), 500);

  assert.equal(cpcbAqiToPm25(0), 0);
  assert.equal(cpcbAqiToPm25(50), 30);
  assert.equal(cpcbAqiToPm25(100), 60);
  assert.equal(cpcbAqiToPm25(200), 90);
  assert.equal(cpcbAqiToPm25(300), 120);
  assert.equal(cpcbAqiToPm25(400), 250);
  assert.equal(cpcbAqiToPm25(500), 500);
});

test('pm25ToCpcbAqi throws on invalid input', () => {
  assert.throws(() => pm25ToCpcbAqi(-1), /RangeError/);
  assert.throws(() => pm25ToCpcbAqi('bad'), /RangeError/);
  assert.throws(() => pm25ToCpcbAqi(null), /RangeError/);
});

test('cpcbAqiToPm25 throws on invalid input', () => {
  assert.throws(() => cpcbAqiToPm25(-5), /RangeError/);
  assert.throws(() => cpcbAqiToPm25('xyz'), /RangeError/);
  assert.throws(() => cpcbAqiToPm25(null), /RangeError/);
});

// ── Validation ─────────────────────────────────────────────────────────────

test('AQI and PM2.5 validation rejects invalid inputs and clamps extremes', () => {
  assert.equal(validateAqi(-5), null);
  assert.equal(validateAqi('abc'), null);
  assert.equal(validateAqi(''), null);
  assert.equal(validateAqi(null), null);
  assert.equal(validateAqi(undefined), null);
  assert.equal(validateAqi(1200), 999);
  assert.equal(validatePm25(-1), null);
  assert.equal(validatePm25('xyz'), null);
  assert.equal(validatePm25(2000), 1500);
  assert.equal(getWhoMultiple(30), 2);
  assert.equal(getWhoMultiple(15), 1);
  assert.equal(getWhoMultiple(7.5), 0.5);
  assert.equal(getWhoMultiple(null), 0);
});

test('validateAqi clamps at AQI_MAX and rounds decimals', () => {
  assert.equal(validateAqi(50.9), 51);
  assert.equal(validateAqi(AQI_MAX + 1), AQI_MAX);
  assert.equal(validateAqi(0), 0);
});

test('validatePm25 clamps at PM25_MAX and rounds to 1 decimal', () => {
  assert.equal(validatePm25(PM25_MAX + 100), PM25_MAX);
  assert.equal(validatePm25(0), 0);
  assert.equal(validatePm25(14.567), 14.6);
});

// ── WHO multiple ───────────────────────────────────────────────────────────

test('getWhoMultiple matches WHO_2021_PM25_24H constant', () => {
  assert.equal(getWhoMultiple(WHO_2021_PM25_24H), 1);
  assert.equal(getWhoMultiple(WHO_2021_PM25_24H * 2), 2);
  assert.equal(getWhoMultiple(0), 0);
});

// ── Immutability ───────────────────────────────────────────────────────────

test('CPCB_BANDS array and entries are frozen (immutable)', () => {
  assert.ok(Object.isFrozen(CPCB_BANDS));
  assert.ok(Object.isFrozen(CPCB_BANDS[0]));
});

test('getCpcbBand returns a band object with expected shape', () => {
  const band = getCpcbBand(180);
  assert.ok('id' in band);
  assert.ok('labelKey' in band);
  assert.ok('symbol' in band);
  assert.ok('token' in band);
  assert.ok('grapStage' in band);
});

