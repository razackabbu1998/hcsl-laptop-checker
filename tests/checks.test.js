// File: tests/checks.test.js
// What it is for: checks every check has the same shape, and tests a few rules with sample readings.
// Uses: src/checks/index.js and some single checks. Run with: npm test

import { describe, it, expect } from 'vitest'; // the test tools
import { CHECKS, guidedChecks } from '../src/checks/index.js'; // every check, and the guided ones
import { SCREENS } from '../src/guided/index.js'; // the guided test screens
import battery from '../src/checks/battery.js'; // battery rules
import disk from '../src/checks/disk.js'; // disk rules
import body from '../src/checks/body.js'; // body and look rules
import serial from '../src/checks/serial.js'; // serial rules
import { cpuLikelyWin11 } from '../src/checks/windows.js'; // Windows 11 guess
import { PARTS } from '../src/logic/score.js'; // the scored parts

describe('every check', () => { // the shared shape
  it('has the same shape', () => { // id, title, part, kind and evaluate
    const ids = new Set(); // to catch duplicate ids
    for (const c of CHECKS) { // go through all checks
      expect(typeof c.id).toBe('string'); // has an id
      expect(ids.has(c.id)).toBe(false); // the id is unique
      ids.add(c.id); // remember it
      expect(c.part === null || c.part === 'locks' || c.part in PARTS).toBe(true); // a known part
      expect(typeof c.evaluate).toBe('function'); // can judge readings
      if (c.kind === 'auto' || c.kind === 'optional') expect(typeof c.collect).toBe('function'); // auto checks collect
      if (c.kind === 'guided') expect(typeof c.component).toBe('string'); // guided checks name their screen
    } // end of loop
  }); // end of test
}); // end of shape tests

describe('sample readings', () => { // a few real-looking cases
  it('judges battery wear', () => { // 78% health is worn, 50% fails
    expect(battery.evaluate({ present: true, designMwh: 50000, fullMwh: 39000 }).status).toBe('warn'); // 78%
    const bad = battery.evaluate({ present: true, designMwh: 50000, fullMwh: 15000 }); // 30%
    expect(bad.repairs).toContain('battery'); // battery comes off the price
    expect(bad.flags).toContain('swellingRisk'); // and the safety warning shows
  }); // end of test
  it('fails a disk with pending sectors', () => { // a SATA disk about to fail
    const smart = { smart_status: { passed: true }, rotation_rate: 5400, ata_smart_attributes: { table: [{ id: 197, raw: { value: 8 } }] } }; // 8 pending sectors
    expect(disk.evaluate({ smart }).status).toBe('fail'); // failing
  }); // end of test
  it('grades the outer look and spots a swollen battery', () => { // body ticks
    expect(body.evaluate({ issues: [] }).info.look).toBe('good'); // nothing ticked
    expect(body.evaluate({ issues: ['scratches', 'dents', 'hinge'] }).info.look).toBe('poor'); // three look problems
    expect(body.evaluate({ issues: ['bulge'] }).flags).toContain('swollenBattery'); // safety warning
  }); // end of test
  it('matches serial numbers loosely', () => { // spaces and case don't matter
    expect(serial.evaluate({ bios: 'PF2AB-123', sticker: 'pf2ab 123' }).status).toBe('pass'); // same number
    expect(serial.evaluate({ bios: 'PF2AB123', sticker: 'XX999' }).flags).toContain('serialMismatch'); // different number
  }); // end of test
  it('guesses Windows 11 support', () => { // Intel and AMD names
    expect(cpuLikelyWin11('Intel(R) Core(TM) i5-1135G7')).toBe(true); // 11th gen
    expect(cpuLikelyWin11('Intel(R) Core(TM) i5-7200U')).toBe(false); // 7th gen
    expect(cpuLikelyWin11('AMD Ryzen 5 2500U')).toBe(false); // Ryzen 2000
    expect(cpuLikelyWin11('AMD Ryzen 7 5800H')).toBe(true); // Ryzen 5000
  }); // end of test
}); // end of sample tests

describe('guided screens', () => { // every guided check needs its screen
  it('has a screen for every guided check', () => { // a missing screen would crash the guided step
    for (const c of guidedChecks) expect(SCREENS[c.component], c.id).toBeTypeOf('function'); // each one exists
  }); // end of the test
}); // end of the group
