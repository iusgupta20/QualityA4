import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cpcbAqiToPm25,
  getCpcbBand,
  getGrapStage,
  getWhoMultiple,
  pm25ToCpcbAqi,
  validateAqi,
  validatePm25
} from '../src/core/aqi.js';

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
});

test('CAQM GRAP stages match official thresholds', () => {
  assert.equal(getGrapStage(50), 'None');
  assert.equal(getGrapStage(200), 'None');
  assert.ok(getGrapStage(250).includes('Stage I'));
  assert.ok(getGrapStage(350).includes('Stage II'));
  assert.ok(getGrapStage(420).includes('Stage III'));
  assert.ok(getGrapStage(480).includes('Stage IV'));
});

test('PM2.5 to CPCB AQI and inverse conversion', () => {
  assert.equal(pm25ToCpcbAqi(0), 0);
  assert.equal(pm25ToCpcbAqi(30), 50);
  assert.equal(pm25ToCpcbAqi(60), 100);
  assert.equal(pm25ToCpcbAqi(90), 200);
  assert.equal(pm25ToCpcbAqi(120), 300);
  assert.equal(pm25ToCpcbAqi(250), 400);
  assert.equal(pm25ToCpcbAqi(500), 500);

  assert.equal(cpcbAqiToPm25(50), 30);
  assert.equal(cpcbAqiToPm25(100), 60);
  assert.equal(cpcbAqiToPm25(200), 90);
  assert.equal(cpcbAqiToPm25(300), 120);
  assert.equal(cpcbAqiToPm25(400), 250);
});

test('AQI and PM2.5 validation rejects invalid inputs and clamps extremes', () => {
  assert.equal(validateAqi(-5), null);
  assert.equal(validateAqi('abc'), null);
  assert.equal(validateAqi(''), null);
  assert.equal(validateAqi(1200), 999);
  assert.equal(validatePm25(-1), null);
  assert.equal(validatePm25(2000), 1500);
  assert.equal(getWhoMultiple(30), 2);
});
