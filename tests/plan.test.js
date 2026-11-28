import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePlan, normalizeProfile } from '../src/core/plan.js';

test('normalizeProfile filters unknown values via allow-list', () => {
  const p = normalizeProfile({
    groups: ['children', 'invalidGroup'],
    commute: 'rocket',
    cooking: 'biomassWood',
    budget: 'freeOnly'
  });
  assert.deepEqual(p.groups, ['children']);
  assert.equal(p.commute, 'publicTransit');
  assert.equal(p.cooking, 'biomassWood');
  assert.equal(p.budget, 'freeOnly');
});

test('Every plan item includes why and effect, and respects scenarios', () => {
  const plan = generatePlan(340, {
    groups: ['children', 'asthmaCopd', 'outdoorWorker'],
    commute: 'twoWheeler',
    cooking: 'biomassWood',
    heating: 'woodCoal',
    budget: 'lowCost',
    purifier: 'none'
  });

  assert.equal(plan.band.id, 'veryPoor');
  assert.equal(plan.maskAdvice.recommended, true);

  const allItems = [
    ...plan.morning,
    ...plan.daytime,
    ...plan.evening,
    ...plan.indoorHacks,
    ...plan.sustainableAlternatives,
    ...plan.avoid
  ];
  assert.ok(allItems.length >= 8);
  for (const item of allItems) {
    assert.ok(item.title.length > 0);
    assert.ok(item.why.length > 0);
    assert.ok(item.effect.length > 0);
  }

  // Low-cost budget without purifier should suggest DIY Corsi-Rosenthal box-fan filter
  assert.ok(
    plan.indoorHacks.some((h) => h.title.includes('Corsi-Rosenthal')),
    'Expected DIY box-fan filter recommendation for lowCost budget'
  );
  // Biomass cooking should trigger clean cooking alternative
  assert.ok(
    plan.sustainableAlternatives.some((s) => s.title.includes('LPG')),
    'Expected clean cooking alternative for biomassWood'
  );
});

test('Plan handles elderly and heart/diabetes with nocturnal monitoring', () => {
  const plan = generatePlan(280, {
    groups: ['elderly', 'heartDiabetes'],
    commute: 'car',
    cooking: 'lpgElectric',
    heating: 'electric',
    budget: 'moderate',
    purifier: 'hepa'
  });

  assert.ok(plan.evening.some((e) => e.title.includes('Clean Room')));
  assert.ok(plan.indoorHacks.some((h) => h.title.includes('HEPA')));
  assert.ok(plan.daytime.some((d) => d.title.includes('recirculate')));
});

test('Plan supports multilingual generation in Hindi and Gujarati', () => {
  const planHi = generatePlan(
    320,
    { groups: ['children'], commute: 'publicTransit', budget: 'freeOnly' },
    'hi'
  );
  assert.ok(planHi.morning[0].title.length > 0);
  assert.ok(planHi.maskAdvice.title.includes('मास्क'));
  assert.ok(planHi.medicalRedFlags.some((f) => f.includes('सांस')));

  const planGu = generatePlan(
    320,
    { groups: ['children'], commute: 'publicTransit', budget: 'freeOnly' },
    'gu'
  );
  assert.ok(planGu.morning[0].title.length > 0);
  assert.ok(planGu.maskAdvice.title.includes('માસ્ક'));
  assert.ok(planGu.medicalRedFlags.some((f) => f.includes('શ્વાસ')));
});

test('Good AQI makes mask optional for general public', () => {
  const plan = generatePlan(35, { groups: [], commute: 'stayHome' });
  assert.equal(plan.band.id, 'good');
  assert.equal(plan.maskAdvice.recommended, false);
});
