import test from 'node:test';
import assert from 'node:assert/strict';
import { csvCell, toCsv } from '../src/utils/csvCore.js';

test('csvCell : décimales, guillemets, formules, vide', () => {
  assert.equal(csvCell(1.5), '1,5');
  assert.equal(csvCell('x;y'), '"x;y"');
  assert.equal(csvCell('il dit "oui"'), '"il dit ""oui"""');
  assert.equal(csvCell('=1+1'), "'=1+1");
  assert.equal(csvCell(null), '');
});

test('toCsv', () => {
  assert.equal(toCsv(['a', 'b'], [[1.5, 'x;y']]), 'a;b\r\n1,5;"x;y"');
});
