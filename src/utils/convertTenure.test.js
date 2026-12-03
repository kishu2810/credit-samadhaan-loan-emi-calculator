import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { convertTenure } from './convertTenure.js';

describe('convertTenure', () => {
  it('converts years to months exactly', () => {
    assert.equal(convertTenure('5', 'months'), '60');
    assert.equal(convertTenure('30', 'months'), '360');
  });

  it('converts whole years of months back to years', () => {
    assert.equal(convertTenure('60', 'years'), '5');
  });

  it('rounds partial years to the nearest whole year, with a minimum of 1', () => {
    assert.equal(convertTenure('18', 'years'), '2');
    assert.equal(convertTenure('13', 'years'), '1');
    assert.equal(convertTenure('1', 'years'), '1');
  });

  it('leaves values it cannot convert unchanged for validation to report', () => {
    for (const value of ['', 'abc', '2.5', '-5', '0']) {
      assert.equal(convertTenure(value, 'months'), value);
    }
  });
});
