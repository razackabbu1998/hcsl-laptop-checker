// File: src/checks/stress.js
// What it is for: the optional 10-minute heat stress test, run after the main check to find heat problems a short test misses.
// Uses: the "stress10" collector (electron/stress.cjs), heatResult() from src/checks/heat.js and slowdown() from src/checks/cpu.js.
// Used by: src/checks/index.js and src/screens/StressTest.jsx.

import { heatResult } from './heat.js'; // the temperature rules
import { slowdown } from './cpu.js'; // the slowdown measure

export default { // the check
  id: 'stress', // unique name
  title: '10-minute heat stress test', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'optional', // only runs if the buyer chooses it
  collect: (api) => api.collect('stress10'), // run the 10-minute load
  evaluate(load) { // turn the readings into a result
    if (load.crashed) return { status: 'fail', summary: 'The laptop crashed during the 10-minute stress test.', fix: 'Crashes under long load point to overheating or a hardware fault.' }; // a crash is serious
    const heat = heatResult(load, '10 minutes at full load'); // judge the temperatures
    const drop = slowdown(load); // % slowdown from start to end
    if (drop >= 30 && heat.status !== 'fail') { // it slows down as it heats up
      const start = heat.status === 'skipped' ? 'Temperature sensors could not be read, but' : `${heat.summary} Also,`; // the first half of the line depends on whether we have temperatures
      return { ...heat, status: 'warn', summary: `${start} it slowed down by ${drop}% as it heated up.`, repairs: ['cooling'], fix: 'Clean the fan and replace the thermal paste.' }; // a warning with the cooling repair
    } // end of the slowdown rule
    return heat; // otherwise the temperature result
  }, // end of evaluate
}; // end of the check
