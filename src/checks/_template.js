// File: src/checks/_template.js
// What it is for: a copy-me starting point for a new check. It is not loaded by the app.
// Every check has the same shape, so the scan screen, the guided screen and the report can treat them all alike.
// Uses: whatever collector it asks for (electron/collectors.cjs) or a guided screen (src/guided/).
// Used by: src/checks/index.js, once you add your new check to the list there.

export default { // the check itself
  id: 'example', // a short unique name, also used in the report
  title: 'Example part', // the name the buyer sees
  part: 'system', // which score part it counts in: battery, disk, screen, system, locks (no points) or null (info only)
  kind: 'auto', // auto runs by itself, guided shows a screen, optional is the heat stress test
  weight: 1, // how much it counts inside its part (most checks are 1)
  async collect(api) { // auto checks only: get the raw readings from the laptop
    return api.collect('system'); // ask electron/collectors.cjs for a collector by name
  }, // end of collect
  // component: 'ExampleTest', // guided checks only: the screen in src/guided/ that asks the buyer
  evaluate(raw) { // turn the raw readings (or the buyer's answers) into a result
    return { // the result every check returns
      status: 'pass', // pass, warn, fail, skipped, error or info
      summary: 'One plain line on what was found.', // shown on the report
      fix: 'How to fix it, if it can be fixed.', // optional
      repairs: [], // optional: part names from data/prices.json that need replacing (they come off the price)
      flags: [], // optional: red flags from src/logic/flags.js
      info: {}, // optional: numbers the report needs later, like battery health
      details: {}, // optional: raw numbers for the technical section of the report
    }; // end of the result
  }, // end of evaluate
}; // end of the check
