// File: src/checks/bitlocker.js
// What it is for: whether BitLocker disk lock is on. The locks step asks whether the seller has the recovery key.
// Uses: the "locks" collector (scripts/ps/locks.ps1 reads BitLocker status).
// Used by: src/checks/index.js and src/guided/LocksCheck.jsx (it asks about the key only when this is on).

export default { // the check
  id: 'bitlocker', // unique name
  title: 'Disk lock (BitLocker)', // shown to the buyer
  part: 'locks', // a lock check
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('locks'), // the same readings as the company lock (collected once)
  evaluate({ bitlocker }) { // turn the readings into a result
    const details = { protection: bitlocker.on === null ? 'unknown' : bitlocker.on ? 'on' : 'off', encryptedPct: bitlocker.percent }; // technical numbers
    if (bitlocker.on === null) return { status: 'skipped', summary: 'Not checked: BitLocker status could not be read.', details }; // couldn't read it
    if (bitlocker.on) return { status: 'warn', summary: 'BitLocker disk lock is on.', details, info: { on: true }, fix: 'Ask the seller to turn it off, or to give you the recovery key.' }; // on: the locks step asks about the key
    return { status: 'pass', summary: 'BitLocker disk lock is off.', details }; // fine
  }, // end of evaluate
}; // end of the check
