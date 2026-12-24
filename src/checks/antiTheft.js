// File: src/checks/antiTheft.js
// What it is for: anti-theft tracking (Absolute / Computrace) and Intel remote management (AMT).
// Uses: the "locks" collector (scripts/ps/locks.ps1 looks for their Windows services).
// Used by: src/checks/index.js.

export default { // the check
  id: 'antiTheft', // unique name
  title: 'Anti-theft tracking', // shown to the buyer
  part: 'locks', // a lock check
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('locks'), // the same readings as the company lock (collected once)
  evaluate({ antiTheft, amt }) { // turn the readings into a result
    const details = { computraceService: antiTheft.rpcnet || antiTheft.rpcnetp || 'not found', intelAmt: amt ? 'present' : 'not found' }; // technical numbers
    const tracking = antiTheft.rpcnet === 'Running' || antiTheft.rpcnetp === 'Running'; // the Computrace agent is running
    if (tracking) return { status: 'fail', summary: 'Anti-theft tracking (Computrace) is running.', details, flags: ['antiTheft'], fix: 'Only the owner can switch it off with Absolute. Ask for the invoice.' }; // tracked
    if (amt) return { status: 'warn', summary: 'No tracking found. Intel remote management software is present.', details, flags: ['amtPresent'] }; // just a hint
    return { status: 'pass', summary: 'No anti-theft tracking found in Windows. Check the BIOS screen in the locks step.', details }; // fine
  }, // end of evaluate
}; // end of the check
