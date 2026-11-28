import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateHazeFromPixels, parseAiHazeResponse } from '../src/core/haze.js';

test('estimateHazeFromPixels detects heavySmog on uniform grey pixels', () => {
  const width = 4;
  const height = 4;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < rgba.length; i += 4) {
    rgba[i] = 175;
    rgba[i + 1] = 175;
    rgba[i + 2] = 170;
    rgba[i + 3] = 255;
  }
  const res = estimateHazeFromPixels(rgba, width, height);
  assert.equal(res.isHintOnly, true);
  assert.equal(res.level, 'heavySmog');
});

test('estimateHazeFromPixels detects clear on high-contrast colourful pixels', () => {
  const width = 4;
  const height = 4;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    if (i % 2 === 0) {
      rgba[idx] = 20;
      rgba[idx + 1] = 110;
      rgba[idx + 2] = 230;
    } else {
      rgba[idx] = 240;
      rgba[idx + 1] = 245;
      rgba[idx + 2] = 250;
    }
    rgba[idx + 3] = 255;
  }
  const res = estimateHazeFromPixels(rgba, width, height);
  assert.equal(res.isHintOnly, true);
  assert.equal(res.level, 'clear');
});

test('estimateHazeFromPixels throws on invalid input', () => {
  assert.throws(() => estimateHazeFromPixels(null, 10, 10));
  assert.throws(() => estimateHazeFromPixels(new Uint8ClampedArray(4), 0, 0));
});

test('parseAiHazeResponse validates JSON and rejects malformed output safely', () => {
  const good = parseAiHazeResponse(
    '```json\n{"mode":"display_reading","detectedAqi":287,"hazeLevel":"moderateHaze","summary":"Monitor reads 287."}\n```'
  );
  assert.equal(good.valid, true);
  assert.equal(good.isHintOnly, true);
  assert.equal(good.mode, 'display_reading');
  assert.equal(good.detectedAqi, 287);

  const bad = parseAiHazeResponse('not json at all');
  assert.equal(bad.valid, false);
  assert.equal(bad.isHintOnly, true);
  assert.equal(bad.detectedAqi, null);

  const empty = parseAiHazeResponse('');
  assert.equal(empty.valid, false);
});
