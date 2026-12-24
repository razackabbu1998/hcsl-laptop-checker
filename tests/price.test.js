// File: tests/price.test.js
// What it is for: proves the fair-price formula and the performance tiers match the plan.
// Uses: src/logic/price.js, src/logic/performance.js. Run with: npm test

import { describe, it, expect } from 'vitest'; // the test tools
import { ageShare, fairPrice, warrantyBoost } from '../src/logic/price.js'; // the price code under test
import { findScore, performanceTier } from '../src/logic/performance.js'; // the tier code under test

const parts = { battery: { name: 'Laptop battery', min: 2500, max: 3000 } }; // a tiny price file for the tests

describe('age share', () => { // the plan's age table
  it('matches the table', () => { // every row of the table
    expect(ageShare({ ageYears: 0.5 })).toBe(80); // under 1 year
    expect(ageShare({ ageYears: 1.5 })).toBe(70); // 1 to 2 years
    expect(ageShare({ ageYears: 1.5, badlyWorn: true })).toBe(60); // 1 to 2 years, badly worn
    expect(ageShare({ ageYears: 2.5, look: 'good' })).toBe(70); // 2 to 3 years, Good look
    expect(ageShare({ ageYears: 2.5, look: 'poor' })).toBe(50); // 2 to 3 years, Poor look
    expect(ageShare({ ageYears: 3.5, look: 'good' })).toBe(45); // over 3 years, Good look
    expect(ageShare({ ageYears: 5.2, look: 'good' })).toBe(35); // two extra years: 45 - 10
    expect(ageShare({ ageYears: 9, look: 'poor' })).toBe(15); // never below 15%
  }); // end of test
  it('applies the performance level', () => { // top, low and out of date
    expect(ageShare({ ageYears: 5, look: 'good', tier: 'top' })).toBe(70); // top tier keeps the 2 to 3 year range at 5 years
    expect(ageShare({ ageYears: 3.5, look: 'good', tier: 'low' })).toBe(35); // low-end is 10% lower
    expect(ageShare({ ageYears: 1, tier: 'outdated' })).toBe(15); // out of date takes the lowest price
  }); // end of test
}); // end of age share tests

describe('fair price', () => { // the whole formula
  it('matches the plan example for the asking price', () => { // seller asks ₹20,000, battery worn out
    const p = fairPrice({ purchasePrice: 50000, ageYears: 3.5, look: 'fair', repairs: ['battery'], parts, warranty: {}, askingPrice: 20000 }); // run it
    expect(p.askingAfterRepairs).toEqual({ low: 17000, high: 17500 }); // ₹17,000 to ₹17,500, as in the plan
  }); // end of test
  it('works out the fair range', () => { // 50,000 at 35% is 17,500; minus 2,750 repairs is 14,750; 5% either side
    const p = fairPrice({ purchasePrice: 50000, ageYears: 3.5, look: 'fair', repairs: ['battery'], parts, warranty: {} }); // run it
    expect(p.low).toBe(14000); // 14,750 x 0.95 = 14,012, rounded to 14,000
    expect(p.high).toBe(15500); // 14,750 x 1.05 = 15,487, rounded to 15,500
  }); // end of test
  it('gives the warranty boost', () => { // 10 to 20% or 5 to 10%
    expect(warrantyBoost({ active: true, coversFaults: true, hasFaults: true })).toEqual({ min: 10, max: 20 }); // covers what's wrong
    expect(warrantyBoost({ active: true, coversFaults: false, hasFaults: true })).toEqual({ min: 5, max: 10 }); // covers nothing that's wrong
    expect(warrantyBoost({ active: false })).toEqual({ min: 0, max: 0 }); // no warranty
  }); // end of test
}); // end of fair price tests

describe('performance level', () => { // benchmark matching and tiers
  const bench = { cpu: { top: 25000, low: 10000, list: [{ name: 'i5-1135g7', score: 10200 }, { name: 'i9-12900h', score: 28000 }] }, gpu: { top: 15000, low: 2500, list: [{ name: 'rtx 4070 laptop', score: 21000 }] }, lowEnd: { cores: 4, ghz: 2.0 } }; // a tiny benchmark list
  it('matches the full Windows name', () => { // WMI gives long names
    expect(findScore('11th Gen Intel(R) Core(TM) i5-1135G7 @ 2.40GHz', bench.cpu.list)).toBe(10200); // found inside the long name
  }); // end of test
  it('sorts into tiers', () => { // top, mid, out of date
    expect(performanceTier({ cpuName: 'Intel Core i9-12900H' }, bench).tier).toBe('top'); // fast processor
    expect(performanceTier({ cpuName: 'Unknown chip', cores: 2, ghz: 1.6 }, bench).tier).toBe('outdated'); // unknown and weaker than low-end
    expect(performanceTier({ cpuName: 'Unknown chip', cores: 8, ghz: 3.0 }, bench).tier).toBe('mid'); // unknown but not weak
    expect(performanceTier({ cpuName: 'i5-1135G7', gpuNames: ['NVIDIA GeForce RTX 4070 Laptop GPU'] }, bench).tier).toBe('top'); // a strong graphics chip lifts the tier
  }); // end of test
}); // end of performance tests
