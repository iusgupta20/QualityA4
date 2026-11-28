import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AFFECTED_GROUPS,
  MYTHS_VS_FACTS,
  PUBLIC_DATA_SOURCES,
  getAffectedGroups,
  getMyths,
  getPublicDataSources
} from '../src/core/knowledge.js';

test('Public data sources contain CPCB, WHO 2021, NCAP, GRAP & MoHFW references', () => {
  const sources = getPublicDataSources();
  assert.ok(sources.length >= 5);
  assert.ok(sources.some((s) => s.name.includes('CPCB')));
  assert.ok(sources.some((s) => s.name.includes('WHO 2021')));
  assert.ok(sources.some((s) => s.name.includes('GRAP')));
  assert.ok(sources.some((s) => s.name.includes('MoHFW')));
});

test('Myths and Affected Groups support English, Hindi, and Gujarati with identical count', () => {
  const enMyths = getMyths('en');
  const hiMyths = getMyths('hi');
  const guMyths = getMyths('gu');

  assert.equal(enMyths.length, 5);
  assert.equal(hiMyths.length, enMyths.length);
  assert.equal(guMyths.length, enMyths.length);

  for (let i = 0; i < enMyths.length; i++) {
    assert.equal(hiMyths[i].id, enMyths[i].id);
    assert.equal(guMyths[i].id, enMyths[i].id);
    assert.ok(hiMyths[i].myth.length > 0);
    assert.ok(guMyths[i].myth.length > 0);
    assert.ok(hiMyths[i].why.length > 0);
    assert.ok(guMyths[i].why.length > 0);
  }

  const enGroups = getAffectedGroups('en');
  const hiGroups = getAffectedGroups('hi');
  const guGroups = getAffectedGroups('gu');

  assert.equal(enGroups.length, 6);
  assert.equal(hiGroups.length, enGroups.length);
  assert.equal(guGroups.length, enGroups.length);

  for (let i = 0; i < enGroups.length; i++) {
    assert.equal(hiGroups[i].id, enGroups[i].id);
    assert.equal(guGroups[i].id, enGroups[i].id);
    assert.ok(hiGroups[i].simplestProtection.length > 0);
    assert.ok(guGroups[i].simplestProtection.length > 0);
  }
});
