// File: tests/report.test.js
// What it is for: runs the whole report on a made-up laptop and checks the verdict, warnings and price come out right.
// Uses: src/logic/report.js and data/prices.json. Run with: npm test

import { describe, it, expect } from 'vitest'; // the test tools
import { buildReport } from '../src/logic/report.js'; // the code under test
import prices from '../data/prices.json'; // the real price file

const TODAY = Date.parse('2026-12-24'); // a fixed day, so the test gives the same answer every time

const base = [ // a 3.5-year-old laptop with a worn battery
  { id: 'system', part: null, status: 'info', info: { cpuName: 'Intel Core i5-1135G7', cores: 4, ghz: 2.4, biosDate: '2023-01-01' } }, // details
  { id: 'battery', part: 'battery', status: 'fail', score: 0.2, weight: 2, repairs: ['battery'], info: { healthPct: 55 } }, // worn battery
  { id: 'disk', part: 'disk', status: 'pass', info: { type: 'ssd', percentUsed: 10, powerOnHours: 3000 } }, // healthy SSD
  { id: 'screen', part: 'screen', status: 'pass' }, // fine screen
  { id: 'memory', part: 'system', status: 'pass' }, // fine memory
  { id: 'body', part: 'system', status: 'pass', info: { look: 'fair' } }, // fair look
  { id: 'priceDetails', part: null, status: 'info', info: { purchasePrice: 60000, purchaseDate: '2023-06-24', hasBill: true, askingPrice: 20000 } }, // the buyer's facts
]; // end of the sample results

describe('report', () => { // the whole report
  it('scores, prices and estimates life', () => { // the normal case
    const r = buildReport(base, prices, TODAY); // build it
    expect(r.score).toBe(80); // battery 5 of 25, disk 25, screen 25, system 25
    expect(r.verdict.key).toBe('good'); // 80 is still a Good buy: a worn battery lowers the price, not the deal
    expect(r.price.share).toBe(35); // 3.5 years, Fair look, i5-1135G7 is mid-range (score 10,200 is above the 10,000 low line)
    expect(r.price.askingAfterRepairs).toEqual({ low: 17000, high: 17500 }); // asking ₹20,000 minus the battery
    expect(r.life.battery.text).toBe('Needs replacing now'); // 55% health
  }); // end of test
  it('walks away from a locked laptop and tells the buyer to ask for the invoice', () => { // a company lock
    const r = buildReport([...base, { id: 'companyLock', part: 'locks', status: 'fail', flags: ['companyLock'] }], prices, TODAY); // add the lock
    expect(r.verdict.key).toBe('walkAway'); // whatever the score
    expect(r.invoiceAdvice).toBe(true); // ask for the original invoice
  }); // end of test
  it('asks for missing price facts', () => { // no purchase price
    const r = buildReport(base.filter((x) => x.id !== 'priceDetails'), prices, TODAY); // drop the buyer's facts
    expect(r.price).toBe(null); // no price
    expect(r.priceMissing).toMatch(/price/); // and a reason
  }); // end of test
}); // end of report tests
