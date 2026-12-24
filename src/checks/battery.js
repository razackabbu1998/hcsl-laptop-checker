// File: src/checks/battery.js
// What it is for: battery wear (original vs current capacity) and charge cycles, from the Windows battery report.
// Uses: the "battery" collector (scripts/ps/battery.ps1 runs powercfg /batteryreport).
// Used by: src/checks/index.js; src/logic/report.js reads info.healthPct for the life estimate.

import { pct } from '../lib/format.js'; // shows 78.4 as 78%

export default { // the check
  id: 'battery', // unique name
  title: 'Battery wear', // shown to the buyer
  part: 'battery', // counts in the battery part
  kind: 'auto', // runs by itself
  weight: 2, // the most important battery test, so it counts twice as much as the drain and charger tests
  collect: (api) => api.collect('battery'), // ask for the battery readings
  evaluate(raw) { // turn the readings into a result
    if (!raw.present || !raw.designMwh) return { status: 'fail', score: 0, summary: 'No battery was found, or Windows cannot read it.', repairs: ['battery'], fix: 'Replace the battery.' }; // no battery at all
    const healthPct = Math.min(100, (raw.fullMwh / raw.designMwh) * 100); // how much of the original capacity is left
    const details = { originalMwh: raw.designMwh, currentMwh: raw.fullMwh, cycles: raw.cycles, chemistry: raw.chemistry }; // numbers for the technical section
    const line = `${pct(healthPct)} of its original capacity left${raw.cycles ? `, ${raw.cycles} charge cycles` : ''}.`; // the plain line on the report
    const info = { healthPct }; // the life estimate needs this
    const flags = healthPct < 40 ? ['swellingRisk'] : []; // a very worn battery may swell, so raise the safety warning
    if (healthPct >= 80) return { status: 'pass', score: 1, summary: line, info, details }; // 80% or more is good
    if (healthPct >= 60) return { status: 'warn', score: 0.6, summary: line, info, details, fix: 'The battery will last less on a charge. It can be replaced later.' }; // 60 to 79% is worn
    return { status: 'fail', score: 0.2, summary: line, info, details, flags, repairs: ['battery'], fix: 'Replace the battery. Its cost comes off the price.' }; // below 60% needs a new battery
  }, // end of evaluate
}; // end of the check
