// File: src/checks/bios.js
// What it is for: BIOS version and date, and whether Windows reports a BIOS password. The buyer confirms in the locks step.
// Uses: the "system" collector (scripts/ps/system.ps1 reads Win32_BIOS and Win32_ComputerSystem).
// Used by: src/checks/index.js.

const PASSWORD_ON = 1; // Windows reports 0 off, 1 on, 2 not supported, 3 unknown

export default { // the check
  id: 'bios', // unique name
  title: 'BIOS', // shown to the buyer
  part: 'locks', // a lock check: no points, but it can mean Walk away
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('system'), // the same readings as the laptop details (collected once)
  evaluate(raw) { // turn the readings into a result
    const details = { version: raw.biosVersion, date: raw.biosDate, adminPassword: raw.biosAdminPassword, powerOnPassword: raw.biosPowerOnPassword }; // technical numbers
    const locked = raw.biosAdminPassword === PASSWORD_ON || raw.biosPowerOnPassword === PASSWORD_ON; // Windows says a BIOS password is set
    if (locked) return { status: 'fail', summary: 'Windows reports a BIOS password.', details, flags: ['biosPassword'], fix: 'The seller removes it, or uses the maker’s official unlock with the bill.' }; // a lock the buyer can't remove
    return { status: 'pass', summary: `BIOS ${raw.biosVersion} from ${raw.biosDate}. No BIOS password reported.`, details }; // fine, confirmed later by the buyer
  }, // end of evaluate
}; // end of the check
