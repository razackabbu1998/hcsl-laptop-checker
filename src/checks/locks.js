// File: src/checks/locks.js
// What it is for: the buyer confirms what Windows can't see: a BIOS password prompt, anti-theft shown in the BIOS,
//   the BitLocker recovery key, and Find My Device.
// Uses: the screen src/guided/LocksCheck.jsx.
// Used by: src/checks/index.js.

export default { // the check
  id: 'locks', // unique name
  title: 'Locks the buyer confirms', // shown to the buyer
  part: 'locks', // a lock check
  kind: 'guided', // the buyer answers questions
  component: 'LocksCheck', // the screen in src/guided/
  evaluate(a) { // turn the answers into a result
    const flags = []; // red flags raised by the answers
    const found = []; // problems in plain words
    if (a.biosPrompt === 'yes') { flags.push('biosPassword'); found.push('the BIOS asks for a password'); } // a BIOS lock
    if (a.biosTracking === 'yes') { flags.push('antiTheft'); found.push('the BIOS shows anti-theft tracking switched on'); } // Computrace on in the BIOS
    if (a.findMyDevice === 'on') { flags.push('findMyDevice'); found.push('Find My Device is on'); } // seller can lock it
    if (a.bitlockerKey === 'no') { flags.push('bitlockerNoKey'); found.push('BitLocker is on and the seller has no recovery key'); } // risk of losing the disk
    const unknown = [a.biosPrompt, a.biosTracking, a.findMyDevice].filter((x) => x === 'unknown').length; // questions the buyer couldn't answer
    if (found.length) return { status: 'fail', summary: `The buyer found that ${found.join(', ')}.`, flags, details: a }; // problems found
    if (unknown === 3) return { status: 'skipped', summary: 'Not checked: the buyer did not look in the BIOS or Settings.', details: a }; // nothing confirmed
    return { status: 'pass', summary: 'No BIOS password, tracking or Find My Device lock found.', details: a }; // fine
  }, // end of evaluate
}; // end of the check
