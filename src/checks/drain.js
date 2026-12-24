// File: src/checks/drain.js
// What it is for: the 10-minute battery drain test: how fast the charge drops while the laptop runs on battery.
// Uses: the screen src/guided/DrainTest.jsx, which reads the "drainStart" and "drainEnd" collectors.
// Used by: src/checks/index.js.

export default { // the check
  id: 'drain', // unique name
  title: 'Battery drain test', // shown to the buyer
  part: 'battery', // counts in the battery part
  kind: 'guided', // the buyer unplugs and starts it
  component: 'DrainTest', // the screen in src/guided/ (it only starts the test)
  async finish(api, started) { // runs after the last guided test, so the buyer does other tests while the battery drains
    if (!started?.started) return started; // the buyer skipped the start
    return api.collect('drainEnd', { fresh: true }); // read the charge again: { startPct, endPct, minutes, onAC }
  }, // end of finish
  evaluate(a) { // turn the test into a result
    if (a.onAC || a.minutes < 3) return { status: 'skipped', summary: 'Not checked: the laptop was on the charger, or the test ran under 3 minutes.' }; // not a fair test
    const dropPerHour = ((a.startPct - a.endPct) / a.minutes) * 60; // % of charge used per hour
    const hours = dropPerHour > 0 ? 100 / dropPerHour : null; // a full charge would last this many hours at this rate
    const details = { startPct: a.startPct, endPct: a.endPct, minutes: Math.round(a.minutes), dropPerHourPct: Math.round(dropPerHour) }; // technical numbers
    const line = (hours ? `A full charge would last about ${hours.toFixed(1)} hours during testing` : 'The charge did not drop during the test') + ` (measured over ${Math.round(a.minutes)} minutes).`; // the plain line
    if (hours !== null && hours < 1.5) return { status: 'fail', summary: line, details, repairs: ['battery'], fix: 'The battery drains too fast. Replace it.' }; // under 1.5 hours under test load
    if (hours !== null && hours < 3) return { status: 'warn', summary: line, details, fix: 'Battery life is short. Expect to stay near a charger.' }; // short
    return { status: 'pass', summary: line, details }; // fine
  }, // end of evaluate
}; // end of the check
