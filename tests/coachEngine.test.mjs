import test from 'node:test';
import assert from 'node:assert/strict';
import { calcBMR, calcTargets, formScore, formLabel, rhrPenalty } from '../src/utils/coachEngine.js';

const base = { sex: 'M', weight: 75, height: 175, age: 25, goal: 'mass', days: 4 };

test('calcBMR homme et femme', () => {
  assert.equal(calcBMR(base), 1724);
  assert.equal(calcBMR({ ...base, sex: 'F' }), 1558);
});

test('calcTargets prise de masse', () => {
  assert.deepEqual(calcTargets(base), { tdee: 2586, kcal: 2836, p: 150, c: 406, f: 68 });
});

test('formScore bornes et valeur par défaut', () => {
  assert.equal(formScore({}), 60);
  assert.equal(formScore({ sleep: 5, soreness: 1, stress: 1 }), 100);
  assert.equal(formScore({ sleep: 1, soreness: 5, stress: 5 }), 20);
});

test('rhrPenalty ne dépasse jamais 10 et reste nulle sans données', () => {
  assert.equal(rhrPenalty(68, 58), 10);
  assert.equal(rhrPenalty(62, 58), 4);
  assert.equal(rhrPenalty(60, 58), 0);
  assert.equal(rhrPenalty(null, 58), 0);
});

test('formLabel', () => {
  assert.equal(formLabel(75), 'Prêt pour une séance intense');
  assert.equal(formLabel(50), 'Séance normale');
  assert.equal(formLabel(49), 'Séance légère ou repos conseillé');
});
