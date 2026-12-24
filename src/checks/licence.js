// File: src/checks/licence.js
// What it is for: Windows is activated and genuine, and whether a licence is built into the BIOS (yes or no only, never the key).
// Uses: the "software" collector (scripts/ps/software.ps1 asks the Windows licensing service).
// Used by: src/checks/index.js.

export default { // the check
  id: 'licence', // unique name
  title: 'Windows licence', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('software'), // ask for the software readings
  evaluate({ licence }) { // turn the readings into a result
    const details = { activated: licence.status === 1, channel: licence.channel, licenceInBios: licence.biosKey ? 'yes' : 'no' }; // technical numbers (never the key itself)
    const bios = licence.biosKey ? ' A licence is built into the BIOS, so a clean reinstall activates by itself.' : ''; // good news for the buyer
    if (licence.status !== 1) return { status: 'warn', summary: `Windows is not activated.${bios}`, details, fix: licence.biosKey ? 'Reinstall Windows; it will activate from the BIOS licence.' : 'Budget for a Windows licence.' }; // not activated
    if (/KMS/i.test(licence.channel || '')) return { status: 'warn', summary: `Windows is activated through a company key server.${bios}`, details, flags: ['kmsActivation'], fix: 'Reinstall Windows with a proper licence.' }; // often an unofficial activation
    return { status: 'pass', summary: `Windows is activated.${bios}`, details }; // fine
  }, // end of evaluate
}; // end of the check
