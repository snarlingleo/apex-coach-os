import test from 'node:test';
import assert from 'node:assert/strict';
import { warmupSets, est1RM, suggestNext, detectPlateau, repRange, effortLabel } from '../src/utils/progression.js';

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

test('repRange : lourd 6-10, isolation 10-15', () => {
  assert.deepEqual(repRange('Barre'), { min: 6, max: 10 });
  assert.deepEqual(repRange('Haltères'), { min: 10, max: 15 });
  assert.deepEqual(repRange('Machine'), { min: 10, max: 15 });
  assert.deepEqual(repRange(undefined), { min: 10, max: 15 });
});

test('suggestNext (barre) : augmentation, maintien, poids du corps, vide', () => {
  const full = [{ weight: 100, reps: 10 }, { weight: 100, reps: 10 }, { weight: 100, reps: 10 }];
  const up = suggestNext(full, false, 'Barre');
  assert.deepEqual([up.weight, up.reps], [102.5, 6]);

  const partial = [{ weight: 100, reps: 8 }, { weight: 100, reps: 9 }];
  const keep = suggestNext(partial, false, 'Barre');
  assert.deepEqual([keep.weight, keep.reps], [100, 9]);

  const bw = suggestNext([{ weight: 0, reps: 8 }, { weight: 0, reps: 10 }], true);
  assert.deepEqual([bw.weight, bw.reps], [0, 9]);

  assert.equal(suggestNext([]), null);
});

test('suggestNext (isolation) : fourchette 10-15', () => {
  const mid = [{ weight: 20, reps: 12 }, { weight: 20, reps: 12 }];
  const keep = suggestNext(mid, false, 'Haltères');
  assert.deepEqual([keep.weight, keep.reps], [20, 13]);

  const top = [{ weight: 20, reps: 15 }, { weight: 20, reps: 15 }];
  const up = suggestNext(top, false, 'Haltères');
  assert.deepEqual([up.weight, up.reps], [22.5, 10]);
});

test('suggestNext : le RPE module la décision', () => {
  // Effort maximal : on garde la charge, même au haut de la fourchette
  const maxEffort = suggestNext([{ weight: 100, reps: 10, rpe: 10 }], false, 'Barre');
  assert.deepEqual([maxEffort.weight, maxEffort.reps], [100, 10]);

  // Effort facile : deux répétitions de plus
  const easy = [{ weight: 100, reps: 8, rpe: 7 }, { weight: 100, reps: 8, rpe: 7 }];
  const easyNext = suggestNext(easy, false, 'Barre');
  assert.deepEqual([easyNext.weight, easyNext.reps], [100, 10]);

  // Effort modéré (RPE 8) : une répétition de plus
  const mid = suggestNext([{ weight: 100, reps: 8, rpe: 8 }], false, 'Barre');
  assert.deepEqual([mid.weight, mid.reps], [100, 9]);
});

test('suggestNext : série à l’échec = on garde la charge', () => {
  const next = suggestNext([{ weight: 100, reps: 6, type: 'fail' }], false, 'Barre');
  assert.deepEqual([next.weight, next.reps], [100, 6]);
});

test('suggestNext : les séries dégressives sont ignorées', () => {
  const sets = [
    { weight: 100, reps: 8 },
    { weight: 60, reps: 15, type: 'drop' }
  ];
  const next = suggestNext(sets, false, 'Barre');
  assert.deepEqual([next.weight, next.reps], [100, 9]);
  assert.equal(suggestNext([{ weight: 60, reps: 15, type: 'drop' }], false, 'Barre'), null);
});

test('detectPlateau', () => {
  assert.equal(detectPlateau([50, 60, 70]), false);
  assert.equal(detectPlateau([100, 90, 95, 100]), true);
  assert.equal(detectPlateau([100, 101, 102, 103]), false);
});

test('effortLabel : RIR = 10 - RPE', () => {
  assert.equal(effortLabel(8, 'rpe'), 'RPE 8');
  assert.equal(effortLabel(10, 'rir'), 'RIR 0');
  assert.equal(effortLabel(6, 'rir'), 'RIR 4');
});
