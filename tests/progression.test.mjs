import test from 'node:test';
import assert from 'node:assert/strict';
import { warmupSets, est1RM, suggestNext, detectPlateau } from '../src/utils/progression.js';

test('warmupSets pour 100 kg', () => {
  assert.deepEqual(warmupSets(100), [
    { weight: 40, reps: 10 },
    { weight: 60, reps: 5 },
    { weight: 80, reps: 3 },
    { weight: 90, reps: 1 }
  ]);
});

test('warmupSets vide pour une charge légère', () => {
  assert.deepEqual(warmupSets(30), []);
});

test('est1RM (Epley)', () => {
  assert.equal(est1RM(100, 5), 116.7);
  assert.equal(est1RM(100, 1), 100);
  assert.equal(est1RM(100, 0), 0);
});

test('suggestNext : augmentation, maintien, poids du corps, vide', () => {
  const full = [{ weight: 100, reps: 10 }, { weight: 100, reps: 10 }, { weight: 100, reps: 10 }];
  assert.equal(suggestNext(full).weight, 102.5);
  const partial = [{ weight: 100, reps: 8 }, { weight: 100, reps: 9 }];
  assert.deepEqual([suggestNext(partial).weight, suggestNext(partial).reps], [100, 9]);
  const bw = suggestNext([{ weight: 0, reps: 8 }, { weight: 0, reps: 10 }], true);
  assert.deepEqual([bw.weight, bw.reps], [0, 9]);
  assert.equal(suggestNext([]), null);
});

test('detectPlateau', () => {
  assert.equal(detectPlateau([50, 60, 70]), false);
  assert.equal(detectPlateau([100, 90, 95, 100]), true);
  assert.equal(detectPlateau([100, 101, 102, 103]), false);
});
