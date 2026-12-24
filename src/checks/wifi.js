// File: src/checks/wifi.js
// What it is for: the Wi-Fi adapter is present, sees nearby networks, and how strong the signal is.
// Uses: the "network" collector (scripts/ps/network.ps1 runs netsh wlan).
// Used by: src/checks/index.js.

export default { // the check
  id: 'wifi', // unique name
  title: 'Wi-Fi', // shown to the buyer
  part: 'system', // counts in processor, memory and the rest
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('network'), // ask for the network readings
  evaluate({ wifi }) { // turn the readings into a result
    const details = { adapter: wifi.name, state: wifi.state, signalPct: wifi.signal, networksSeen: wifi.networks, bestSignalPct: wifi.bestSignal }; // technical numbers
    if (!wifi.adapter) return { status: 'fail', summary: 'No Wi-Fi adapter was found.', details, repairs: ['wifi'], fix: 'Check the Wi-Fi switch or key first. If it is still missing, replace the Wi-Fi card.' }; // missing adapter
    if (wifi.networks === null) return { status: 'pass', summary: 'Wi-Fi adapter found. Windows did not allow a network scan (location is off), so nearby networks were not counted.', details }; // Windows 11 blocks scans without location permission
    if (wifi.networks === 0) return { status: 'warn', summary: 'Wi-Fi adapter found, but it sees no networks.', details, fix: 'Try again near a router or a phone hotspot.' }; // can't see anything
    return { status: 'pass', summary: `Wi-Fi works and sees ${wifi.networks} network${wifi.networks === 1 ? '' : 's'}, best signal ${wifi.bestSignal}%.`, details }; // fine
  }, // end of evaluate
}; // end of the check
