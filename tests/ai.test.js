import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_LANGUAGES,
  MAX_AI_QUESTION_LENGTH,
  buildGroundedAiPrompt,
  buildOfflineGroundedExplanation,
  sanitizeUserQuestion
} from '../src/core/ai.js';
import { generatePlan } from '../src/core/plan.js';

test('AI supports 9 Indian languages and caps/sanitizes user input', () => {
  assert.equal(AI_LANGUAGES.length, 9);
  const longInput = 'a'.repeat(500) + '\n\x00';
  const clean = sanitizeUserQuestion(longInput);
  assert.equal(clean.length, MAX_AI_QUESTION_LENGTH);
  assert.equal(sanitizeUserQuestion(null), '');
});

test('buildGroundedAiPrompt wraps user text in delimiters and grounds plan data', () => {
  const plan = generatePlan(260, { groups: ['elderly'] });
  const prompt = buildGroundedAiPrompt({
    plan,
    languageCode: 'hi',
    question: 'Can grandpa walk at 6 AM?'
  });
  assert.ok(prompt.includes('Hindi'));
  assert.ok(prompt.includes('<user_question>\nCan grandpa walk at 6 AM?\n</user_question>'));
  assert.ok(prompt.includes('"aqi":260'));
});

test('Offline grounded explainer works across topics with no API key', () => {
  const plan = generatePlan(220, { groups: ['children'] });
  const textMask = buildOfflineGroundedExplanation(plan, 'gu', 'mask?');
  assert.ok(textMask.includes('220'));
  assert.ok(textMask.includes('N95'));

  const textDoctor = buildOfflineGroundedExplanation(plan, 'en', 'when to see a doctor?');
  assert.ok(textDoctor.includes('medical care'));

  const textCooking = buildOfflineGroundedExplanation(plan, 'hi', 'खाना कैसे पकाएं?');
  assert.ok(textCooking.length > 50);
});
