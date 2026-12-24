// File: src/checks/system.js
// What it is for: reads the laptop's maker, model, serial number, BIOS, processor and graphics, for the report header and the price.
// Uses: the "system" collector (electron/collectors.cjs runs scripts/ps/system.ps1).
// Used by: src/checks/index.js; src/logic/report.js reads its info for the price and the age.

export default { // the check
  id: 'system', // unique name
  title: 'Laptop details', // shown at the top of the report
  part: null, // info only, never scored
  kind: 'auto', // runs by itself
  collect: (api) => api.collect('system'), // ask for the system readings
  evaluate(raw) { // turn the readings into a result
    const ghz = raw.cpu?.maxMhz ? raw.cpu.maxMhz / 1000 : null; // processor speed in GHz
    return { // the result
      status: 'info', // not a pass or fail, just facts
      summary: `${raw.maker} ${raw.model}, serial ${raw.serial || 'not reported'}`, // one line naming the laptop
      info: { // what later steps need
        maker: raw.maker, // used to open the right warranty page
        model: raw.model, // used for the launch price lookup
        serial: raw.serial, // compared with the sticker in the serial check
        biosDate: raw.biosDate, // a rough age when there is no bill
        cpuName: raw.cpu?.name, // matched against the benchmark list
        cores: raw.cpu?.cores, // used when the processor isn't on the list
        ghz, // same
        gpuNames: (raw.gpus || []).map((g) => g.name), // graphics chips, matched against the benchmark list
      }, // end of info
      details: { processor: raw.cpu?.name, cores: raw.cpu?.cores, threads: raw.cpu?.threads, windows: raw.os?.caption, bios: `${raw.biosVersion} (${raw.biosDate})` }, // shown in the technical section
    }; // end of the result
  }, // end of evaluate
}; // end of the check
