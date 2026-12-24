// File: src/checks/accounts.js
// What it is for: whether the seller's Microsoft account is still signed in and Find My Device is on.
// Uses: the "locks" collector (scripts/ps/locks.ps1 counts Microsoft accounts; it never reads names).
// Used by: src/checks/index.js.

export default { // the check
  id: 'accounts', // unique name
  title: 'Seller accounts', // shown to the buyer
  part: 'locks', // a lock check
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('locks'), // the same readings as the company lock (collected once)
  evaluate({ msAccounts, findMyDevice }) { // turn the readings into a result
    const details = { microsoftAccounts: msAccounts, findMyDevice: findMyDevice === null ? 'unknown' : findMyDevice ? 'on' : 'off' }; // technical numbers
    if (findMyDevice === 1) return { status: 'fail', summary: 'Find My Device is on.', details, flags: ['findMyDevice'], fix: 'The seller turns it off and removes the laptop from their Microsoft account.' }; // seller can lock it
    if (msAccounts > 0) return { status: 'warn', summary: 'A Microsoft account is still signed in to Windows.', details, fix: 'Ask the seller to sign out and remove the laptop from their Microsoft account, or reset Windows.' }; // seller account left
    return { status: 'pass', summary: 'No Microsoft account signed in and Find My Device is off.', details }; // fine
  }, // end of evaluate
}; // end of the check
