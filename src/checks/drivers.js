// File: src/checks/drivers.js
// What it is for: devices in Device Manager with errors or missing drivers.
// Uses: the "software" collector (scripts/ps/software.ps1 reads device error codes).
// Used by: src/checks/index.js.

const IGNORED = [22, 45]; // 22 means the device was switched off on purpose, 45 means it is not plugged in now

export default { // the check
  id: 'drivers', // unique name
  title: 'Drivers', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('software'), // ask for the software readings
  evaluate({ drivers }) { // turn the readings into a result
    const problems = drivers.filter((d) => !IGNORED.includes(d.code)); // real problems only
    const details = { devices: problems.map((d) => `${d.name || 'Unknown device'} (code ${d.code})`) }; // technical list
    if (!problems.length) return { status: 'pass', summary: 'Every device has a working driver.', details }; // fine
    return { status: 'warn', summary: `${problems.length} device${problems.length === 1 ? ' has' : 's have'} a driver problem.`, details, fix: "Install the drivers from the maker's support page. An unknown device can hide a broken part." }; // driver issues
  }, // end of evaluate
}; // end of the check
