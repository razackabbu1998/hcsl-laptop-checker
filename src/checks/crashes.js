// File: src/checks/crashes.js
// What it is for: blue screens and sudden shutdowns in the last 30 days, and the Windows stability score.
// Uses: the "software" collector (scripts/ps/software.ps1 reads the Windows event logs and Reliability Monitor).
// Used by: src/checks/index.js.

export default { // the check
  id: 'crashes', // unique name
  title: 'Crash history', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('software'), // ask for the software readings
  evaluate({ crashes }) { // turn the readings into a result
    const details = { blueScreens30Days: crashes.bsod, suddenShutdowns30Days: crashes.unexpected, stabilityOutOf10: crashes.stability }; // technical numbers
    const line = `${crashes.bsod} blue screen${crashes.bsod === 1 ? '' : 's'} and ${crashes.unexpected} sudden shutdown${crashes.unexpected === 1 ? '' : 's'} in the last 30 days.`; // the plain line
    if (crashes.bsod >= 3) return { status: 'fail', summary: line, details, fix: 'Frequent blue screens point to a memory, disk or driver fault.' }; // many crashes
    if (crashes.bsod >= 1 || crashes.unexpected >= 3) return { status: 'warn', summary: line, details, fix: 'Ask the seller why. Sudden shutdowns can come from a weak battery or overheating.' }; // some crashes
    return { status: 'pass', summary: line, details }; // fine
  }, // end of evaluate
}; // end of the check
