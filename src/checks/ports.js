// File: src/checks/ports.js
// What it is for: each USB-A, USB-C, HDMI, headphone, SD card and LAN port, plus optional Bluetooth phone pairing.
// Uses: the screen src/guided/PortsTest.jsx, which compares the "devices" collector before and after each plug-in.
// Used by: src/checks/index.js.

export default { // the check
  id: 'ports', // unique name
  title: 'Ports', // shown to the buyer
  part: 'screen', // counts in screen, keyboard and ports
  kind: 'guided', // the buyer plugs things in
  component: 'PortsTest', // the screen in src/guided/
  evaluate({ ports = [], bluetoothPair }) { // turn the test into a result
    const tested = ports.filter((p) => p.result === 'works' || p.result === 'failed'); // ports that were really tried
    const failed = tested.filter((p) => p.result === 'failed').map((p) => p.name); // ports that didn't work
    const pair = bluetoothPair === 'no' ? ' Bluetooth could not pair with a phone.' : ''; // pairing problem
    const details = { ports: ports.map((p) => `${p.name}: ${p.result}`), bluetoothPair: bluetoothPair || 'skipped' }; // technical list
    if (!tested.length) return { status: 'skipped', summary: 'Not checked: no ports were tested.', details }; // nothing tried
    if (failed.length) return { status: 'fail', summary: `Not working: ${failed.join(', ')}.${pair}`, details, repairs: ['port'], fix: 'A loose or broken port can usually be replaced by a repair shop.' }; // broken ports
    if (pair) return { status: 'warn', summary: `${tested.length} ports work.${pair}`, details }; // ports fine, pairing not
    return { status: 'pass', summary: `All ${tested.length} tested ports work.`, details }; // fine
  }, // end of evaluate
}; // end of the check
