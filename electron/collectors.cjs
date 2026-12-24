// File: electron/collectors.cjs
// What it is for: the list of collectors. Each collector reads one group of facts from the laptop and returns plain JSON.
//   The checks in src/checks/ ask for collectors by name; they never talk to Windows directly.
// Uses: electron/runner.cjs (PowerShell and smartctl), electron/stress.cjs (load test), electron/memtest.cjs (memory test).
// Used by: electron/main.cjs (the "collect" message from the screens).

const { ps, tool, TOOLS_DIR } = require('./runner.cjs'); // runs scripts and tools
const { runLoad } = require('./stress.cjs'); // the processor load test
const { quickMemoryTest } = require('./memtest.cjs'); // the quick memory test

let drain = null; // the battery charge when the drain test started

const readSensors = () => ps('sensors.ps1', [TOOLS_DIR], 30000); // temperatures and fans, used during load tests

async function readSmart() { // asks smartctl for the health of the first internal disk
  try { // smartctl may be missing in a development build
    const scan = await tool('smartctl.exe', ['--scan-open', '-j']); // list the disks smartctl can open
    const dev = (scan.devices || []).find((d) => !/usb/i.test(d.type)) || scan.devices?.[0]; // the first disk that isn't a USB stick
    if (!dev) return null; // no disk found
    return await tool('smartctl.exe', ['-a', '-j', '-d', dev.type, dev.name]); // full health report as JSON
  } catch { // smartctl failed
    return null; // the disk check falls back to Windows' own counters
  } // end of try
} // end of readSmart

const COLLECTORS = { // name -> function that reads the laptop
  system: () => ps('system.ps1'), // maker, model, serial, BIOS, processor, graphics, Windows
  battery: (opts, ctx) => ps('battery.ps1', [ctx.tempDir]), // battery report (written to our temp folder, deleted on close)
  disk: async () => ({ ...(await ps('disk.ps1', [], 180000)), smart: await readSmart() }), // Windows disk info and read speed, plus smartctl
  memory: async () => ({ ...(await ps('memory.ps1')), quickTest: quickMemoryTest() }), // memory sticks plus the quick test
  network: () => ps('network.ps1'), // Wi-Fi and Bluetooth
  software: () => ps('software.ps1', [], 180000), // licence, TPM, Secure Boot, updates, crashes, drivers, remote apps
  locks: () => ps('locks.ps1'), // company lock, anti-theft, BitLocker, accounts, Find My Device
  malware: () => ps('malware.ps1', [], 20 * 60000), // Defender quick scan, which can take several minutes
  power: () => ps('power.ps1'), // on charger or battery right now
  devices: () => ps('devices.ps1'), // plugged-in devices, for the ports test
  cpuLoad: (opts, ctx) => runLoad(180, readSensors, (p) => ctx.progress({ name: 'cpuLoad', ...p })), // 3-minute load test
  stress10: (opts, ctx) => runLoad(600, readSensors, (p) => ctx.progress({ name: 'stress10', ...p })), // optional 10-minute heat test
  drainStart: async () => { // starts the battery drain test
    const p = await ps('power.ps1'); // the charge right now
    drain = { pct: p.pct, at: Date.now() }; // remember it
    return { started: !p.onAC, onAC: p.onAC, pct: p.pct }; // tell the screen whether the charger is still in
  }, // end of drainStart
  drainEnd: async () => { // ends the drain test
    const p = await ps('power.ps1'); // the charge now
    if (!drain) return { onAC: p.onAC, minutes: 0 }; // never started
    return { startPct: drain.pct, endPct: p.pct, minutes: (Date.now() - drain.at) / 60000, onAC: p.onAC }; // how much it dropped and over how long
  }, // end of drainEnd
}; // end of COLLECTORS

async function collect(name, opts, ctx) { // runs one collector by name
  const fn = COLLECTORS[name]; // look it up
  if (!fn) throw new Error(`Unknown collector: ${name}`); // the screens asked for something that doesn't exist
  return fn(opts || {}, ctx); // run it
} // end of collect

module.exports = { collect }; // what other files may use
