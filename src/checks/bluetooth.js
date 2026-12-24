// File: src/checks/bluetooth.js
// What it is for: the Bluetooth adapter is present and working. (Pairing a phone is an optional step in the ports test.)
// Uses: the "network" collector (scripts/ps/network.ps1).
// Used by: src/checks/index.js.

export default { // the check
  id: 'bluetooth', // unique name
  title: 'Bluetooth', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('network'), // the same readings as Wi-Fi (collected once)
  evaluate({ bluetooth }) { // turn the readings into a result
    const details = { adapter: bluetooth.name, service: bluetooth.service }; // technical numbers
    if (!bluetooth.adapter) return { status: 'fail', summary: 'No Bluetooth adapter was found.', details, repairs: ['wifi'], fix: 'Bluetooth is usually on the Wi-Fi card; replacing the card fixes both.' }; // missing
    if (!bluetooth.ok) return { status: 'warn', summary: 'Bluetooth adapter found but reports a problem.', details, fix: 'Reinstall the Bluetooth driver from the maker.' }; // present but not working
    return { status: 'pass', summary: 'Bluetooth adapter found and working.', details }; // fine
  }, // end of evaluate
}; // end of the check
