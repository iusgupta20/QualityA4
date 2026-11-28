import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCo2Savings,
  calculateExposureComparison
} from '../src/core/calculators.js';

test('Exposure comparison marks output as indicative and shows reduction', () => {
  const res = calculateExposureComparison({
    aqi: 320,
    commuteMode: 'twoWheeler',
    cookingFuel: 'biomassWood',
    purifier: 'none',
    budget: 'lowCost'
  });

  assert.equal(res.isIndicative, true);
  assert.ok(res.typicalDailyExposure > res.recommendedDailyExposure);
  assert.ok(res.reductionPercent > 20);
  assert.ok(res.assumptions.length >= 2);
});

test('Exposure comparison handles clean air edge case safely', () => {
  const res = calculateExposureComparison({
    aqi: 25,
    commuteMode: 'stayHome',
    cookingFuel: 'lpgElectric',
    purifier: 'none',
    budget: 'freeOnly'
  });
  assert.equal(res.isIndicative, true);
  assert.ok(res.outdoorPm25 >= 5);
  assert.ok(res.typicalDailyExposure > 0);
  assert.ok(res.recommendedDailyExposure >= 0);
});

test('CO2 savings calculator computes weekly and annual indicative savings', () => {
  const res = calculateCo2Savings({
    carKmReplacedPerWeek: 50,
    vehicleType: 'car',
    switchedToCleanCooking: true,
    avoidedWasteBurning: true
  });

  assert.equal(res.isIndicative, true);
  // 50 * 0.18 + 8 + 3 = 20.0 kg/week
  assert.equal(res.weeklyKgCo2, 20);
  assert.equal(res.annualKgCo2, 1040);
  assert.ok(res.treesEquivalent > 0);
});

test('CO2 savings handles two-wheeler and zero boundary inputs', () => {
  const res = calculateCo2Savings({
    carKmReplacedPerWeek: 100,
    vehicleType: 'twoWheeler',
    switchedToCleanCooking: false,
    avoidedWasteBurning: false
  });
  // 100 * 0.06 = 6.0 kg/week
  assert.equal(res.weeklyKgCo2, 6);
  assert.equal(res.annualKgCo2, 312);

  const zero = calculateCo2Savings({
    carKmReplacedPerWeek: 0,
    switchedToCleanCooking: false,
    avoidedWasteBurning: false
  });
  assert.equal(zero.weeklyKgCo2, 0);
  assert.equal(zero.annualKgCo2, 0);
});
