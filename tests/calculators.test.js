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
