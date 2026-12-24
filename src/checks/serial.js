// File: src/checks/serial.js
// What it is for: the serial number in the BIOS matches the sticker under the laptop.
// Uses: the screen src/guided/SerialCheck.jsx (the buyer types the sticker number); the BIOS serial comes from the system check.
// Used by: src/checks/index.js.

const clean = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); // ignore spaces, dashes and case

export default { // the check
  id: 'serial', // unique name
  title: 'Serial number', // shown to the buyer
  part: 'locks', // a lock check: a mismatch means Walk away
  kind: 'guided', // the buyer reads the sticker
  component: 'SerialCheck', // the screen in src/guided/
  evaluate({ bios, sticker }) { // turn the test into a result
    const details = { bios, sticker }; // both numbers for the technical section
    if (!clean(bios) || /^(0|DEFAULTSTRING|TOBEFILLEDBYOEM|SYSTEMSERIALNUMBER)$/.test(clean(bios))) return { status: 'warn', summary: 'The BIOS has no real serial number. That happens after some motherboard repairs.', details, fix: 'Ask the seller whether the motherboard was replaced, and ask for the bill.' }; // blank serial
    if (clean(bios) !== clean(sticker)) return { status: 'fail', summary: 'The serial number in the BIOS does not match the sticker.', details, flags: ['serialMismatch'], fix: 'Parts may be swapped or the laptop stolen. Ask for the original invoice.' }; // mismatch
    return { status: 'pass', summary: 'The BIOS serial number matches the sticker.', details }; // fine
  }, // end of evaluate
}; // end of the check
