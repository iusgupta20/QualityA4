import test from 'node:test';
import assert from 'node:assert/strict';
import { TRANSLATIONS, UI_LANGUAGES, t } from '../src/core/i18n.js';

test('All UI languages (en, hi, gu) have exact translation key parity', () => {
  const baseKeys = Object.keys(TRANSLATIONS.en).sort();
  for (const lang of UI_LANGUAGES) {
    const keys = Object.keys(TRANSLATIONS[lang]).sort();
    assert.deepEqual(keys, baseKeys, `Key mismatch for language: ${lang}`);
    for (const k of keys) {
      assert.ok(
        typeof TRANSLATIONS[lang][k] === 'string' && TRANSLATIONS[lang][k].trim().length > 0,
        `Empty translation for ${lang}.${k}`
      );
    }
  }
  assert.equal(t('en', 'appName'), 'Clean Air Helper');
});
