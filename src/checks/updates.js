// File: src/checks/updates.js
// What it is for: pending Windows updates and free disk space.
// Uses: the "software" collector (updates) and the "disk" collector (free space).
// Used by: src/checks/index.js.

import { gb } from '../lib/format.js'; // shows sizes in GB

export default { // the check
  id: 'updates', // unique name
  title: 'Updates and space', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  async collect(api) { // needs two collectors
    const software = await api.collect('software'); // pending updates
    const disk = await api.collect('disk'); // free space (collected once with the disk check)
    return { updates: software.updates, freeBytes: disk.freeBytes, totalBytes: disk.totalBytes }; // both together
  }, // end of collect
  evaluate({ updates, freeBytes, totalBytes }) { // turn the readings into a result
    const freePct = totalBytes ? (freeBytes / totalBytes) * 100 : null; // free space as a %
    const space = freeBytes ? `${gb(freeBytes)} free of ${gb(totalBytes)}` : 'free space unknown'; // the plain words
    const pending = updates.pending === null ? 'updates could not be checked' : `${updates.pending} update${updates.pending === 1 ? '' : 's'} waiting`; // the plain words
    const details = { freeSpace: space, pendingUpdates: updates.pending, restartNeeded: updates.rebootRequired }; // technical numbers
    const line = `${space}, ${pending}${updates.rebootRequired ? ', restart needed' : ''}.`; // the plain line
    if (freePct !== null && freePct < 10) return { status: 'warn', summary: line, details, fix: 'Free up space before updating Windows.' }; // very little space
    if (updates.pending > 0) return { status: 'warn', summary: line, details, fix: 'Install the waiting updates after you buy.' }; // updates waiting
    return { status: 'pass', summary: line, details }; // fine
  }, // end of evaluate
}; // end of the check
