// File: tests/score.test.js
// What it is for: proves the score and verdict rules work as the plan says.
// Uses: src/logic/score.js. Run with: npm test

import { describe, it, expect } from 'vitest'; // the test tools
import { scoreParts, totalScore, verdict } from '../src/logic/score.js'; // the code under test

describe('score', () => { // tests for the score out of 100
  it('gives 100 when everything passes', () => { // the best case
    const results = ['battery', 'disk', 'screen', 'system'].map((part) => ({ part, status: 'pass' })); // one passing check per part
    expect(totalScore(scoreParts(results))).toBe(100); // all four parts full
  }); // end of test
  it('leaves skipped tests out instead of counting them as failures', () => { // the plan's "Not checked" rule
    const results = [{ part: 'battery', status: 'pass' }, { part: 'screen', status: 'skipped' }]; // only the battery was checked
    const parts = scoreParts(results); // work out the parts
    expect(parts.screen.checked).toBe(false); // the screen part is marked not checked
    expect(totalScore(parts)).toBe(100); // the score only counts what was checked
  }); // end of test
  it('uses weights and exact scores', () => { // battery wear weighs 2, charger weighs 1
    const results = [{ part: 'battery', status: 'warn', score: 0.7, weight: 2 }, { part: 'battery', status: 'fail' }]; // (0.7*2 + 0) / 3
    expect(scoreParts(results).battery.points).toBe(12); // 25 * 1.4 / 3 = 11.7, rounded to 12
  }); // end of test
}); // end of score tests

describe('verdict', () => { // tests for the verdict
  it('follows the score bands', () => { // 80+, 50 to 79, below 50
    expect(verdict(80, []).key).toBe('good'); // 80 is a Good buy
    expect(verdict(79, []).key).toBe('fixes'); // 79 is Buy after fixes
    expect(verdict(49, []).key).toBe('thinkTwice'); // 49 is Think twice
  }); // end of test
  it('says Walk away for a lock whatever the score', () => { // locks beat a high score
    expect(verdict(95, ['biosPassword']).key).toBe('walkAway'); // BIOS lock
  }); // end of test
  it('does not walk away for a worn part', () => { // bad parts lower the price, not the deal
    expect(verdict(95, ['noBill']).key).toBe('good'); // a warning flag is not a walk-away flag
  }); // end of test
}); // end of verdict tests
