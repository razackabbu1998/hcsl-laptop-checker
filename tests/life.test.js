// File: tests/life.test.js
// What it is for: proves the battery and disk life estimates match the plan.
// Uses: src/logic/life.js. Run with: npm test

import { describe, it, expect } from 'vitest'; // the test tools
import { batteryLife, ssdLife, hddLife } from '../src/logic/life.js'; // the code under test

describe('life left', () => { // remaining life estimates
  it('matches the plan battery example', () => { // 78% left after 36 months is about 30 months to 60%
    const life = batteryLife(78, 36); // run it
    expect(life.low).toBe(22); // 29.5 x 0.75
    expect(life.high).toBe(37); // 29.5 x 1.25
  }); // end of test
  it('says replace now at 60% or less', () => { // already worn out
    expect(batteryLife(55, 24).text).toBe('Needs replacing now'); // under 60%
  }); // end of test
  it('estimates SSD wear', () => { // 20% used in 24 months: 80% left at 0.83% a month is 96 months
    expect(ssdLife(20, 24).text).toBe('More than 5 years'); // capped at 5 years
  }); // end of test
  it('cuts hard disk life for bad sectors', () => { // pending sectors mean failing now
    expect(hddLife(10000, 24, 0, 3).high).toBe(6); // under 6 months
  }); // end of test
}); // end of life tests
