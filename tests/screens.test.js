// File: tests/screens.test.js
// What it is for: draws the results page on a made-up laptop (without a window) to catch crashes in the report screen.
// Uses: src/screens/Results.jsx, data/prices.json. Run with: npm test

import { describe, it, expect } from 'vitest'; // the test tools
import { createElement } from 'react'; // builds the page without JSX, so this file stays plain JavaScript
import { renderToString } from 'react-dom/server'; // draws React to text, no browser needed
import Results from '../src/screens/Results.jsx'; // the screen under test
import prices from '../data/prices.json'; // the real price file

const results = [ // a small made-up laptop
  { id: 'system', title: 'Laptop details', part: null, status: 'info', summary: 'Dell Inspiron 15, serial ABC123', info: { cpuName: 'Intel Core i5-1135G7', cores: 4, ghz: 2.4, biosDate: '2023-01-01', maker: 'Dell' } }, // details
  { id: 'battery', title: 'Battery', part: 'battery', status: 'fail', score: 0.2, weight: 2, summary: '55% health', repairs: ['battery'], flags: ['swellingRisk'], info: { healthPct: 55 }, details: { healthPct: 55 } }, // worn battery
  { id: 'companyLock', title: 'Company lock', part: 'locks', status: 'pass', summary: 'Not joined to any company or school.' }, // a lock check
  { id: 'priceDetails', title: 'Price', part: null, status: 'info', summary: 'Bought 2023', info: { purchasePrice: 60000, purchaseDate: '2023-06-24', hasBill: true, askingPrice: 20000 } }, // the buyer's facts
]; // end of the sample

describe('results screen', () => { // the report page
  it('shows the verdict, safety box, price tip and lock section', () => { // the main parts
    const html = renderToString(createElement(Results, { results, prices: { data: prices, source: 'built-in', updated: prices.updated }, onRestart: () => {} })); // draw it
    expect(html).toContain('Safety warning'); // red box for the worn battery
    expect(html).toContain('Bargaining tip'); // the plan's tip instead of shop charges
    expect(html).toContain('Locks and ownership'); // lock checks are shown
    expect(html).toContain('Fair price'); // the price box
  }); // end of the test
}); // end of the group
